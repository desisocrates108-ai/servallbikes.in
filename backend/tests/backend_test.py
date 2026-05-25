"""Servall Bikes - backend pytest suite covering public, auth, user, and admin routes."""
import os
import uuid
import pytest
import requests
from pathlib import Path

# Load REACT_APP_BACKEND_URL from frontend/.env (single source of truth)
FE_ENV = Path(__file__).resolve().parents[2] / "frontend" / ".env"
BASE_URL = None
for line in FE_ENV.read_text().splitlines():
    if line.startswith("REACT_APP_BACKEND_URL="):
        BASE_URL = line.split("=", 1)[1].strip().rstrip("/")
assert BASE_URL, "REACT_APP_BACKEND_URL not found"
API = f"{BASE_URL}/api"

ADMIN_EMAIL = "admin@servallbikes.com"
ADMIN_PW = "Admin@123"
USER_EMAIL = "user@servallbikes.com"
USER_PW = "User@123"


@pytest.fixture(scope="session")
def session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="session")
def admin_token(session):
    r = session.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PW})
    assert r.status_code == 200, r.text
    return r.json()["token"]


@pytest.fixture(scope="session")
def user_token(session):
    r = session.post(f"{API}/auth/login", json={"email": USER_EMAIL, "password": USER_PW})
    assert r.status_code == 200, r.text
    return r.json()["token"]


def auth(t):
    return {"Authorization": f"Bearer {t}"}


# ---------------- PUBLIC ----------------
class TestPublic:
    def test_root(self, session):
        r = session.get(f"{API}/")
        assert r.status_code == 200
        assert "Servall" in r.json().get("message", "")

    def test_bikes_meta_before_id(self, session):
        # Route-order check: /bikes/meta must NOT resolve to /bikes/{id}
        r = session.get(f"{API}/bikes/meta")
        assert r.status_code == 200, r.text
        data = r.json()
        for k in ("total", "brands", "categories", "subcategories"):
            assert k in data
        assert data["total"] >= 40, f"expected >=40 seeded bikes, got {data['total']}"
        assert isinstance(data["brands"], dict) and len(data["brands"]) > 0
        assert isinstance(data["categories"], dict) and len(data["categories"]) >= 2

    def test_bikes_list_no_filter(self, session):
        r = session.get(f"{API}/bikes")
        assert r.status_code == 200
        data = r.json()
        assert "items" in data and "total" in data
        assert data["total"] >= 40
        assert len(data["items"]) > 0
        # Ensure no _id leakage
        assert "_id" not in data["items"][0]
        assert "id" in data["items"][0]

    def test_bikes_filters(self, session):
        r = session.get(f"{API}/bikes", params={"category": "Motorcycle", "fuel_type": "Petrol", "sort": "price_asc", "limit": 5})
        assert r.status_code == 200
        items = r.json()["items"]
        assert all(i["category"] == "Motorcycle" for i in items)
        assert all(i["fuel_type"] == "Petrol" for i in items)
        # price_asc sort
        prices = [i["price_min"] for i in items]
        assert prices == sorted(prices)

    def test_bikes_price_range(self, session):
        r = session.get(f"{API}/bikes", params={"price_min": 100000, "price_max": 200000})
        assert r.status_code == 200
        for it in r.json()["items"]:
            assert it["price_max"] >= 100000
            assert it["price_min"] <= 200000

    def test_bikes_search_q(self, session):
        # Pick a brand from meta and search
        meta = session.get(f"{API}/bikes/meta").json()
        brand = next(iter(meta["brands"].keys()))
        r = session.get(f"{API}/bikes", params={"q": brand})
        assert r.status_code == 200
        assert r.json()["total"] >= 1

    def test_bikes_featured_upcoming(self, session):
        r1 = session.get(f"{API}/bikes", params={"is_featured": "true"})
        r2 = session.get(f"{API}/bikes", params={"is_upcoming": "true"})
        assert r1.status_code == 200 and r2.status_code == 200
        assert all(b["is_featured"] for b in r1.json()["items"])
        assert all(b["is_upcoming"] for b in r2.json()["items"])

    def test_bike_detail_and_similar(self, session):
        items = session.get(f"{API}/bikes").json()["items"]
        bid = items[0]["id"]
        r = session.get(f"{API}/bikes/{bid}")
        assert r.status_code == 200
        assert r.json()["id"] == bid
        s = session.get(f"{API}/bikes/{bid}/similar")
        assert s.status_code == 200
        sim = s.json()
        assert isinstance(sim, list)
        assert len(sim) <= 6
        assert all(b["id"] != bid for b in sim)

    def test_bike_detail_404(self, session):
        r = session.get(f"{API}/bikes/nonexistent-id-xyz")
        assert r.status_code == 404

    def test_news_list_and_smart(self, session):
        r = session.get(f"{API}/news")
        assert r.status_code == 200
        arts = r.json()
        assert len(arts) >= 1
        # smart-bike-search must NOT collide with /news/{slug}
        s = session.get(f"{API}/news/smart-bike-search")
        assert s.status_code == 200
        assert "tips" in s.json()

    def test_news_by_slug(self, session):
        arts = session.get(f"{API}/news").json()
        slug = arts[0]["slug"]
        r = session.get(f"{API}/news/{slug}")
        assert r.status_code == 200
        assert r.json()["slug"] == slug

    def test_dealers(self, session):
        r = session.get(f"{API}/dealers")
        assert r.status_code == 200
        assert len(r.json()) >= 1

    def test_settings(self, session):
        r = session.get(f"{API}/settings")
        assert r.status_code == 200
        assert isinstance(r.json(), dict)

    def test_videos(self, session):
        r = session.get(f"{API}/videos")
        assert r.status_code == 200
        assert isinstance(r.json(), list)


# ---------------- AUTH ----------------
class TestAuth:
    def test_signup_login_me(self, session):
        email = f"test_{uuid.uuid4().hex[:8]}@servalltest.com"
        r = session.post(f"{API}/auth/signup", json={"name": "TEST User", "email": email, "password": "Pass@1234"})
        assert r.status_code == 200, r.text
        body = r.json()
        assert "token" in body and "user" in body
        assert body["user"]["email"] == email
        assert "password" not in body["user"]
        token = body["token"]

        # duplicate signup must fail
        d = session.post(f"{API}/auth/signup", json={"name": "x", "email": email, "password": "Pass@1234"})
        assert d.status_code == 400

        # /auth/me
        me = session.get(f"{API}/auth/me", headers=auth(token))
        assert me.status_code == 200
        assert me.json()["email"] == email
        assert "password" not in me.json()

        # cleanup
        session.headers.pop("Authorization", None)

    def test_login_admin(self, session, admin_token):
        me = session.get(f"{API}/auth/me", headers=auth(admin_token))
        assert me.status_code == 200
        assert me.json()["role"] == "admin"

    def test_login_user(self, session, user_token):
        me = session.get(f"{API}/auth/me", headers=auth(user_token))
        assert me.status_code == 200
        assert me.json()["role"] == "user"

    def test_login_invalid(self, session):
        r = session.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": "wrong"})
        assert r.status_code == 401

    def test_me_no_token(self, session):
        r = session.get(f"{API}/auth/me")
        assert r.status_code == 401


# ---------------- USER ROUTES ----------------
class TestUser:
    def test_wishlist_toggle(self, session, user_token):
        bid = session.get(f"{API}/bikes").json()["items"][0]["id"]
        # add
        r = session.post(f"{API}/wishlist/{bid}", headers=auth(user_token))
        assert r.status_code == 200
        d1 = r.json()
        assert bid in d1["wishlist"]
        # toggle off
        r2 = session.post(f"{API}/wishlist/{bid}", headers=auth(user_token))
        assert r2.status_code == 200
        assert bid not in r2.json()["wishlist"]

    def test_wishlist_requires_auth(self, session):
        r = session.post(f"{API}/wishlist/any")
        assert r.status_code == 401

    def test_create_lead_no_auth(self, session):
        payload = {"intent": "buy", "name": "TEST Lead", "phone": "9999999999", "email": "lead@test.com"}
        r = session.post(f"{API}/leads", json=payload)
        assert r.status_code == 200
        body = r.json()
        assert body["name"] == "TEST Lead"
        assert "id" in body


# ---------------- ADMIN ----------------
class TestAdmin:
    def test_admin_stats(self, session, admin_token):
        r = session.get(f"{API}/admin/stats", headers=auth(admin_token))
        assert r.status_code == 200
        d = r.json()
        for k in ("total_bikes", "total_news", "total_dealers", "total_leads", "total_users", "total_videos"):
            assert k in d

    def test_admin_forbidden_for_user(self, session, user_token):
        r = session.get(f"{API}/admin/stats", headers=auth(user_token))
        assert r.status_code == 403

    def test_admin_bike_crud(self, session, admin_token):
        payload = {
            "name": "TEST Bike", "brand": "TestBrand", "category": "Motorcycle",
            "subcategory": "150cc+", "fuel_type": "Petrol", "engine_cc": 160,
            "price_min": 100000, "price_max": 120000, "image": "https://example.com/x.jpg",
            "youtube_url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        }
        c = session.post(f"{API}/admin/bikes", json=payload, headers=auth(admin_token))
        assert c.status_code == 200, c.text
        bid = c.json()["id"]
        # verify GET
        g = session.get(f"{API}/bikes/{bid}")
        assert g.status_code == 200
        assert g.json()["name"] == "TEST Bike"
        # update
        payload["name"] = "TEST Bike Updated"
        u = session.put(f"{API}/admin/bikes/{bid}", json=payload, headers=auth(admin_token))
        assert u.status_code == 200 and u.json()["name"] == "TEST Bike Updated"
        # delete
        d = session.delete(f"{API}/admin/bikes/{bid}", headers=auth(admin_token))
        assert d.status_code == 200
        assert session.get(f"{API}/bikes/{bid}").status_code == 404

    def test_admin_news_crud(self, session, admin_token):
        payload = {"title": "TEST News", "category": "Launches", "image": "https://x/y.jpg",
                   "excerpt": "e", "content": "c"}
        c = session.post(f"{API}/admin/news", json=payload, headers=auth(admin_token))
        assert c.status_code == 200
        nid = c.json()["id"]
        slug = c.json()["slug"]
        assert slug
        assert session.get(f"{API}/news/{slug}").status_code == 200
        payload["title"] = "TEST News Updated"
        u = session.put(f"{API}/admin/news/{nid}", json=payload, headers=auth(admin_token))
        assert u.status_code == 200 and u.json()["title"] == "TEST News Updated"
        assert session.delete(f"{API}/admin/news/{nid}", headers=auth(admin_token)).status_code == 200

    def test_admin_dealer_crud(self, session, admin_token):
        payload = {"name": "TEST Dealer", "brand": "TestBrand", "city": "Mumbai",
                   "address": "addr", "phone": "9", "email": "d@x.com"}
        c = session.post(f"{API}/admin/dealers", json=payload, headers=auth(admin_token))
        assert c.status_code == 200
        did = c.json()["id"]
        u = session.put(f"{API}/admin/dealers/{did}", json={**payload, "name": "TEST Dealer 2"}, headers=auth(admin_token))
        assert u.status_code == 200 and u.json()["name"] == "TEST Dealer 2"
        assert session.delete(f"{API}/admin/dealers/{did}", headers=auth(admin_token)).status_code == 200

    def test_admin_video_crud(self, session, admin_token):
        payload = {"title": "TEST Video", "youtube_url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ"}
        c = session.post(f"{API}/admin/videos", json=payload, headers=auth(admin_token))
        assert c.status_code == 200
        v = c.json()
        assert "thumbnail" in v and "img.youtube.com" in v["thumbnail"]
        vid = v["id"]
        u = session.put(f"{API}/admin/videos/{vid}", json={**payload, "is_active": False}, headers=auth(admin_token))
        assert u.status_code == 200 and u.json()["is_active"] is False
        assert session.delete(f"{API}/admin/videos/{vid}", headers=auth(admin_token)).status_code == 200

    def test_admin_leads_list(self, session, admin_token):
        r = session.get(f"{API}/admin/leads", headers=auth(admin_token))
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_admin_settings_update(self, session, admin_token):
        bikes = session.get(f"{API}/bikes", params={"is_featured": "true", "limit": 6}).json()["items"]
        ids = [b["id"] for b in bikes][:6]
        payload = {"hero_showcase_bike_ids": ids, "live_videos_enabled": True, "custom_field": "TEST"}
        r = session.put(f"{API}/admin/settings", json=payload, headers=auth(admin_token))
        assert r.status_code == 200
        d = r.json()
        assert d["hero_showcase_bike_ids"] == ids
        assert d.get("custom_field") == "TEST"
        # persistence
        g = session.get(f"{API}/settings").json()
        assert g["hero_showcase_bike_ids"] == ids
