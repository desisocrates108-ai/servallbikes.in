"""Seed data for Servall Bikes platform."""
import uuid
from datetime import datetime, timezone


def now_iso():
    return datetime.now(timezone.utc).isoformat()


# Image URLs - using royalty-free/public motorcycle imagery
IMG = {
    "activa": "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=800&q=80",
    "jupiter": "https://images.unsplash.com/photo-1675980892208-7b6ba39120ea?w=800&q=80",
    "pleasure": "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=800&q=80",
    "dio": "https://images.unsplash.com/photo-1604357209793-fca5dca89f97?w=800&q=80",
    "ntorq": "https://images.unsplash.com/photo-1571068316344-75bc76f77890?w=800&q=80",
    "fascino": "https://images.unsplash.com/photo-1606293459339-aa5d34a7b0e1?w=800&q=80",
    "access": "https://images.unsplash.com/photo-1591637333472-a3a9d2a3a0e8?w=800&q=80",
    "ather450s": "https://images.unsplash.com/photo-1609630875171-b1321377ee65?w=800&q=80",
    "ola": "https://images.unsplash.com/photo-1623006772851-a5b4f0e1d0b5?w=800&q=80",
    "ather450x": "https://images.unsplash.com/photo-1611241443322-b5c0f0f1c1f2?w=800&q=80",
    "iqube": "https://images.unsplash.com/photo-1558981852-426c6c22a060?w=800&q=80",
    "chetak": "https://images.unsplash.com/photo-1635073908681-b4dfb4d2f9e7?w=800&q=80",
    "shine": "https://images.unsplash.com/photo-1558981359-219d6364c9c8?w=800&q=80",
    "glamour": "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=800&q=80",
    "pulsar125": "https://images.unsplash.com/photo-1591216105232-f7cf17f4cd5b?w=800&q=80",
    "fz": "https://images.unsplash.com/photo-1568708424108-d20a14fb0a26?w=800&q=80",
    "pulsar150": "https://images.unsplash.com/photo-1591216105232-f7cf17f4cd5b?w=800&q=80",
    "hornet": "https://images.unsplash.com/photo-1558981420-c5e30fd0deba?w=800&q=80",
    "apache160": "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=800&q=80",
    "duke200": "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=800&q=80",
    "ns200": "https://images.unsplash.com/photo-1568708424108-d20a14fb0a26?w=800&q=80",
    "mt15": "https://images.unsplash.com/photo-1558981852-426c6c22a060?w=800&q=80",
    "apache200": "https://images.unsplash.com/photo-1591216105232-f7cf17f4cd5b?w=800&q=80",
    "classic350": "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=800&q=80",
    "meteor": "https://images.unsplash.com/photo-1558981420-c5e30fd0deba?w=800&q=80",
    "hunter": "https://images.unsplash.com/photo-1591216105232-f7cf17f4cd5b?w=800&q=80",
    "duke390": "https://images.unsplash.com/photo-1568708424108-d20a14fb0a26?w=800&q=80",
    "dominar": "https://images.unsplash.com/photo-1558981852-426c6c22a060?w=800&q=80",
    "z400": "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=800&q=80",
    "jawa42": "https://images.unsplash.com/photo-1558981420-c5e30fd0deba?w=800&q=80",
    "fz25": "https://images.unsplash.com/photo-1568708424108-d20a14fb0a26?w=800&q=80",
    "uv": "https://images.unsplash.com/photo-1609630875171-b1321377ee65?w=800&q=80",
    "gixxer": "https://images.unsplash.com/photo-1591216105232-f7cf17f4cd5b?w=800&q=80",
    "splendor": "https://images.unsplash.com/photo-1558981359-219d6364c9c8?w=800&q=80",
    "burgman": "https://images.unsplash.com/photo-1604357209793-fca5dca89f97?w=800&q=80",
}

HERO_BIKE = "https://static.prod-images.emergentagent.com/jobs/36e32e60-12a1-4275-a49b-ddfe64c9d055/images/87109740949a48efb25428c0d946a64fc833af65ea2e8facc22229a827c67afa.png"
HERO_SCOOTER = "https://static.prod-images.emergentagent.com/jobs/36e32e60-12a1-4275-a49b-ddfe64c9d055/images/043181ac3664264018ba19cf7984f499261d4238c35f7472e1e3761302e5d223.png"
UPCOMING_IMG = "https://static.prod-images.emergentagent.com/jobs/36e32e60-12a1-4275-a49b-ddfe64c9d055/images/7569ce8b9c40b1b20d8329db5ca60f3861f484b405c4a5bb949ab1373c625015.png"


def make_bike(name, brand, category, subcategory, fuel_type, engine_cc, price_min, price_max,
              image, power, torque, top_speed, mileage, fuel_tank, weight, abs_, bt,
              battery=0.0, range_km=0, featured=False, upcoming=False, rating=4.2, popularity=80,
              description="", pros=None, cons=None, colors=None, youtube_url=""):
    return {
        "id": str(uuid.uuid4()),
        "name": name, "brand": brand, "category": category, "subcategory": subcategory,
        "fuel_type": fuel_type, "engine_cc": engine_cc,
        "price_min": price_min, "price_max": price_max,
        "image": image, "images": [image],
        "colors": colors or ["Red", "Black", "White"],
        "power_bhp": power, "torque_nm": torque, "top_speed": top_speed,
        "mileage": mileage, "fuel_tank": fuel_tank, "weight": weight,
        "abs": abs_, "bluetooth": bt,
        "battery_kwh": battery, "range_km": range_km,
        "is_featured": featured, "is_upcoming": upcoming,
        "rating": rating, "popularity": popularity,
        "description": description or f"The {name} from {brand} delivers a great balance of style, performance and value for Indian riders.",
        "pros": pros or ["Reliable engine", "Good mileage", "Comfortable ride"],
        "cons": cons or ["Could use more features", "Service network varies by city"],
        "youtube_url": youtube_url,
    }


def get_seed_bikes():
    bikes = [
        # 110cc Scooty
        make_bike("Activa 6G", "Honda", "Scooty & EV", "110cc Scooty", "Petrol", 110, 78000, 92000,
                  IMG["activa"], 7.7, 8.84, 83, 47.0, 5.3, 106, False, False,
                  featured=True, rating=4.5, popularity=98, colors=["Red","Black","Blue","Grey"],
                  description="India's most trusted family scooter. Refined 110cc engine with excellent mileage.",
                  youtube_url="https://www.youtube.com/watch?v=dQw4w9WgXcQ"),
        make_bike("Jupiter 110", "TVS", "Scooty & EV", "110cc Scooty", "Petrol", 110, 75000, 88000,
                  IMG["jupiter"], 7.4, 8.4, 80, 50.0, 5.0, 108, False, False,
                  rating=4.3, popularity=88),
        make_bike("Pleasure+", "Hero", "Scooty & EV", "110cc Scooty", "Petrol", 110, 72000, 80000,
                  IMG["pleasure"], 8.0, 8.7, 82, 48.0, 5.0, 104, False, False, rating=4.1),

        # 125cc Sport Scooty
        make_bike("Dio 125", "Honda", "Scooty & EV", "125cc Sport Scooty", "Petrol", 125, 88000, 98000,
                  IMG["dio"], 8.3, 10.4, 90, 55.0, 5.4, 110, True, True,
                  featured=True, rating=4.4, popularity=92,
                  youtube_url="https://www.youtube.com/watch?v=dQw4w9WgXcQ"),
        make_bike("NTORQ 125", "TVS", "Scooty & EV", "125cc Sport Scooty", "Petrol", 125, 92000, 105000,
                  IMG["ntorq"], 9.4, 10.5, 95, 47.0, 5.8, 116, True, True,
                  featured=True, rating=4.5, popularity=95,
                  description="Race-tuned 125cc scooter with Bluetooth, LED lights and a sporty stance."),
        make_bike("Fascino 125", "Yamaha", "Scooty & EV", "125cc Sport Scooty", "Petrol", 125, 86000, 95000,
                  IMG["fascino"], 8.2, 10.3, 88, 50.0, 5.2, 99, True, False, rating=4.2),
        make_bike("Access 125", "Suzuki", "Scooty & EV", "125cc Sport Scooty", "Petrol", 125, 84000, 92000,
                  IMG["access"], 8.7, 10.0, 88, 52.0, 5.0, 104, True, True, rating=4.4),
        make_bike("Burgman Street 125", "Suzuki", "Scooty & EV", "125cc Sport Scooty", "Petrol", 125, 95000, 105000,
                  IMG["burgman"], 8.7, 10.0, 90, 47.0, 5.5, 110, True, False, rating=4.2),

        # Electric Scooter
        make_bike("450S", "Ather", "Scooty & EV", "Electric Scooter", "Electric", 0, 130000, 140000,
                  IMG["ather450s"], 5.4, 22.0, 90, 0, 0, 108, True, True,
                  battery=2.9, range_km=115, rating=4.4),
        make_bike("S1 Pro", "Ola Electric", "Scooty & EV", "Electric Scooter", "Electric", 0, 140000, 155000,
                  IMG["ola"], 11.0, 58.0, 116, 0, 0, 121, True, True,
                  battery=4.0, range_km=180, featured=True, rating=4.2, popularity=90,
                  description="Flagship electric scooter with 4kWh battery and best-in-class range."),
        make_bike("450X", "Ather", "Scooty & EV", "Electric Scooter", "Electric", 0, 145000, 160000,
                  IMG["ather450x"], 6.4, 26.0, 90, 0, 0, 111, True, True,
                  battery=3.7, range_km=150, featured=True, rating=4.6, popularity=92),
        make_bike("iQube S", "TVS", "Scooty & EV", "Electric Scooter", "Electric", 0, 125000, 138000,
                  IMG["iqube"], 4.4, 33.0, 78, 0, 0, 118, True, True,
                  battery=3.4, range_km=100, rating=4.3),
        make_bike("Chetak", "Bajaj", "Scooty & EV", "Electric Scooter", "Electric", 0, 120000, 145000,
                  IMG["chetak"], 5.5, 20.0, 73, 0, 0, 121, True, True,
                  battery=3.0, range_km=108, rating=4.1),

        # Motorcycle 125cc+
        make_bike("Shine 125", "Honda", "Motorcycle", "125cc+", "Petrol", 125, 82000, 90000,
                  IMG["shine"], 10.6, 11.0, 100, 65.0, 10.5, 114, True, False, rating=4.3),
        make_bike("Glamour 125", "Hero", "Motorcycle", "125cc+", "Petrol", 125, 80000, 88000,
                  IMG["glamour"], 10.7, 10.6, 96, 62.0, 10.0, 122, True, False, rating=4.1),
        make_bike("Pulsar 125", "Bajaj", "Motorcycle", "125cc+", "Petrol", 125, 78000, 88000,
                  IMG["pulsar125"], 11.8, 10.8, 99, 51.0, 11.5, 140, True, False, rating=4.2),
        make_bike("Splendor Plus", "Hero", "Motorcycle", "125cc+", "Petrol", 100, 75000, 82000,
                  IMG["splendor"], 7.9, 8.05, 87, 70.0, 9.8, 112, False, False, rating=4.4),

        # Motorcycle 150cc+
        make_bike("FZ-S V3", "Yamaha", "Motorcycle", "150cc+", "Petrol", 149, 118000, 128000,
                  IMG["fz"], 12.4, 13.6, 115, 49.0, 13.0, 135, True, True,
                  featured=True, rating=4.5, popularity=91,
                  youtube_url="https://www.youtube.com/watch?v=dQw4w9WgXcQ"),
        make_bike("Pulsar 150", "Bajaj", "Motorcycle", "150cc+", "Petrol", 149, 110000, 120000,
                  IMG["pulsar150"], 14.0, 13.25, 110, 50.0, 15.0, 148, True, False,
                  rating=4.3, popularity=89),
        make_bike("CB Hornet 2.0", "Honda", "Motorcycle", "150cc+", "Petrol", 184, 138000, 148000,
                  IMG["hornet"], 17.0, 16.1, 120, 45.0, 12.0, 142, True, True, rating=4.4),
        make_bike("Apache RTR 160 4V", "TVS", "Motorcycle", "150cc+", "Petrol", 159, 122000, 132000,
                  IMG["apache160"], 17.6, 14.7, 114, 45.0, 12.0, 142, True, True,
                  featured=True, rating=4.5, popularity=93),

        # Motorcycle 200cc+
        make_bike("Duke 200", "KTM", "Motorcycle", "200cc+", "Petrol", 199, 195000, 215000,
                  IMG["duke200"], 25.0, 19.5, 136, 35.0, 13.4, 158, True, True,
                  featured=True, rating=4.6, popularity=94,
                  description="Aggressive naked street bike with razor-sharp handling and a 200cc DOHC engine.",
                  youtube_url="https://www.youtube.com/watch?v=dQw4w9WgXcQ"),
        make_bike("Pulsar NS200", "Bajaj", "Motorcycle", "200cc+", "Petrol", 199, 158000, 172000,
                  IMG["ns200"], 24.1, 18.5, 136, 40.0, 12.0, 156, True, False,
                  rating=4.4, popularity=88),
        make_bike("MT-15", "Yamaha", "Motorcycle", "200cc+", "Petrol", 155, 168000, 180000,
                  IMG["mt15"], 18.4, 14.1, 131, 47.0, 10.0, 138, True, True, rating=4.5),
        make_bike("Apache RTR 200 4V", "TVS", "Motorcycle", "200cc+", "Petrol", 197, 145000, 158000,
                  IMG["apache200"], 20.5, 17.25, 129, 40.0, 12.0, 153, True, True, rating=4.3),
        make_bike("Gixxer 250", "Suzuki", "Motorcycle", "200cc+", "Petrol", 249, 175000, 192000,
                  IMG["gixxer"], 26.5, 22.2, 140, 38.0, 12.0, 156, True, False, rating=4.4),
        make_bike("FZ 25", "Yamaha", "Motorcycle", "200cc+", "Petrol", 249, 158000, 172000,
                  IMG["fz25"], 20.5, 20.1, 130, 40.0, 14.0, 153, True, False, rating=4.2),

        # Motorcycle 350cc & Above
        make_bike("Classic 350", "Royal Enfield", "Motorcycle", "350cc & Above", "Petrol", 349, 193000, 222000,
                  IMG["classic350"], 20.2, 27.0, 114, 35.0, 13.0, 195, True, False,
                  featured=True, rating=4.7, popularity=99,
                  description="The timeless Classic. Big single thump, retro design, modern J-platform engine.",
                  pros=["Iconic looks", "Refined J-engine", "Great tourer"], cons=["Heavy weight", "Premium pricing"],
                  youtube_url="https://www.youtube.com/watch?v=dQw4w9WgXcQ"),
        make_bike("Meteor 350", "Royal Enfield", "Motorcycle", "350cc & Above", "Petrol", 349, 205000, 230000,
                  IMG["meteor"], 20.2, 27.0, 115, 36.0, 15.0, 191, True, True,
                  featured=True, rating=4.6, popularity=92),
        make_bike("Hunter 350", "Royal Enfield", "Motorcycle", "350cc & Above", "Petrol", 349, 175000, 195000,
                  IMG["hunter"], 20.2, 27.0, 114, 36.0, 13.0, 181, True, False,
                  featured=True, rating=4.5, popularity=94),
        make_bike("Duke 390", "KTM", "Motorcycle", "350cc & Above", "Petrol", 398, 312000, 330000,
                  IMG["duke390"], 45.3, 39.0, 167, 25.0, 13.4, 165, True, True,
                  rating=4.7, popularity=90),
        make_bike("Dominar 400", "Bajaj", "Motorcycle", "350cc & Above", "Petrol", 373, 228000, 245000,
                  IMG["dominar"], 39.4, 35.0, 156, 27.0, 13.0, 187, True, True,
                  rating=4.4, popularity=85),
        make_bike("Z400", "Kawasaki", "Motorcycle", "350cc & Above", "Petrol", 399, 419000, 445000,
                  IMG["z400"], 45.0, 38.0, 175, 25.0, 14.0, 167, True, True, rating=4.6),
        make_bike("42", "Jawa", "Motorcycle", "350cc & Above", "Petrol", 293, 195000, 212000,
                  IMG["jawa42"], 27.3, 27.0, 125, 32.0, 14.0, 172, True, False, rating=4.2),

        # Upcoming bikes (6)
        make_bike("Himalayan 450", "Royal Enfield", "Motorcycle", "350cc & Above", "Petrol", 452, 285000, 310000,
                  UPCOMING_IMG, 40.0, 40.0, 150, 30.0, 17.0, 196, True, True,
                  upcoming=True, rating=4.5),
        make_bike("F77 Mach 2", "Ultraviolette", "Scooty & EV", "Electric Scooter", "Electric", 0, 380000, 420000,
                  UPCOMING_IMG, 38.8, 100.0, 152, 0, 0, 207, True, True,
                  battery=10.3, range_km=323, upcoming=True, rating=4.6),
        make_bike("Pulsar NS400Z", "Bajaj", "Motorcycle", "350cc & Above", "Petrol", 373, 195000, 215000,
                  UPCOMING_IMG, 39.0, 35.0, 165, 27.0, 12.0, 174, True, True, upcoming=True),
        make_bike("R15M", "Yamaha", "Motorcycle", "150cc+", "Petrol", 155, 195000, 208000,
                  UPCOMING_IMG, 18.4, 14.1, 138, 45.0, 11.0, 142, True, True, upcoming=True, rating=4.5),
        make_bike("450 Apex", "Ather", "Scooty & EV", "Electric Scooter", "Electric", 0, 195000, 215000,
                  UPCOMING_IMG, 7.0, 26.0, 100, 0, 0, 119, True, True,
                  battery=3.7, range_km=157, upcoming=True),
        make_bike("Roadster", "Ola Electric", "Motorcycle", "150cc+", "Electric", 0, 165000, 250000,
                  UPCOMING_IMG, 15.0, 55.0, 135, 0, 0, 195, True, True,
                  battery=4.5, range_km=200, upcoming=True),
    ]
    return bikes


def get_seed_news():
    return [
        {"id": str(uuid.uuid4()), "title": "Royal Enfield Launches 2025 Classic 350 Refresh",
         "slug": "royal-enfield-classic-350-2025",
         "category": "Launches",
         "image": "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=1200&q=80",
         "excerpt": "The 2025 Classic 350 gets new colors, refined suspension and updated electronics.",
         "content": "Royal Enfield has revealed the 2025 update to the iconic Classic 350...",
         "author": "Arjun Mehta", "published_at": now_iso()},
        {"id": str(uuid.uuid4()), "title": "Honda Activa 6G vs TVS Jupiter 110: The Ultimate Showdown",
         "slug": "activa-vs-jupiter-comparison",
         "category": "Reviews",
         "image": "https://images.unsplash.com/photo-1675980892208-7b6ba39120ea?w=1200&q=80",
         "excerpt": "We pit India's two most-loved scooters against each other in our 1000km test.",
         "content": "When it comes to family scooters in India, two names dominate...",
         "author": "Priya Sharma", "published_at": now_iso()},
        {"id": str(uuid.uuid4()), "title": "EV Boom: Why 2025 is the Year of Electric Scooters",
         "slug": "ev-trends-2025",
         "category": "EV",
         "image": "https://images.unsplash.com/photo-1609630875171-b1321377ee65?w=1200&q=80",
         "excerpt": "Government incentives + falling battery prices = an electric revolution.",
         "content": "Electric two-wheelers are finally going mainstream in India...",
         "author": "Vikram Singh", "published_at": now_iso()},
        {"id": str(uuid.uuid4()), "title": "10 Monsoon Riding Tips Every Indian Biker Should Know",
         "slug": "monsoon-riding-tips",
         "category": "Tips",
         "image": "https://images.unsplash.com/photo-1568708424108-d20a14fb0a26?w=1200&q=80",
         "excerpt": "Stay safe on slippery roads with these practical monsoon riding hacks.",
         "content": "Riding in the monsoon is one of life's pleasures, but it requires care...",
         "author": "Rohan Kapoor", "published_at": now_iso()},
        {"id": str(uuid.uuid4()), "title": "KTM Duke 390 Long Term Review: 10,000km Later",
         "slug": "ktm-duke-390-long-term",
         "category": "Reviews",
         "image": "https://images.unsplash.com/photo-1568708424108-d20a14fb0a26?w=1200&q=80",
         "excerpt": "We've ridden the Duke 390 across India. Here's what we love and what we don't.",
         "content": "After 10,000km on our KTM Duke 390, here is our honest verdict...",
         "author": "Arjun Mehta", "published_at": now_iso()},
        {"id": str(uuid.uuid4()), "title": "Ola S1 Pro Gen 2: Range Test from Mumbai to Pune",
         "slug": "ola-s1-pro-range-test",
         "category": "EV",
         "image": "https://images.unsplash.com/photo-1623006772851-a5b4f0e1d0b5?w=1200&q=80",
         "excerpt": "Can the Ola S1 Pro really do 180km on a single charge? We test it.",
         "content": "We took the Ola S1 Pro Gen 2 on a one-way Mumbai-Pune trip...",
         "author": "Priya Sharma", "published_at": now_iso()},
        {"id": str(uuid.uuid4()), "title": "Bike Maintenance: 7 Things You Must Do Every Month",
         "slug": "monthly-bike-maintenance",
         "category": "Tips",
         "image": "https://images.unsplash.com/photo-1558981359-219d6364c9c8?w=1200&q=80",
         "excerpt": "Keep your two-wheeler running like new with this monthly checklist.",
         "content": "Regular maintenance is the secret to a long-lasting bike...",
         "author": "Rohan Kapoor", "published_at": now_iso()},
        {"id": str(uuid.uuid4()), "title": "Yamaha R15 V4 vs KTM RC 200: Track Test",
         "slug": "r15-vs-rc200-track",
         "category": "News",
         "image": "https://images.unsplash.com/photo-1591216105232-f7cf17f4cd5b?w=1200&q=80",
         "excerpt": "Two of India's favourite track-ready bikes go head to head.",
         "content": "We took both bikes to the BIC for a proper track test...",
         "author": "Vikram Singh", "published_at": now_iso()},
    ]


def get_seed_dealers():
    base = [
        ("Servall Honda - Andheri", "Honda", "Mumbai", "Plot 14, S V Road, Andheri West, Mumbai 400058", "+91 98200 11111", "andheri.honda@servallbikes.com", 19.1364, 72.8296, "Mon-Sat 9:30AM - 8PM, Sun 10AM - 5PM"),
        ("Servall TVS - Bandra", "TVS", "Mumbai", "Linking Road, Bandra West, Mumbai 400050", "+91 98200 22222", "bandra.tvs@servallbikes.com", 19.0596, 72.8295, "Mon-Sat 9:30AM - 8PM"),
        ("Servall Yamaha - Powai", "Yamaha", "Mumbai", "Hiranandani Gardens, Powai, Mumbai 400076", "+91 98200 33333", "powai.yamaha@servallbikes.com", 19.1197, 72.9080, "Mon-Sat 10AM - 8PM"),
        ("Servall Royal Enfield - CP", "Royal Enfield", "Delhi", "Block A, Connaught Place, New Delhi 110001", "+91 98100 11111", "cp.re@servallbikes.com", 28.6315, 77.2167, "Mon-Sat 10AM - 8PM"),
        ("Servall KTM - Karol Bagh", "KTM", "Delhi", "Pusa Road, Karol Bagh, New Delhi 110005", "+91 98100 22222", "kb.ktm@servallbikes.com", 28.6519, 77.1909, "Mon-Sat 10AM - 8PM"),
        ("Servall Bajaj - Saket", "Bajaj", "Delhi", "Select Citywalk, Saket, New Delhi 110017", "+91 98100 33333", "saket.bajaj@servallbikes.com", 28.5275, 77.2197, "Mon-Sat 9AM - 8PM"),
        ("Servall Honda - Indiranagar", "Honda", "Bangalore", "100ft Road, Indiranagar, Bangalore 560038", "+91 98450 11111", "ind.honda@servallbikes.com", 12.9784, 77.6408, "Mon-Sat 9:30AM - 8PM"),
        ("Servall Ather - Koramangala", "Ather", "Bangalore", "80 Feet Road, Koramangala, Bangalore 560034", "+91 98450 22222", "kora.ather@servallbikes.com", 12.9352, 77.6245, "Mon-Sun 10AM - 8PM"),
        ("Servall Royal Enfield - MG Road", "Royal Enfield", "Bangalore", "MG Road, Bangalore 560001", "+91 98450 33333", "mg.re@servallbikes.com", 12.9747, 77.6093, "Mon-Sat 10AM - 8PM"),
        ("Servall TVS - Kothrud", "TVS", "Pune", "Karve Road, Kothrud, Pune 411038", "+91 98220 11111", "kothrud.tvs@servallbikes.com", 18.5074, 73.8077, "Mon-Sat 9:30AM - 8PM"),
        ("Servall KTM - Viman Nagar", "KTM", "Pune", "Viman Nagar, Pune 411014", "+91 98220 22222", "vn.ktm@servallbikes.com", 18.5679, 73.9143, "Mon-Sat 10AM - 8PM"),
        ("Servall Honda - SG Highway", "Honda", "Ahmedabad", "SG Highway, Ahmedabad 380015", "+91 98250 11111", "sg.honda@servallbikes.com", 23.0225, 72.5714, "Mon-Sat 9:30AM - 8PM"),
        ("Servall Bajaj - Maninagar", "Bajaj", "Ahmedabad", "Maninagar, Ahmedabad 380008", "+91 98250 22222", "mn.bajaj@servallbikes.com", 23.0010, 72.6010, "Mon-Sat 9AM - 8PM"),
        ("Servall Yamaha - T Nagar", "Yamaha", "Chennai", "Usman Road, T Nagar, Chennai 600017", "+91 98400 11111", "tn.yamaha@servallbikes.com", 13.0418, 80.2341, "Mon-Sat 10AM - 8PM"),
        ("Servall Royal Enfield - Anna Nagar", "Royal Enfield", "Chennai", "Anna Nagar, Chennai 600040", "+91 98400 22222", "an.re@servallbikes.com", 13.0850, 80.2101, "Mon-Sat 10AM - 8PM"),
        ("Servall Ola - Banjara Hills", "Ola Electric", "Hyderabad", "Road No 12, Banjara Hills, Hyderabad 500034", "+91 98480 11111", "bh.ola@servallbikes.com", 17.4123, 78.4483, "Mon-Sun 10AM - 8PM"),
        ("Servall Honda - Jubilee Hills", "Honda", "Hyderabad", "Jubilee Hills, Hyderabad 500033", "+91 98480 22222", "jh.honda@servallbikes.com", 17.4239, 78.4093, "Mon-Sat 9:30AM - 8PM"),
        ("Servall TVS - Adajan", "TVS", "Surat", "Adajan Road, Surat 395009", "+91 98980 11111", "adajan.tvs@servallbikes.com", 21.2024, 72.7944, "Mon-Sat 9:30AM - 8PM"),
        ("Servall Suzuki - Vesu", "Suzuki", "Surat", "Vesu, Surat 395007", "+91 98980 22222", "vesu.suzuki@servallbikes.com", 21.1428, 72.7711, "Mon-Sat 10AM - 8PM"),
        ("Servall Jawa - Aundh", "Jawa", "Pune", "Aundh, Pune 411007", "+91 98220 33333", "aundh.jawa@servallbikes.com", 18.5589, 73.8077, "Mon-Sat 10AM - 8PM"),
    ]
    out = []
    for name, brand, city, address, phone, email, lat, lng, hrs in base:
        out.append({
            "id": str(uuid.uuid4()),
            "name": name, "brand": brand, "city": city, "address": address,
            "phone": phone, "email": email, "lat": lat, "lng": lng,
            "working_hours": hrs,
        })
    return out


def get_default_settings():
    return {
        "key": "main",
        "site_name": "Servall Bikes",
        "site_tagline": "India's Smartest Bike Finder",
        "hero_eyebrow": "India's Smartest Bike Finder",
        "hero_title_1": "Find Your",
        "hero_title_2": "Perfect Ride",
        "hero_subtitle": "Compare 50+ bikes, calculate EMI instantly, and book a test ride near you.",
        "hero_cta_primary": "Find Best Bike for Me",
        "hero_cta_secondary": "Explore All Bikes",
        "footer_text": "© 2025 Servall Bikes. All rights reserved.",
        "support_email": "support@servallbikes.com",
        "support_phone": "+91 98765 43210",
        "social_instagram": "https://instagram.com/servallbikes",
        "social_youtube": "https://youtube.com/@servallbikes",
        "social_whatsapp": "+919876543210",
        "hero_showcase_enabled": True,
        "hero_showcase_bike_ids": [],
        "hero_showcase_label": "Featured Pick",
        "live_videos_enabled": True,
        "live_videos": [],
    }


def get_seed_videos():
    # Public CDN sample MP4s (royalty-free Mixkit). Admin can replace via UI.
    samples = [
        ("Urban Riding Reel", "https://assets.mixkit.co/videos/4099/4099-720.mp4"),
        ("Highway Cruise", "https://assets.mixkit.co/videos/2784/2784-720.mp4"),
        ("Scooter City Life", "https://assets.mixkit.co/videos/2810/2810-720.mp4"),
        ("Sport Bike Ride", "https://assets.mixkit.co/videos/1190/1190-720.mp4"),
    ]
    return [
        {
            "id": str(uuid.uuid4()),
            "title": title,
            "youtube_url": "",
            "video_url": url,
            "thumbnail": "",
            "is_active": True,
            "section": "reels",
            "created_at": now_iso(),
        }
        for title, url in samples
    ]
