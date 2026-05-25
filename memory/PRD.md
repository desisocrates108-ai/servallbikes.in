# Servall Bikes — PRD

## Original Problem Statement
High-conversion two-wheeler (motorcycle & scooter only) discovery and marketplace platform for the Indian market. Light theme, primary red `#ED1C24`, Orbitron headings + Space Grotesk body. Two-wheelers only — no cars, no bicycles.

## Architecture
- **Backend**: FastAPI on `0.0.0.0:8001`, all routes prefixed `/api`
- **Frontend**: React 19 + React Router 7 on port 3000
- **Database**: MongoDB (motor async) — collections: `bikes`, `users`, `news`, `dealers`, `leads`, `settings`, `videos`
- **Auth**: Custom JWT (PyJWT + bcrypt), token via `Authorization: Bearer` header in localStorage
- **All IDs**: UUID strings (never MongoDB ObjectId)
- **Datetimes**: `datetime.now(timezone.utc).isoformat()`

## User Personas
1. **Buyer** — comes via SEO/social, browses bikes, uses EMI calc, books test ride
2. **Comparison shopper** — multi-selects 2-3 bikes, compares specs side-by-side
3. **Admin** — manages catalog, dealers, leads, videos, settings via `/admin`

## What's Been Implemented (Feb 2026)
- **Backend** (server.py, seed_data.py):
  - Public endpoints: bikes (list/detail/similar/meta), news, dealers, settings, videos
  - Auth: signup, login, /me, JWT with role
  - User: wishlist toggle, leads, /leads/mine
  - Admin CRUD: bikes (with youtube_url), news, dealers, videos, leads, settings
  - Auto-seed on startup: 40 bikes (8 featured, 6 upcoming), 8 news, 20 dealers, 4 videos, admin + test user
- **Frontend** (all pages + components):
  - HomePage with HeroShowcase auto-flip, DecisionPanel multi-select, Discover Categories grouped, Featured Bikes scroll, Upcoming with Notify, Live Videos, News
  - BikesPage with filters, multi-select compare mode, pagination
  - BikeDetailPage with gallery, specs, YouTube embed, EMI mini, action buttons → LeadModal
  - EmiPage (15% down fixed, 14% default, tenure 18/24/30/36, yearly breakdown)
  - ComparePage (up to 3 bikes, full spec matrix)
  - DealersPage (Branch Locator with city grouping, Maps directions, tel: links)
  - NewsPage + NewsDetailPage
  - AuthPages (login + signup), ProfilePage (wishlist + inquiries)
  - PrivacyPolicyPage (Indian-market specific)
  - AdminPanel (Dashboard, Bikes, News, Dealers, Videos with global toggle, Leads with CSV export, Settings with hero showcase selector)
  - Global: Navbar with Bikes dropdown, Footer, ConfusedWidget (3-step quiz + WhatsApp)
- **Design**: Orbitron + Space Grotesk, red CSS variables, 16px card radius, pill buttons, glass navbar

## Test Status
- Backend pytest: 30/30 passing (100%)
- Frontend E2E: all critical flows verified by testing agent
- Test credentials in `/app/memory/test_credentials.md`

## Prioritized Backlog (P1/P2)
- **P1**: Email/SMS to user on lead submission, OTP-based phone verification on lead form
- **P1**: Server-side image upload (object storage) instead of admin pasting URLs
- **P2**: Bike review system (user-submitted ratings/reviews)
- **P2**: Service center booking
- **P2**: Insurance & RTO partner integration
- **P2**: Compare more than 3 bikes
- **P2**: Brand pages with full brand showcase
- **P2**: Saved searches & email alerts for new launches
- **P2**: Honest mileage tracker (community-sourced data)

## Next Tasks
1. (Optional) Replace placeholder Unsplash images with real bike-specific stock images per model
2. (Optional) Add Resend/SendGrid for lead notification emails
3. (Optional) Add Stripe/Razorpay for booking deposits

## Tech Decisions
- JWT in localStorage (per spec); plain Bearer header pattern. Can switch to httpOnly cookies later.
- CORS: `*` for dev — tighten to explicit origin before production.
- No external integrations on day 1 (auth is custom). Designed to be extended with email/SMS/payments later.
