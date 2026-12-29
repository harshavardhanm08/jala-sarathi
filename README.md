# Jala Sarathi

**Can I go to sea today? Ask by voice.**  
A Telugu, Tenglish, and English voice companion for Andhra Pradesh fisherfolk.

Built for **AGENTRON Hackathon 2K26** (Track 02 — Frontline Public Departments: Animal Husbandry, Dairy Development & Fisheries, Andhra Pradesh) by **Keyboard Smashers (Team ID: AG-116)**.

---

## Problem

Andhra Pradesh has a 974 km coastline, 555 marine fishing villages, and over 1.5 lakh fisher families. Before dawn, fisherfolk need fast, trustworthy answers on:
1. Whether sea and weather conditions around their harbour show elevated risk,
2. What reference price range to expect at the landing centre before negotiating with middlemen, and
3. How to check preliminary eligibility and required documents for **Matsyakarula Sevalo** (Rs 20,000 support during the 61-day marine fishing ban from 15 April to 14 June).

Official advisories and scheme circulars often exist in technical English or scattered portals rather than spoken Telugu or Tenglish.

---

## Solution: One Voice Agent, Three Specialists

Jala Sarathi is a mobile-first voice PWA. A fisher speaks or types in **Telugu**, **Tenglish**, or **English**, and **one voice agent** routes the request deterministically to **three specialists**:

1. **Marine Intelligence Specialist** — Checks Visakhapatnam (pilot), Kakinada, Machilipatnam, Krishnapatnam/Nellore, and Kalingapatnam/Srikakulam departure and return windows using Open-Meteo marine and weather APIs.
2. **Market Intelligence Specialist** — Shows a **SIMULATED DEMO DATA** reference price table (Vanjaram, Pomfret, Prawns, Sardine, Mackerel) and compares a buyer's offer against the demo reference.
3. **Fisheries Governance Specialist** — Runs a preliminary **Matsyakarula Sevalo** checklist, lists required documents, and creates a draft ticket (`JS-XXXXXX`) for officer review.

Every answer displays its **data honesty label**, **source**, **retrieval timestamp**, **disclaimer**, and **spoken voiceover** in the same language, with a **Hear again** button.

---

## Architecture

```mermaid
flowchart LR
  U["Fisher / Field Staff (Voice or Text)"] --> UI["Jala Sarathi PWA (Next.js App Router)"]
  UI -->|"STT / TTS (optional env keys)"| SV["Sarvam Saaras STT & Bulbul TTS"]
  UI -->|"POST /api/ask"| RT["Deterministic Intent & Language Router"]
  RT -->|"marine"| M1["Marine Intelligence (/api/marine)"]
  RT -->|"market"| M2["Market Intelligence (/api/market)"]
  RT -->|"governance"| M3["Fisheries Governance (/api/governance)"]
  M1 --> OM["Open-Meteo Marine + Weather APIs"]
  M3 --> TS["In-Memory Ticket Store (/api/tickets, /api/officer)"]
```

---

## Tech Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript (strict)
- **Voice:** Sarvam Saaras v2 STT & Bulbul v2 TTS (server-side with 3-key rotation), with automatic browser `SpeechRecognition` / `speechSynthesis` and typed fallback in demo mode
- **Marine Data:** Open-Meteo Forecast & Marine APIs (keyless)
- **PWA:** Web App Manifest, SVG icon, Service Worker offline shell (`/public/sw.js`)
- **Tests:** `node --test` (`tests/core.test.ts`)
- **Hosting Target:** Vercel free tier

---

## Data Sources & Honesty Labels

Every response is tagged with one of four explicit labels:

| Label | Where Used | Meaning |
| --- | --- | --- |
| `LIVE FORECAST` | Marine Intelligence | Live Open-Meteo forecast for the selected harbour and window. Green means no relevant warning found in retrieved data—never a safety guarantee. Official IMD/INCOIS warnings override every answer. |
| `SIMULATED DEMO DATA` | Market Intelligence & Marine Offline Fallback | Prototype demo price table or offline marine fallback. Never presented as live harbour prices or for real launch decisions. |
| `OFFICIAL DOCUMENT` | Fisheries Governance | Preliminary check based on published AP Fisheries Department criteria. Final eligibility is decided by Fisheries Department verification and officer approval. |
| `USER SUBMITTED` | Ticket Tracking | Prototype draft ticket stored in server memory (resets on server restart). |

---

## Setup & Local Development

```bash
npm install
npm test
npm run typecheck
npm run build
npm run dev
```

Open `http://localhost:3000`. Demo mode works immediately with zero API keys.

### Environment Variables

Copy `.env.example` to `.env.local` for local testing or configure in Vercel Project Settings:

| Variable | Purpose | Required |
| --- | --- | --- |
| `SARVAM_API_KEY_1` | Primary Sarvam AI key (STT/TTS) | Optional (demo fallback works without it) |
| `SARVAM_API_KEY_2` | Secondary Sarvam AI key for 401/403/429 rotation | Optional |
| `SARVAM_API_KEY_3` | Tertiary Sarvam AI key for rotation | Optional |
| `OFFICER_DEMO_USER` | Officer dashboard username | Required to enable officer login |
| `OFFICER_DEMO_PASSWORD` | Officer dashboard password | Required to enable officer login |
| `NEXT_PUBLIC_SITE_URL` | Canonical deployment URL for SEO metadata | Optional |

---

## Deploying to Vercel (Free Tier)

1. Import `harshavardhanm08/jala-sarathi` in Vercel.
2. Select **Next.js** preset with root directory `./`.
3. Add environment variables in Vercel Project Settings (`SARVAM_API_KEY_1..3`, `OFFICER_DEMO_USER`, `OFFICER_DEMO_PASSWORD`, `NEXT_PUBLIC_SITE_URL`).
4. Deploy.

---

## 90-Second Demo Script

1. **0:00–0:15 — Language & Voice:** Tap **తెలుగు** / **Tenglish** / **English** chips to show instant sample, placeholder, and status updates.
2. **0:15–0:35 — Marine Specialist:** Ask *"Repu samudram ki vellacha?"* (or tap sample). Show `LIVE FORECAST`, wind/wave metrics, IMD/INCOIS links, and Tenglish voiceover.
3. **0:35–0:55 — Market Specialist:** Ask *"Ee roju vanjaram rate entha?"* and enter a buyer offer (`450`). Show `SIMULATED DEMO DATA` label and below-reference comparison.
4. **0:55–1:20 — Governance & Officer Flow:** Ask *"Ban time lo dabbulu vastaya? Nenu eligible na?"*, then click **Create draft ticket**. Track `JS-XXXXXX`, sign in to the Officer dashboard, and verify the ticket.
5. **1:20–1:30 — Agent Activity & Privacy:** Point to the live Agent Activity log (`intent → specialist`, latency, source label) and note zero Aadhaar/bank/raw voice storage.

---

## Security & Privacy

- No citizen login; officer demo login fails closed if env credentials are unset.
- No Aadhaar numbers, bank account numbers, OTPs, or raw voice audio are stored.
- Security headers (`CSP`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`) configured in `next.config.mjs`.
- Rate limiting enabled on all API routes.

---

## Limitations & Roadmap

- **Current limitations:** Fish prices are simulated demo data; draft tickets use in-memory server storage; cyclone warnings link to official IMD/INCOIS portals rather than predicting cyclones.
- **Roadmap:** Verified AP landing-centre price feeds, persistent database backing for officer tickets, and automated INCOIS/IMD alert ingestion.

---

## Team AG-116 — Keyboard Smashers

- **Kona Dedeepya**
- **M Harsha Vardhan**
- **K Neha Sri**
- **M Hasini**
