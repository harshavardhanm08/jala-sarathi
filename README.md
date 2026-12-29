# Jala Sarathi (జల సారథి)

**Can I go to sea today? Ask by voice.**  
Track 02 Fisheries • Team Keyboard Smashers AG-116 • AGENTRON Prototype

Jala Sarathi is a dawn harbour voice companion built for Andhra Pradesh coastal fishers. It uses **one voice agent** backed by **three specialists** (**Marine**, **Market**, **Governance**) plus an **offline-ready Emergency SOS Guide** in **తెలుగు (Telugu)**, **Tenglish**, and **English**, with zero citizen login and zero PII collection.

---

## Architecture & Data Flow

```mermaid
flowchart LR
  User["Fisher (Voice / Text / Tap)"] --> UI["Next.js App Router PWA"]
  UI --> Ask["/api/ask (Router + Memory)"]
  UI --> Voice["/api/voice/stt & /api/voice/tts"]
  Voice --> Sarvam["Sarvam Saaras / Bulbul (Primary)"]
  Voice --> Gemini["Gemini 2.5 Flash (Fallback STT/Polish)"]
  Ask --> Marine["/api/marine (Open-Meteo + 60s Cache)"]
  Ask --> Market["/api/market (SIMULATED DEMO DATA)"]
  Ask --> Gov["/api/governance & /api/tickets"]
  Ask --> SOS["/api/sos (Static 112 / 1554 Guide)"]
  Officer["FDO Officer Modal"] --> OfficerAPI["/api/officer (Env Auth + HMAC Cookie)"]
```

---

## API Routes

| Route | Method | Purpose | Data Label / Source |
| --- | --- | --- | --- |
| `/api/health` | `GET` | Service status, `demoMode`, `voiceMode`, key readiness | Server env check |
| `/api/ask` | `POST` | Multilingual intent router, conversation memory, voice ticket creation/tracking | Dispatches to specialists |
| `/api/marine` | `GET` | Coastal wind, gusts, waves, rain, departure/return validation | `LIVE FORECAST` (Open-Meteo) or `SIMULATED DEMO DATA` |
| `/api/market` | `GET` | Harbour fish prices & buyer offer comparison | `SIMULATED DEMO DATA` |
| `/api/governance` | `POST` | Matsyakarula Sevalo ₹20,000 (61-day ban) preliminary check & checklist | `OFFICIAL SCHEME GUIDANCE` (`fisheries.ap.gov.in`) |
| `/api/tickets` | `GET`/`POST` | Create non-PII draft relief tickets (crypto ID) & track status | In-memory + `/tmp` dev state |
| `/api/officer` | `GET`/`POST`/`PATCH` | Fail-closed FDO login, ticket stage updates, harbour overrides | Server env (`OFFICER_DEMO_USER` / `OFFICER_DEMO_PASSWORD`) |
| `/api/voice/stt` | `POST` | Speech-to-text (Sarvam primary -> Gemini fallback -> browser fallback) | In-memory only (raw voice never stored) |
| `/api/voice/tts` | `POST` | Text-to-speech (Sarvam Bulbul -> browser `speechSynthesis` fallback) | Ephemeral audio |
| `/api/sos` | `GET` | Emergency SOS steps (`112`, `1554`, phone SOS instructions) | `STATIC OFFLINE GUIDANCE` |

---

## Local Setup & Environment Variables

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. The app works in **demo/browser-voice mode even with zero API keys** in `.env.local`.

| Variable | Required | Purpose |
| --- | --- | --- |
| `SARVAM_API_KEY_1` | Optional | Primary Sarvam AI key for Telugu/Tenglish STT & TTS |
| `SARVAM_API_KEY_2` | Optional | Secondary Sarvam AI key for rotation |
| `SARVAM_API_KEY_3` | Optional | Tertiary Sarvam AI key for rotation |
| `GEMINI_API_KEY` | Optional | Fallback audio transcription & same-language answer polishing |
| `OFFICER_DEMO_USER` | Optional (Required to unlock Officer Portal) | Server-side email for FDO Officer Portal |
| `OFFICER_DEMO_PASSWORD` | Optional (Required to unlock Officer Portal) | Server-side passcode for FDO Officer Portal (fail-closed if unset) |
| `OFFICER_SESSION_SECRET` | Optional | HMAC secret for signing officer session cookies |
| `NEXT_PUBLIC_SITE_URL` | Optional | Canonical URL for OpenGraph, `robots.txt`, and `sitemap.xml` |

### Deploy on Vercel

1. Push to GitHub (`harshavardhanm08/jala-sarathi`).
2. Import the repository in Vercel.
3. Add `SARVAM_API_KEY_1..3`, `GEMINI_API_KEY`, `OFFICER_DEMO_USER`, and `OFFICER_DEMO_PASSWORD` in **Vercel Project Settings → Environment Variables**.
4. Deploy over HTTPS.

---

## Data Honesty, Privacy & Security

- **Marine**: Uses free keyless Open-Meteo APIs. **GREEN** means no relevant adverse warning was detected—never that the sea is safe. Official [IMD](https://mausam.imd.gov.in) and [INCOIS](https://incois.gov.in) warnings always override.
- **Market**: No free live government fish-price API exists. All rates are `SIMULATED DEMO DATA` with no price guarantee.
- **Governance**: References [AP Fisheries](https://fisheries.ap.gov.in). Never declares official eligibility; only the FDO officer decides. Zero Aadhaar, bank, OTP, or raw voice stored.
- **Privacy**: Conversation history is stored only in the user's browser `localStorage` with a one-tap **Clear History** button.
- **Security**: CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, per-IP rate limiting on all APIs, and `sw.js` never caches `/api/`.

---

## 90-Second Demo Script

1. **First Screen & Languages (0:00–0:20)**: Show `Jala Sarathi`, switch **తెలుగు / Tenglish / English**, tap the 5 AP harbours (`Visakhapatnam`, `Kakinada`, `Machilipatnam`, `Krishnapatnam`, `Kalingapatnam`).
2. **Voice Marine & Memory (0:20–0:45)**: Ask *"Can I go to sea today?"*, show `LIVE FORECAST` + warning badge, then ask a follow-up *"Mundhu adiganu kadha daniki samadhanam cheppu"* to show conversation memory.
3. **Voice Market & Ticket Raising (0:45–1:10)**: Compare a buyer offer (`620`) against demo rates, then raise a draft relief ticket by voice (craft-type clarification -> crypto `JS-AP-2026-...` ticket ID).
4. **SOS & Officer Portal (1:10–1:30)**: Trigger **SOS** (`112` / `1554` + phone Emergency SOS guide) and demonstrate FDO Officer Portal verification.

---

## Limitations, Roadmap & Judge Q&A

- **Limitations**: In-memory ticket/override state resets on serverless cold starts; fish prices are simulated demo benchmarks; website cannot detect hardware power-button presses for SOS.
- **Roadmap (Database Schema)**: Next phase connects Supabase/PostgreSQL (`users`, `tickets`, `officer_actions`, `harbour_price_feed`, `audit_log` tables) with official AP Fisheries department authorization and CAP-alert ingestion.
- **Judge Q&A**:
  - *Why no live govt fish prices or citizen Aadhaar?* Government does not provide private APIs/datasets for hackathons; we keep demo data clearly labelled and collect zero PII.
  - *What happens without Sarvam/Gemini keys?* The app automatically falls back to browser `SpeechRecognition` / `speechSynthesis` and typed/sample controls.
