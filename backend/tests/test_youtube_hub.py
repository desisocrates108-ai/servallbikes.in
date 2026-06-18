"""Tests for new Admin YouTube Hub feature + Contact Messages regression.

Covers:
- VideoIn schema accepts (title, youtube_url, video_url, thumbnail, is_active, section)
- GET /api/videos?section=youtube (incl. is_active filter, latest-first ordering)
- POST/PUT/DELETE /api/admin/videos with section='youtube'
- Contact Messages POST /api/contact + GET /api/admin/messages regression
"""
import os
import time
import uuid
from pathlib import Path

import pytest
import requests

FE_ENV = Path(__file__).resolve().parents[2] / "frontend" / ".env"
BASE_URL = None
for line in FE_ENV.read_text().splitlines():
    if line.startswith("REACT_APP_BACKEND_URL="):
        BASE_URL = line.split("=", 1)[1].strip().rstrip("/")
assert BASE_URL, "REACT_APP_BACKEND_URL missing"
API = f"{BASE_URL}/api"

ADMIN_EMAIL = "admin@servallbikes.com"
ADMIN_PW = "Admin@123"


@pytest.fixture(scope="module")
def session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="module")
def admin_token(session):
    r = session.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PW})
    assert r.status_code == 200, r.text
    return r.json()["token"]


def auth(t):
    return {"Authorization": f"Bearer {t}"}


# Track created docs for teardown
_created_video_ids: list[str] = []
_created_message_ids: list[str] = []


@pytest.fixture(scope="module", autouse=True)
def cleanup(session, admin_token):
    yield
    for vid in _created_video_ids:
        try:
            session.delete(f"{API}/admin/videos/{vid}", headers=auth(admin_token))
        except Exception:
            pass
    for mid in _created_message_ids:
        try:
            session.delete(f"{API}/admin/messages/{mid}", headers=auth(admin_token))
        except Exception:
            pass


# ---------------- YOUTUBE HUB ----------------
class TestYouTubeHubPublic:
    def test_videos_section_youtube_returns_list(self, session):
        r = session.get(f"{API}/videos", params={"section": "youtube"})
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        for v in data:
            assert v.get("section") == "youtube"
            assert "_id" not in v

    def test_videos_active_filter(self, session):
        r = session.get(f"{API}/videos", params={"section": "youtube", "is_active": "true"})
        assert r.status_code == 200
        for v in r.json():
            assert v.get("is_active") is True


class TestYouTubeHubAdminCRUD:
    def test_full_crud_with_full_schema(self, session, admin_token):
        # Schema must accept all 5 fields besides title
        payload = {
            "title": "TEST YT Rick",
            "youtube_url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            "video_url": "",
            "thumbnail": "",
            "is_active": True,
            "section": "youtube",
        }
        c = session.post(f"{API}/admin/videos", json=payload, headers=auth(admin_token))
        assert c.status_code == 200, c.text
        doc = c.json()
        assert "id" in doc and doc["id"]
        assert doc["section"] == "youtube"
        assert doc["is_active"] is True
        assert "img.youtube.com" in doc["thumbnail"], f"auto thumb missing: {doc}"
        assert "dQw4w9WgXcQ" in doc["thumbnail"]
        vid = doc["id"]
        _created_video_ids.append(vid)

        # GET listing must include it
        listing = session.get(f"{API}/videos", params={"section": "youtube"}).json()
        assert any(v["id"] == vid for v in listing)

        # PUT update title + toggle is_active
        upd = {**payload, "title": "TEST YT Rick Updated", "is_active": False}
        u = session.put(f"{API}/admin/videos/{vid}", json=upd, headers=auth(admin_token))
        assert u.status_code == 200
        updated = u.json()
        assert updated["title"] == "TEST YT Rick Updated"
        assert updated["is_active"] is False

        # is_active=true filter must now exclude it
        active = session.get(
            f"{API}/videos", params={"section": "youtube", "is_active": "true"}
        ).json()
        assert all(v["id"] != vid for v in active)

        # DELETE
        d = session.delete(f"{API}/admin/videos/{vid}", headers=auth(admin_token))
        assert d.status_code == 200
        assert d.json() == {"ok": True}
        _created_video_ids.remove(vid)

        gone = session.get(f"{API}/videos", params={"section": "youtube"}).json()
        assert all(v["id"] != vid for v in gone)

    def test_latest_first_order(self, session, admin_token):
        # Create two YT entries with a small delay so created_at differs
        ids = []
        for idx, yt in enumerate(
            [
                "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
                "https://youtu.be/jNQXAC9IVRw",
            ]
        ):
            r = session.post(
                f"{API}/admin/videos",
                json={
                    "title": f"TEST YT Order {idx}",
                    "youtube_url": yt,
                    "video_url": "",
                    "thumbnail": "",
                    "is_active": True,
                    "section": "youtube",
                },
                headers=auth(admin_token),
            )
            assert r.status_code == 200
            ids.append(r.json()["id"])
            _created_video_ids.append(r.json()["id"])
            time.sleep(1.1)

        listing = session.get(f"{API}/videos", params={"section": "youtube"}).json()
        # find positions
        positions = {v["id"]: i for i, v in enumerate(listing)}
        assert positions[ids[1]] < positions[ids[0]], (
            f"latest should come first; got positions={positions}"
        )

        # teardown
        for vid in ids:
            session.delete(f"{API}/admin/videos/{vid}", headers=auth(admin_token))
            _created_video_ids.remove(vid)

    def test_short_url_thumbnail_derivation(self, session, admin_token):
        r = session.post(
            f"{API}/admin/videos",
            json={
                "title": "TEST YT Short URL",
                "youtube_url": "https://youtu.be/jNQXAC9IVRw",
                "video_url": "",
                "thumbnail": "",
                "is_active": True,
                "section": "youtube",
            },
            headers=auth(admin_token),
        )
        assert r.status_code == 200
        v = r.json()
        assert "jNQXAC9IVRw" in v["thumbnail"]
        _created_video_ids.append(v["id"])
        session.delete(f"{API}/admin/videos/{v['id']}", headers=auth(admin_token))
        _created_video_ids.remove(v["id"])

    def test_admin_videos_requires_auth(self, session):
        r = session.post(
            f"{API}/admin/videos",
            json={"title": "x", "youtube_url": "y", "section": "youtube"},
        )
        assert r.status_code in (401, 403)


# ---------------- CONTACT MESSAGES REGRESSION ----------------
class TestContactMessages:
    def test_submit_contact_public(self, session):
        payload = {
            "name": "TEST Contact",
            "email": "test_contact@servalltest.com",
            "subject": "TEST subject " + uuid.uuid4().hex[:6],
            "message": "Hello from regression test",
            "consent": True,
        }
        r = session.post(f"{API}/contact", json=payload)
        assert r.status_code == 201, r.text
        body = r.json()
        assert body["name"] == "TEST Contact"
        assert body["status"] == "unread"
        assert "id" in body
        _created_message_ids.append(body["id"])

    def test_admin_list_messages(self, session, admin_token):
        r = session.get(f"{API}/admin/messages", headers=auth(admin_token))
        assert r.status_code == 200
        d = r.json()
        assert "items" in d and "unread_count" in d and "total" in d
        if _created_message_ids:
            assert any(m["id"] == _created_message_ids[0] for m in d["items"])

    def test_admin_messages_requires_admin(self, session):
        r = session.get(f"{API}/admin/messages")
        assert r.status_code in (401, 403)


# ---------------- BIKE FILE UPLOAD REGRESSION (basic sanity) ----------------
class TestBikeUploadSanity:
    def test_admin_bikes_listing(self, session, admin_token):
        # Backend has an admin bikes route; if it does not exist, public /bikes still must work
        r = session.get(f"{API}/bikes", params={"limit": 5})
        assert r.status_code == 200
        items = r.json()["items"]
        assert len(items) > 0
        # No _id leak
        for it in items:
            assert "_id" not in it
            assert "id" in it
