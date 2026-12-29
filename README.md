# Jala Sarathi (జల సారథి)

**Can I go to sea today? Ask by voice.**  
Track 02 Fisheries • Team Keyboard Smashers AG-116

Jala Sarathi is a dawn harbour voice companion built for Andhra Pradesh coastal fishers. It uses **one voice agent** backed by **three specialists**—**Marine**, **Market**, and **Governance**—in **తెలుగు (Telugu)**, **Tenglish**, and **English**, with zero citizen login and zero PII collection.

---

## Architecture

- **Frontend (`src/components`, `src/hooks`)**: Next.js App Router + React 19 + TypeScript strict PWA. Features a 4:00 AM harbour dawn scene, 5-harbour coastal map strip (Visakhapatnam, Kakinada, Machilipatnam, Krishnapatnam, Kalingapatnam), phone-call voice card with waveform visualizer, live transcript bubbles, and slide-in specialist call notes.
- **Backend (`src/app/api/*`, `src/lib/*`)**:
  - `GET /api/health` — Service & configuration status
  - `POST /api/ask` — Multilingual intent router dispatching to Marine, Market, or Governance
  - `GET /api/marine` — Live Open-Meteo weather & marine forecast with voyage window validation and offline `SIMULATED DEMO DATA` fallback
  - `GET /api/market` — Harbour catch price benchmarks (`SIMULATED DEMO DATA`) and buyer offer comparison
  - `POST /api/governance` — Matsyakarula Sevalo (₹20,000) 61-day ban relief preliminary check and document checklist
  - `GET/POST /api/tickets` — Non-PII draft relief ticket creation (crypto ID) and status tracking
  - `GET/POST/PATCH /api/officer` — Fail-closed Fishery Development Officer (FDO) portal with HMAC-signed session cookies
  - `POST /api/voice/stt` & `POST /api/voice/tts` — Server-side Sarvam AI (Saaras v2 / Bulbul v2) with `SARVAM_API_KEY_1..3` rotation and automatic browser speech/typed fallback
- **Security & PWA**: Content-Security-Policy & security headers in `next.config.ts`, per-IP rate limiting on all API routes, strict input sanitization, and a service worker (`public/sw.js`) that never caches `/api/` responses.

---

## Local Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

### Environment Variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `SARVAM_API_KEY_1` | Optional | Primary server-side Sarvam AI key for Saaras STT & Bulbul TTS (browser fallback works without it) |
| `SARVAM_API_KEY_2` | Optional | Secondary Sarvam AI key for rotation on rate-limit/auth errors |
| `SARVAM_API_KEY_3` | Optional | Tertiary Sarvam AI key for rotation |
| `OFFICER_PASSWORD` | Optional (Required to unlock Officer Portal) | Server-side passcode for FDO Officer Portal; portal remains locked (fail-closed) if unset |
| `OFFICER_SESSION_SECRET` | Optional | HMAC secret for signing officer session cookies (ephemeral CSPRNG used if omitted) |
| `NEXT_PUBLIC_SITE_URL` | Optional | Canonical site URL for OpenGraph, `robots.txt`, and `sitemap.xml` |

---

## Data & API Honesty

- **Voice (Sarvam AI)**: Uses team-created free Sarvam API keys stored strictly in server environment variables. Raw voice audio is processed in-memory and never stored.
- **Marine Forecast (Open-Meteo)**: Uses free, keyless Open-Meteo Weather & Marine APIs. **GREEN** indicates no relevant adverse warning was detected—it never guarantees the sea is safe. Official [IMD](https://mausam.imd.gov.in) and [INCOIS](https://incois.gov.in) warnings always override. When offline or unreachable, the app falls back to clearly labelled `SIMULATED DEMO DATA`.
- **Market Prices**: No free live government fish-price API exists. All fish prices and buyer-offer comparisons are `SIMULATED DEMO DATA` with no price guarantee.
- **Governance (Matsyakarula Sevalo)**: Scheme details reference [AP Fisheries](https://fisheries.ap.gov.in). The app performs only a preliminary check and never declares official eligibility; only the Fisheries Department Officer decides. Zero Aadhaar, bank account, or OTP fields are collected.
- **Government Datasets**: Government does not provide private API keys or datasets for this hackathon; production integration would require official department permission.

---

## 90-Second Demo Flow

1. **Dawn Harbour & Languages (0:00–0:20)**: Switch between **తెలుగు**, **Tenglish**, and **English** using the top bar buttons; tap harbours on the 5-port Andhra coast strip to inspect live/fallback telemetry.
2. **Marine Specialist (0:20–0:45)**: Tap the Marine sample or ask by voice/text (*"Can I go to sea today from Visakhapatnam?"*). Show the `GREEN` safety disclaimer, departure/return window validation, and IMD/INCOIS links.
3. **Market Specialist (0:45–1:05)**: Ask about Vanjaram price or enter a buyer offer (e.g., `620`) in the Market tab to see instant `SIMULATED DEMO DATA` benchmark comparison.
4. **Governance & Officer Portal (1:05–1:30)**: Check Matsyakarula Sevalo ₹20,000 preliminary criteria, generate a crypto-ID draft relief ticket, track it in the Mandal queue, and demonstrate FDO Officer Portal verification.

---

## Deploy on Vercel

1. Push this repository to GitHub (`harshavardhanm08/jala-sarathi`).
2. Import the project in Vercel.
3. Add `SARVAM_API_KEY_1`..`3` (if using Sarvam) and `OFFICER_PASSWORD` in Vercel Project Settings → Environment Variables.
4. Deploy.

---

## Limitations & Roadmap

- **Limitations**: In-memory ticket and advisory-override state resets on serverless cold starts; fish market rates are simulated; browser speech fallback depends on Web Speech API support.
- **Roadmap**: Official IMD/INCOIS CAP-alert ingestion, AP Fisheries department-authorized harbour auction feeds, persistent encrypted ticket store, and offline-first Telugu voice packs.
