# Servall Bikes — Product Requirements & Status

## Original Problem
Build a high-conversion two-wheeler discovery and marketplace platform for the Indian market — React (Tailwind + Framer Motion) frontend + FastAPI + MongoDB backend.

## Tech Stack
- React 19, Tailwind, Framer Motion, React Router v7, Shadcn UI, Sonner, lucide-react, axios
- FastAPI, Motor (async MongoDB), JWT auth, bcrypt, python-multipart (file uploads), httpx
- MongoDB: `test_database`

## URLs
- **Public site**: https://servallbikes.in
- **Admin site (subdomain)**: https://admin.servallbikes.in
- **Path-based fallback**: https://servallbikes.in/auth/secure-gate (auto-redirects from `/admin/*`)

## Test Credentials
- Admin: `admin@servallbikes.com` / `Admin@123`
- User : `user@servallbikes.com`  / `User@123`

## DEPLOYMENT: Setting Up `admin.servallbikes.in` Subdomain (one-time)

1. **In GoDaddy DNS** (servallbikes.in domain settings):
   - Add a CNAME record: `Name: admin` → `Value: <same target as @ root for servallbikes.in>` (TTL 1 hour)
   - If `servallbikes.in` root uses an A record, copy the same A record for `admin`
2. **In Emergent platform**:
   - Open the deployment dashboard for this app
   - "Custom Domains" → add `admin.servallbikes.in` as an additional domain on the same deployment
   - Wait 5–15 min for DNS propagation + SSL provisioning
3. Done — `https://admin.servallbikes.in` will auto-redirect to the admin login. Public site at `https://servallbikes.in` will not display any admin links.

Frontend code already detects `admin.*` hostname and:
- Routes every URL on that host to `/auth/secure-gate` (admin only — no public UI is reachable)
- Adds `<meta name="robots" content="noindex,nofollow">` on all admin pages
- `robots.txt` also blocks `/auth/*`, `/admin/*`, `/api/*` from search engines

## What's Implemented

### Backend
- Bikes / News / Dealers / Videos CRUD (+ admin guards)
- JWT auth, leads, settings, admin stats
- File uploads: `POST /api/admin/upload-image`, `POST /api/admin/upload-reel` (drag-drop pipeline)
- Static serving: `/api/uploads/*` (images + reel MP4s)
- Homepage CMS config (15 editable strings)
- Instagram Graph API integration + reel URL paste mode + MP4 file upload mode
- Hero showcase images (auto-loop carousel)
- **NEW Contact Messages**:
  - `POST /api/contact` (public form submit, validates email + required fields)
  - `GET /api/admin/messages?status=&q=` (admin list with filter + search)
  - `PUT /api/admin/messages/{id}` (mark read/unread)
  - `DELETE /api/admin/messages/{id}`

### Frontend Public
- Homepage: 3D hero carousel (auto-loop 3 sec), service grid, reels marquee, YouTube hub, trust block, CTA
- **NEW `/contact` page**: full form (name/email/subject/message/consent), validation, success state, contact info sidebar
- All other public pages: bikes catalog, bike detail, compare, EMI, dealers, news
- TopBar opens Service Booking / Delivery Tracker modals
- Navbar: NO admin links visible publicly. Login button for both admin and user.
- SEO meta tags: title, description, keywords, OG, Twitter, canonical
- `robots.txt` blocks admin/auth/api paths
- Google Ads (`AW-10810423252`) + Analytics (`G-M29SG605PD`) tracking — production-only via hostname check

### Frontend Admin (at `admin.servallbikes.in` or `/auth/secure-gate`)
- Dashboard, Manage Bikes, Manage News, Manage Branches, Manage Videos
- **NEW Contact Messages**: list (filter unread/read, search), detail panel (mark read/unread, reply via mailto, delete), unread counter badge
- Site CMS (15-field text editor + Hero Showcase images uploader)
- Instagram API (MP4 file upload + URL paste + Graph API token)
- Leads, Settings
- Hidden from public navigation; `noindex,nofollow` meta on all admin routes

### NEW: Bike Image Upload System
- `Manage Bikes → Add/Edit Bike` form now has:
  - **Main Image**: single drag-drop uploader with preview + remove button
  - **Additional Images**: multi-image drag-drop with grid preview, individual remove, max 12 images
- Files upload to backend automatically, URLs saved to DB
- Editing a bike shows existing images with replace/delete controls

## Backlog
- WhatsApp filename overlay on MP4 reel cards
- Strip remaining `// Cinematic Logs` style eyebrow lines
- Reply tracking (track if admin replied to a message)
- Email notifications on new contact message (Resend / SendGrid)
- Normalize CMS-stored image URLs to HTTPS (Mixed-Content warning)
- DRY: extract YouTube thumbnail auto-derive helper (server.py)

## Recent Changelog
- 2026-02 / Session 8 — Iteration 3 FULL QA + 3 user-reported bug fixes:
  - Created dedicated `/youtube-hub` page (YouTubeHubPage.jsx) listing only admin-uploaded YT videos (latest-first, max 10), with loading + empty + ready 3-phase state
  - Updated Navbar `YouTube Hub` link from `/#youtube` (anchor scroll) to `/youtube-hub` (separate route)
  - Hardened ReelsMarquee guard to `live_videos_enabled === false` so race during SettingsContext fetch no longer hides reels on Home navigation
  - Cleaned 3 legacy `section=null` videos from DB
  - 48/48 backend pytest pass, all 12 public pages 200, mobile/tablet/desktop responsive verified
  - production_readiness_verdict: READY FOR DEPLOYMENT

- 2026-02 / Session 7 — YouTube Hub + Navbar/TopBar conversion polish:
  - New `/auth/secure-gate/youtube` admin tab — paste YT URL, latest-first, max-10 hard cap (UI + server-side guard at POST /api/admin/videos)
  - Auto-thumbnail derive from youtube_url (watch?v= / youtu.be / shorts)
  - Toggle live/hidden + inline title edit + delete with confirm
  - Homepage YouTubeHub fetches `videos?section=youtube&is_active=true`, top-10
  - Navbar: explicit "Home" link with HomeIcon (active red on '/'); kept admin links hidden publicly
  - TopBar: clickable WhatsApp `+91 90050 09500` → https://wa.me/919005009500 ; clickable email → mailto:info@servall.in
  - `VideoIn` Pydantic schema verified end-to-end (title, youtube_url, video_url, thumbnail, is_active, section)
  - Testing: 40/40 pytest backend pass + targeted frontend automation pass (iteration_2.json)

## Recent Changelog
- 2026-02 / Session 6 — Admin separation + Contact Messages + Bike uploads + SEO:
  - Subdomain-aware routing: `admin.servallbikes.in` hostname = admin-only app
  - Dynamic `noindex` meta on all admin/auth routes via RobotsControl
  - Removed admin navigation links from public Navbar
  - `/contact` page with full form + Contact Messages admin module (list/detail/filter/search/delete)
  - Bike form: file-upload widgets replace URL inputs (SingleImageUploader + MultiImageUploader)
  - SEO: updated `<title>`, description, keywords, OG/Twitter, canonical to spec
  - Google Ads + Analytics tracking (production-only hostname check)
  - `robots.txt` added blocking admin/api paths

- 2026-02 / Session 5 — Hero cleanup, file upload pipeline (images + MP4 reels)
- 2026-02 / Session 4 — Instagram paste-and-play (iframe embed for IG URLs)
- 2026-02 / Session 3 — Backend CMS + Instagram Graph API + `/auth/secure-gate` routing
- 2026-02 / Session 2 — 3D hero, magnetic CTAs, mobile responsive overhaul
