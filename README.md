# PilgrimMate Web — Standalone AI Pilgrimage Platform

**One brand. Two independent products.**
`PilgrimMate Web` works independently in any desktop or mobile browser (without requiring the PilgrimMate Chrome Extension) to plan temple pilgrimages across India and verify official booking websites.

---

## Core Modules & Features

1. **All-India Booking Directory (18 Major Temples)**
   - Covers all 6 Chrome Extension portals (`TTD Tirumala`, `Sabarimala`, `Vaishno Devi`, `Kashi Vishwanath`, `Shirdi Sai Baba`, `TN HR&CE Madurai / Rameswaram / Palani`), Andhra–Telangana circuits (`Srisailam`, `Yadadri`, `Kanaka Durga`, `Bhadrachalam`, `Simhachalam`), and national circuits (`Puri Jagannath`, `Somnath`, `Ujjain Mahakal`, `Kedarnath Dham`, `Siddhivinayak Mumbai`).
2. **Natural-Language AI Yatra Planner (7-Category Output)**
   - Parses plain English trip prompts into structured plans covering **Darshan**, **Tickets + Official Links**, **Accommodation**, **Transport**, **Food**, **Day-wise Itinerary**, and **Total Budget**.
3. **Smart Darshan Crowd Prediction**
   - Multi-factor seasonality/regression scoring across day-of-week, Indian public holidays, Ekadashi/festival calendars, and seasonal closures (e.g. Kedarnath winter months), plus clickable lower-crowd alternative dates and 15-day SVG forecast charts.
4. **Multi-Temple Route Optimizer**
   - Uses exact Held-Karp dynamic programming TSP (and 2-opt heuristic for larger lists) over road-weighted Haversine distances to order multi-temple trips with minimal km, travel hours, and transit cost.
5. **Intelligent Budget Optimizer**
   - Compares **Economy Dharma Yatra**, **Balanced Family**, and **Senior-Comfort** plans side-by-side and suggests concrete savings swaps (Devasthanam cottages, sleeper rail, Sarva Darshan) when a target budget is tight.
6. **Temple Rules & Eligibility Assistant (Verified RAG Q&A)**
   - TF-IDF / keyword-synonym retrieval over verified official dress codes, mobile/locker rules, timing breaks, and senior queues—plus tailored pre-visit checklists.
7. **Accessibility-Aware Pilgrimage Planner**
   - Tracks total walking meters/steps, flags demanding terrain, and surfaces elevators, battery cars, winches, ropeways, official helicopters, rest stops, and campus medical stations.
8. **Booking Readiness & Scam Protection**
   - Validates pasted booking URLs against verified `.gov.in` / official trust domains, flags lookalike/reseller links and URL shorteners (`High Risk`), redirects to official shrine portals, and provides a manual status tracker.
9. **Dynamic Trip Re-Planner**
   - Recalculates Day 1 schedules and revised ₹ budgets on transit delays (+4h), missed darshan slots, senior fatigue pauses, ghat/mountain weather blocks, or -20% budget cuts.
10. **Multilingual Voice Assistant (English, తెలుగు, हिन्दी)**
    - Switch interface language and use browser speech recognition / synthesis (`en-IN`, `te-IN`, `hi-IN`) to ask rules questions or hear your trip itinerary read aloud.

---

## Development & Verification

```bash
# Run unit tests for all 8 engines & 18-temple dataset
npm test

# Run real-Chromium E2E browser test
npm run test:e2e
```

---

## Optional Supabase Cloud Sync & Deployment

PilgrimMate Web runs **completely offline in Guest Mode** on GitHub Pages with no account required. To enable optional Google OAuth / Email OTP sign-in and RLS-protected itinerary syncing:

1. **Create Tables & RLS Policies**
   - Open your Supabase project → **SQL Editor** → paste and run [supabase/schema.sql](supabase/schema.sql).
   - Confirm both `public.saved_itineraries` and `public.security_audit_logs` have Row-Level Security (`auth.uid() = user_id`) enabled.
2. **Enable Auth Providers**
   - In Supabase → **Authentication → Providers**, enable **Email** (OTP / magic link) and/or **Google**.
   - Under **URL Configuration**, add your deployed site URL to **Site URL** and **Redirect URLs**.
3. **Configure Environment Variables (Never commit `.env`)**
   - Copy `.env.example` to `.env` for local tooling, or add these keys in your host dashboard (**Vercel** / **Cloudflare Pages**):
     - `VITE_SUPABASE_URL` — Base project URL (`https://<project-ref>.supabase.co`, without `/rest/v1/`; trailing `/rest/v1/` is also normalized automatically).
     - `VITE_SUPABASE_ANON_KEY` — Public **publishable/anon** key only (never use a `service_role` key in the browser).
4. **Security Headers**
   - **Vercel**: Uses [vercel.json](vercel.json) automatically.
   - **Cloudflare Pages**: Uses [public/_headers](public/_headers).
   - **GitHub Pages**: Static hosting does not read `.env` files automatically, so GitHub Pages stays in Guest Mode unless you inject `window.__PILGRIMMATE_ENV__` at deploy time.

> **Privacy guarantee:** Aadhaar, Passport, PAN, and OTP values are blocked client-side before any cloud write and double-checked by SQL constraints in `supabase/schema.sql`.

