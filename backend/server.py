"""Servall Bikes - FastAPI Backend."""
from dotenv import load_dotenv
from pathlib import Path
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import os
import re
import uuid
import logging
import bcrypt
import jwt
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Dict, Any

from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, Query
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, EmailStr, Field

from seed_data import (
    get_seed_bikes, get_seed_news, get_seed_dealers,
    get_default_settings, get_seed_videos,
)

# -- Logging --
logging.basicConfig(level=logging.INFO,
                    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger("servall")

# -- Mongo --
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# -- App --
app = FastAPI(title="Servall Bikes API")
api = APIRouter(prefix="/api")
bearer = HTTPBearer(auto_error=False)

JWT_SECRET = os.environ["JWT_SECRET"]
JWT_ALG = "HS256"


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def hash_password(plain: str) -> str:
    return bcrypt.hashpw(plain.encode(), bcrypt.gensalt()).decode()


def verify_password(plain: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(plain.encode(), hashed.encode())
    except Exception:
        return False


def create_token(user_id: str, email: str, role: str) -> str:
    payload = {
        "sub": user_id, "email": email, "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALG)


async def get_current_user(credentials: Optional[HTTPAuthorizationCredentials] = Depends(bearer)) -> dict:
    if credentials is None:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALG])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")
    user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0, "password": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user


async def get_admin_user(user: dict = Depends(get_current_user)) -> dict:
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return user


# ---------------- MODELS ----------------
class SignupReq(BaseModel):
    name: str
    email: EmailStr
    password: str


class LoginReq(BaseModel):
    email: EmailStr
    password: str


class LeadReq(BaseModel):
    intent: str = "general"
    name: str
    phone: str
    email: Optional[str] = ""
    city: Optional[str] = ""
    bike_id: Optional[str] = ""
    bike_name: Optional[str] = ""


class BikeIn(BaseModel):
    name: str
    brand: str
    category: str
    subcategory: str
    fuel_type: str
    engine_cc: int = 0
    price_min: int
    price_max: int
    image: str
    images: List[str] = []
    colors: List[str] = []
    power_bhp: float = 0
    torque_nm: float = 0
    top_speed: int = 0
    mileage: float = 0
    fuel_tank: float = 0
    weight: int = 0
    abs: bool = False
    bluetooth: bool = False
    battery_kwh: float = 0
    range_km: int = 0
    is_featured: bool = False
    is_upcoming: bool = False
    rating: float = 4.0
    popularity: int = 50
    description: str = ""
    pros: List[str] = []
    cons: List[str] = []
    youtube_url: str = ""


class NewsIn(BaseModel):
    title: str
    slug: str = ""
    category: str
    image: str
    excerpt: str
    content: str
    author: str = "Servall Team"


class DealerIn(BaseModel):
    name: str
    brand: str
    city: str
    address: str
    phone: str
    email: str
    lat: float = 0
    lng: float = 0
    working_hours: str = "Mon-Sat 10AM - 8PM"


class VideoIn(BaseModel):
    title: str
    youtube_url: str = ""
    video_url: str = ""  # direct MP4 URL for reels auto-play
    thumbnail: str = ""
    is_active: bool = True
    section: str = "reels"  # hero | reels


# ---------------- HELPERS ----------------
def clean_doc(d: dict) -> dict:
    if d and "_id" in d:
        d.pop("_id", None)
    return d


def slugify(s: str) -> str:
    s = re.sub(r"[^a-zA-Z0-9\s-]", "", s).strip().lower()
    return re.sub(r"[\s-]+", "-", s)


def extract_youtube_id(url: str) -> str:
    if not url:
        return ""
    m = re.search(r"(?:v=|youtu\.be/|embed/|shorts/)([A-Za-z0-9_-]{11})", url)
    return m.group(1) if m else ""


# ---------------- PUBLIC ROUTES ----------------
@api.get("/")
async def root():
    return {"message": "Servall Bikes API", "version": "1.0"}


@api.get("/bikes/meta")
async def bikes_meta():
    bikes = await db.bikes.find({}, {"_id": 0}).to_list(2000)
    brand_counts: Dict[str, int] = {}
    cat_counts: Dict[str, int] = {}
    sub_counts: Dict[str, int] = {}
    for b in bikes:
        brand_counts[b["brand"]] = brand_counts.get(b["brand"], 0) + 1
        cat_counts[b["category"]] = cat_counts.get(b["category"], 0) + 1
        sub_counts[b["subcategory"]] = sub_counts.get(b["subcategory"], 0) + 1
    return {
        "total": len(bikes),
        "brands": brand_counts,
        "categories": cat_counts,
        "subcategories": sub_counts,
    }


@api.get("/bikes")
async def list_bikes(
    brand: Optional[str] = None,
    category: Optional[str] = None,
    subcategory: Optional[str] = None,
    fuel_type: Optional[str] = None,
    price_min: Optional[int] = None,
    price_max: Optional[int] = None,
    q: Optional[str] = None,
    sort: Optional[str] = "popularity",
    is_featured: Optional[bool] = None,
    is_upcoming: Optional[bool] = None,
    limit: int = 100,
    skip: int = 0,
):
    query: Dict[str, Any] = {}
    if brand:
        brands = [b.strip() for b in brand.split(",") if b.strip()]
        if brands:
            query["brand"] = {"$in": brands}
    if category:
        query["category"] = category
    if subcategory:
        query["subcategory"] = subcategory
    if fuel_type:
        query["fuel_type"] = fuel_type
    if price_min is not None:
        query["price_max"] = {"$gte": price_min}
    if price_max is not None:
        query.setdefault("price_min", {})
        query["price_min"]["$lte"] = price_max
    if q:
        query["$or"] = [
            {"name": {"$regex": q, "$options": "i"}},
            {"brand": {"$regex": q, "$options": "i"}},
        ]
    if is_featured is not None:
        query["is_featured"] = is_featured
    if is_upcoming is not None:
        query["is_upcoming"] = is_upcoming

    sort_map = {
        "popularity": [("popularity", -1)],
        "price_asc": [("price_min", 1)],
        "price_desc": [("price_min", -1)],
        "rating": [("rating", -1)],
        "newest": [("popularity", -1)],
    }
    sort_spec = sort_map.get(sort or "popularity", [("popularity", -1)])

    cursor = db.bikes.find(query, {"_id": 0}).sort(sort_spec).skip(skip).limit(limit)
    items = await cursor.to_list(limit)
    total = await db.bikes.count_documents(query)
    return {"items": items, "total": total}


@api.get("/bikes/{bike_id}")
async def get_bike(bike_id: str):
    bike = await db.bikes.find_one({"id": bike_id}, {"_id": 0})
    if not bike:
        raise HTTPException(404, "Bike not found")
    return bike


@api.get("/bikes/{bike_id}/similar")
async def similar_bikes(bike_id: str):
    bike = await db.bikes.find_one({"id": bike_id}, {"_id": 0})
    if not bike:
        raise HTTPException(404, "Bike not found")
    cursor = db.bikes.find(
        {
            "id": {"$ne": bike_id},
            "subcategory": bike["subcategory"],
        },
        {"_id": 0},
    ).limit(6)
    return await cursor.to_list(6)


@api.get("/news")
async def list_news(category: Optional[str] = None, limit: int = 50):
    query: Dict[str, Any] = {}
    if category and category.lower() != "all":
        query["category"] = category
    items = await db.news.find(query, {"_id": 0}).sort("published_at", -1).limit(limit).to_list(limit)
    return items


@api.get("/news/smart-bike-search")
async def smart_search():
    return {"tips": [
        "Try selecting your budget on the home page.",
        "Use the Compare page to evaluate up to 3 bikes side-by-side.",
        "Electric scooters are listed under Scooty & EV → Electric Scooter.",
    ]}


@api.get("/news/{slug}")
async def get_news(slug: str):
    art = await db.news.find_one({"slug": slug}, {"_id": 0})
    if not art:
        raise HTTPException(404, "Article not found")
    return art


@api.get("/dealers")
async def list_dealers(city: Optional[str] = None, brand: Optional[str] = None):
    query: Dict[str, Any] = {}
    if city and city.lower() != "all":
        query["city"] = city
    if brand and brand.lower() != "all":
        query["brand"] = brand
    items = await db.dealers.find(query, {"_id": 0}).to_list(500)
    return items


@api.get("/settings")
async def get_settings():
    s = await db.settings.find_one({"key": "main"}, {"_id": 0})
    if not s:
        s = get_default_settings()
        await db.settings.insert_one(s.copy())
        s.pop("_id", None)
    return s


@api.get("/videos")
async def list_videos(section: Optional[str] = None, is_active: Optional[bool] = None):
    query: Dict[str, Any] = {}
    if section:
        query["section"] = section
    if is_active is not None:
        query["is_active"] = is_active
    items = await db.videos.find(query, {"_id": 0}).sort("created_at", -1).to_list(200)
    return items


# ---------------- AUTH ----------------
@api.post("/auth/signup")
async def signup(req: SignupReq):
    email = req.email.lower().strip()
    existing = await db.users.find_one({"email": email})
    if existing:
        raise HTTPException(400, "Email already registered")
    user = {
        "id": str(uuid.uuid4()),
        "name": req.name.strip(),
        "email": email,
        "password": hash_password(req.password),
        "role": "user",
        "wishlist": [],
        "created_at": now_iso(),
    }
    await db.users.insert_one(user.copy())
    token = create_token(user["id"], user["email"], user["role"])
    safe = {k: v for k, v in user.items() if k != "password"}
    return {"token": token, "user": safe}


@api.post("/auth/login")
async def login(req: LoginReq):
    email = req.email.lower().strip()
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(req.password, user["password"]):
        raise HTTPException(401, "Invalid email or password")
    token = create_token(user["id"], user["email"], user["role"])
    user = clean_doc(user)
    user.pop("password", None)
    return {"token": token, "user": user}


@api.get("/auth/me")
async def me(user: dict = Depends(get_current_user)):
    return user


# ---------------- USER ROUTES ----------------
@api.post("/wishlist/{bike_id}")
async def toggle_wishlist(bike_id: str, user: dict = Depends(get_current_user)):
    wl = user.get("wishlist", []) or []
    if bike_id in wl:
        wl.remove(bike_id)
        action = "removed"
    else:
        wl.append(bike_id)
        action = "added"
    await db.users.update_one({"id": user["id"]}, {"$set": {"wishlist": wl}})
    return {"action": action, "wishlist": wl}


@api.post("/leads")
async def create_lead(req: LeadReq):
    lead = {
        "id": str(uuid.uuid4()),
        "intent": req.intent,
        "name": req.name,
        "phone": req.phone,
        "email": req.email or "",
        "city": req.city or "",
        "bike_id": req.bike_id or "",
        "bike_name": req.bike_name or "",
        "created_at": now_iso(),
    }
    await db.leads.insert_one(lead.copy())
    return clean_doc(lead)


@api.get("/leads/mine")
async def my_leads(user: dict = Depends(get_current_user)):
    items = await db.leads.find({"email": user["email"]}, {"_id": 0}).sort("created_at", -1).to_list(500)
    return items


# ---------------- ADMIN ----------------
@api.get("/admin/stats")
async def admin_stats(_: dict = Depends(get_admin_user)):
    return {
        "total_bikes": await db.bikes.count_documents({}),
        "featured_bikes": await db.bikes.count_documents({"is_featured": True}),
        "upcoming_bikes": await db.bikes.count_documents({"is_upcoming": True}),
        "total_news": await db.news.count_documents({}),
        "total_dealers": await db.dealers.count_documents({}),
        "total_leads": await db.leads.count_documents({}),
        "total_users": await db.users.count_documents({}),
        "total_videos": await db.videos.count_documents({}),
    }


@api.post("/admin/bikes")
async def admin_create_bike(req: BikeIn, _: dict = Depends(get_admin_user)):
    doc = req.model_dump()
    doc["id"] = str(uuid.uuid4())
    if not doc.get("images"):
        doc["images"] = [doc["image"]]
    await db.bikes.insert_one(doc.copy())
    return clean_doc(doc)


@api.put("/admin/bikes/{bike_id}")
async def admin_update_bike(bike_id: str, req: BikeIn, _: dict = Depends(get_admin_user)):
    doc = req.model_dump()
    await db.bikes.update_one({"id": bike_id}, {"$set": doc})
    updated = await db.bikes.find_one({"id": bike_id}, {"_id": 0})
    return updated


@api.delete("/admin/bikes/{bike_id}")
async def admin_delete_bike(bike_id: str, _: dict = Depends(get_admin_user)):
    await db.bikes.delete_one({"id": bike_id})
    return {"ok": True}


@api.post("/admin/news")
async def admin_create_news(req: NewsIn, _: dict = Depends(get_admin_user)):
    doc = req.model_dump()
    doc["id"] = str(uuid.uuid4())
    doc["slug"] = doc.get("slug") or slugify(doc["title"])
    doc["published_at"] = now_iso()
    await db.news.insert_one(doc.copy())
    return clean_doc(doc)


@api.put("/admin/news/{news_id}")
async def admin_update_news(news_id: str, req: NewsIn, _: dict = Depends(get_admin_user)):
    doc = req.model_dump()
    doc["slug"] = doc.get("slug") or slugify(doc["title"])
    await db.news.update_one({"id": news_id}, {"$set": doc})
    return await db.news.find_one({"id": news_id}, {"_id": 0})


@api.delete("/admin/news/{news_id}")
async def admin_delete_news(news_id: str, _: dict = Depends(get_admin_user)):
    await db.news.delete_one({"id": news_id})
    return {"ok": True}


@api.post("/admin/dealers")
async def admin_create_dealer(req: DealerIn, _: dict = Depends(get_admin_user)):
    doc = req.model_dump()
    doc["id"] = str(uuid.uuid4())
    await db.dealers.insert_one(doc.copy())
    return clean_doc(doc)


@api.put("/admin/dealers/{dealer_id}")
async def admin_update_dealer(dealer_id: str, req: DealerIn, _: dict = Depends(get_admin_user)):
    doc = req.model_dump()
    await db.dealers.update_one({"id": dealer_id}, {"$set": doc})
    return await db.dealers.find_one({"id": dealer_id}, {"_id": 0})


@api.delete("/admin/dealers/{dealer_id}")
async def admin_delete_dealer(dealer_id: str, _: dict = Depends(get_admin_user)):
    await db.dealers.delete_one({"id": dealer_id})
    return {"ok": True}


@api.get("/admin/leads")
async def admin_get_leads(_: dict = Depends(get_admin_user)):
    items = await db.leads.find({}, {"_id": 0}).sort("created_at", -1).to_list(2000)
    return items


@api.delete("/admin/leads/{lead_id}")
async def admin_delete_lead(lead_id: str, _: dict = Depends(get_admin_user)):
    await db.leads.delete_one({"id": lead_id})
    return {"ok": True}


@api.put("/admin/settings")
async def admin_update_settings(payload: Dict[str, Any], _: dict = Depends(get_admin_user)):
    payload.pop("_id", None)
    payload["key"] = "main"
    await db.settings.update_one({"key": "main"}, {"$set": payload}, upsert=True)
    return await db.settings.find_one({"key": "main"}, {"_id": 0})


@api.post("/admin/videos")
async def admin_create_video(req: VideoIn, _: dict = Depends(get_admin_user)):
    doc = req.model_dump()
    doc["id"] = str(uuid.uuid4())
    doc["created_at"] = now_iso()
    if not doc.get("thumbnail"):
        vid = extract_youtube_id(doc["youtube_url"])
        if vid:
            doc["thumbnail"] = f"https://img.youtube.com/vi/{vid}/maxresdefault.jpg"
    await db.videos.insert_one(doc.copy())
    return clean_doc(doc)


@api.put("/admin/videos/{video_id}")
async def admin_update_video(video_id: str, req: VideoIn, _: dict = Depends(get_admin_user)):
    doc = req.model_dump()
    if not doc.get("thumbnail"):
        vid = extract_youtube_id(doc["youtube_url"])
        if vid:
            doc["thumbnail"] = f"https://img.youtube.com/vi/{vid}/maxresdefault.jpg"
    await db.videos.update_one({"id": video_id}, {"$set": doc})
    return await db.videos.find_one({"id": video_id}, {"_id": 0})


@api.delete("/admin/videos/{video_id}")
async def admin_delete_video(video_id: str, _: dict = Depends(get_admin_user)):
    await db.videos.delete_one({"id": video_id})
    return {"ok": True}


# ---------------- STARTUP ----------------
async def seed_database():
    # Bikes
    if await db.bikes.count_documents({}) == 0:
        bikes = get_seed_bikes()
        await db.bikes.insert_many(bikes)
        logger.info(f"Seeded {len(bikes)} bikes")
    # News
    if await db.news.count_documents({}) == 0:
        news = get_seed_news()
        await db.news.insert_many(news)
        logger.info(f"Seeded {len(news)} news articles")
    # Dealers
    if await db.dealers.count_documents({}) == 0:
        dealers = get_seed_dealers()
        await db.dealers.insert_many(dealers)
        logger.info(f"Seeded {len(dealers)} dealers")
    # Videos
    if await db.videos.count_documents({}) == 0:
        videos = get_seed_videos()
        await db.videos.insert_many(videos)
        logger.info(f"Seeded {len(videos)} videos")
    # Settings
    if await db.settings.count_documents({}) == 0:
        s = get_default_settings()
        # Pre-fill hero showcase with featured bikes
        feat = await db.bikes.find({"is_featured": True}, {"_id": 0, "id": 1}).limit(6).to_list(6)
        s["hero_showcase_bike_ids"] = [b["id"] for b in feat]
        await db.settings.insert_one(s)
        logger.info("Seeded settings")
    # Admin user
    admin_email = os.environ["ADMIN_EMAIL"].lower()
    admin_pw = os.environ["ADMIN_PASSWORD"]
    if not await db.users.find_one({"email": admin_email}):
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "name": "Servall Admin",
            "email": admin_email,
            "password": hash_password(admin_pw),
            "role": "admin",
            "wishlist": [],
            "created_at": now_iso(),
        })
        logger.info(f"Created admin: {admin_email}")
    # Test user
    test_email = os.environ.get("TEST_USER_EMAIL", "user@servallbikes.com").lower()
    test_pw = os.environ.get("TEST_USER_PASSWORD", "User@123")
    if not await db.users.find_one({"email": test_email}):
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "name": "Test Rider",
            "email": test_email,
            "password": hash_password(test_pw),
            "role": "user",
            "wishlist": [],
            "created_at": now_iso(),
        })
        logger.info(f"Created test user: {test_email}")


@app.on_event("startup")
async def on_startup():
    await db.users.create_index("email", unique=True)
    await db.bikes.create_index("id")
    await db.news.create_index("slug")
    await seed_database()


@app.on_event("shutdown")
async def on_shutdown():
    client.close()


# Include router
app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)
