# Servall Bikes — Product Requirements & Status

## Original Problem
Build a high-conversion two-wheeler discovery and marketplace platform for the Indian market — React (Tailwind + Framer Motion) frontend + FastAPI + MongoDB backend. "Elite, fluid, light-mode motorcycle dealership e-commerce hub" aesthetic — Crimson `#E31837`, Dark Slate `#0A2540`, Silver-Gray `#F4F6F8`. Premium motion + cinematic 3D feel.

## Tech Stack
- React 19, Tailwind, Framer Motion, React Router v7, Shadcn UI, Sonner, lucide-react
- FastAPI, Motor (async MongoDB), JWT auth, bcrypt
- MongoDB: `test_database`

## Test Credentials
- Admin: `admin@servallbikes.com` / `Admin@123`
- User : `user@servallbikes.com`  / `User@123`

## What's Implemented

### Backend (Feb 2026)
- Bikes / News / Dealers / Videos CRUD (+ admin guards)
- JWT auth (signup/login/me), wishlist toggle, leads collection
- Settings, admin stats endpoint
- Seeded: 40+ bikes, news, dealers, videos (HTML5 MP4 reels)
- Lead intents now include `service_booking`, `delivery_tracker` (free-form string field)

### Frontend (Feb 2026)
- Premium Automotive UI (Crimson + Dark Slate + Silver-Gray)
- **HomePage rebuild with 3D motion**: perspective tilt on 360° viewer & YouTube cards, magnetic buttons on CTAs, parallax hero grid + floating orb, scroll-reveal headlines with rotateX, animated count-up stats, marquee reels with 3D hover, conic spotlight ring + grain texture
- **Action Modals (global)**: "Book Service Showroom" + "Vehicle Delivery Tracker" with 3D entry animation; submit posts to `/api/leads`
- Navbar TopBar buttons now open modals via custom events (`servall:open-modal`)
- Auto-rotating 360° viewer with frame strip indicators
- All sections API-wired (no mock data)

## Files of Reference
- `/app/frontend/src/pages/HomePage.jsx` — main page with 3D + motion + API wiring
- `/app/frontend/src/components/site/ActionModals.jsx` — global service + tracker modals
- `/app/frontend/src/components/site/Navbar.jsx` — topbar opens modals
- `/app/frontend/src/index.css` — 3D perspective utilities, conic ring, grain, shine sweep
- `/app/backend/server.py` — API
- `/app/App.js` — mounts `<ActionModals />` globally

## Backlog (P1)
- Dedicated `/track-delivery/:bookingId` page returning factory dispatch state
- Service booking → push to admin dashboard tab with confirm/schedule flow
- "Calculate On-Road Price" CTA → improve EMI page entry experience

## Backlog (P2)
- Refactor `server.py` into `/app/backend/routes/*.py` + `/app/backend/models/*.py`
- Add pytest regression suite at `/app/backend/tests/`
- Performance audit: lazy-load YouTube iframes & MP4s below the fold

## Recent Changelog
- 2026-02 / Session 3 — Backend CMS + Instagram Graph API:
  - **NEW** `homepage_config` collection: 15 editable text strings (topbar/hero/metrics/footer)
  - **NEW** `instagram_settings` collection: encrypted token storage, username validation
  - **NEW** endpoints: `GET /api/config/homepage-layout` (public), `PUT /api/admin/homepage-config`, `GET/PUT /api/admin/instagram-settings`, `GET /api/videos/instagram-stream` (Graph API with strict username+video_type filter, falls back to seeded reels)
  - **MOVED** admin from `/admin` → `/auth/secure-gate` (with redirect for old URLs)
  - **NEW** admin modules: **Site CMS** (4 groups, all CMS strings) + **Instagram API** (token desk with masked input, status banner, probe button)
  - HomePage, Navbar TopBar, CTA Block all fetch live config (with defaults as fallback)

- 2026-02 / Session 2 fork:
  - Replaced hero with 3D-tilted viewer, perspective YouTube cards, magnetic CTAs, count-up stats, scroll-reveal hero text
  - Global ActionModals (service + tracker) wired to `/api/leads`
  - Hero whitespace bug fix: removed `.hero-glow > *` CSS that was overriding Tailwind absolute positioning
  - Mobile-first responsive overhaul across all sections (text-3xl sm:text-5xl lg:text-6xl, py-12 sm:py-20)
  - GPU acceleration on marquee (translate3d, will-change, backface-hidden)
