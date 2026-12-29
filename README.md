# Jala Sarathi

**Can I go to sea today? Ask by voice.**

Jala Sarathi is a Telugu, English and Tenglish voice companion for Andhra Pradesh fisherfolk. One voice agent routes spoken questions to three specialists: marine advisory, fish reference prices, and fisheries scheme guidance.

Built by team **Keyboard Smashers (AG-116)** for AGENTRON Hackathon 2K26, Track 02 — Animal Husbandry, Dairy Development & Fisheries.

## What it does

- **Marine Intelligence:** location-based advisory by harbour, departure time and return time using Open-Meteo marine and weather data. GREEN means no relevant warning was found in retrieved data — never "safe to go". Official IMD/INCOIS warnings always override.
- **Market Intelligence:** fish reference prices with unit, date and source. Prototype prices are clearly labelled **SIMULATED DEMO DATA** because no free verified landing-centre feed is available.
- **Fisheries Governance:** preliminary Matsyakarula Sevalo check (Rs 20,000, 61-day ban), cited document checklist, draft application, ticket ID, status lookup and officer dashboard.
- **Voice:** Sarvam Saaras speech-to-text and Bulbul text-to-speech through server routes, with up to three keys rotated on quota errors. Without keys, demo mode uses browser speech and typed Tenglish.
- **PWA:** installable, offline shell, mobile-first, sample questions and typed fallback.

Answer language matches the question: Telugu script questions get Telugu text and voiceover, Tenglish gets Tenglish, English gets English.

Every answer carries a data label — LIVE VERIFIED, OFFICIAL DOCUMENT, SIMULATED DEMO DATA or USER SUBMITTED — with source and timestamp.

## Design and quality

- Sea storyline hero: sunrise, animated SVG waves, language chips, large pulsing mic, glass cards and scroll reveal, with `prefers-reduced-motion` support and visible keyboard focus.
- Agent activity log: each answer shows detected language, routed intent, specialist, source label, response time and voiceover readiness. The log is kept only in the current page session; the answers-today count is stored only on the user's device. No personal data is logged.
- Routing evals: nine fixed cases cover marine, market and governance questions in Telugu, Tenglish and English, checking both language detection and specialist routing.
- Free-stack ready: GitHub for code, Vercel for hosting, database seam for tickets, and optional Umami analytics / Tally contact form through environment placeholders. Nothing analytics- or contact-related loads until those values are set after launch.

## Architecture

```mermaid
flowchart LR
  A[Fisher speaks Telugu / Tenglish] --> B[Sarvam Saaras STT or browser speech]
  B --> C[Deterministic intent router]
  C --> D[Marine: Open-Meteo APIs]
  C --> E[Market: labelled demo price table]
  C --> F[Governance: cited scheme rules + tickets]
  D --> G[Answer card with source and time]
  E --> G
  F --> G
  G --> H[Sarvam Bulbul TTS or browser voice]
```

Stack: Next.js, React, TypeScript, PWA service worker. Deterministic rules decide advisory level and scheme outcome; no language model invents live data.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. Demo mode works without any API key.

## Environment variables

Copy `.env.example` to `.env.local` locally, or set these in Vercel Project Settings → Environment Variables:

| Variable | Purpose |
|---|---|
| `SARVAM_API_KEY_1` | Primary Sarvam voice key |
| `SARVAM_API_KEY_2` | Rotation key if first key quota finishes |
| `SARVAM_API_KEY_3` | Third rotation key |
| `OFFICER_DEMO_USER` | Officer dashboard demo username |
| `OFFICER_DEMO_PASSWORD` | Officer dashboard demo password |
| `NEXT_PUBLIC_SITE_URL` | Public site URL for canonical/SEO |
| `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | Optional Umami analytics ID, post-launch only |
| `NEXT_PUBLIC_UMAMI_SCRIPT_URL` | Optional Umami script URL, post-launch only |
| `NEXT_PUBLIC_TALLY_FORM_URL` | Optional Tally contact form URL, post-launch only |

Never commit real keys. Keys stay server-side only.

## Deploy on Vercel (free)

1. Import `harshavardhanm08/jala-sarathi` in Vercel.
2. Framework preset: Next.js. Root directory: `./`.
3. Add the environment variables above.
4. Deploy, then test on a real phone: mic, sample questions, marine card, price card, scheme ticket, officer login.

## Data honesty

- Marine data: Open-Meteo, keyless, with source and retrieval time. Offline fallback is labelled sample data and must not be used for a real launch decision.
- Cyclone and severe warnings: IMD and INCOIS are the authorities. Jala Sarathi explains retrieved conditions and links official sources; it does not predict cyclones.
- Fish prices: simulated demo table. Verified harbour feed integration is roadmap.
- Scheme: preliminary check only, using qualified language. Final eligibility is decided by Fisheries Department verification and officer approval.
- No Aadhaar numbers, bank details or raw voice recordings are stored. Prototype tickets are kept in server memory and reset on restart; a database is the production seam.

## 90-second demo

1. **0–30s Marine:** "Repu samudram ki vellacha?" → harbour and trip-time advisory card.
2. **30–60s Market:** "Ee roju vanjaram rate entha?" → reference price, demo label said out loud.
3. **60–90s Governance:** "Ban time lo dabbulu vastaya?" → preliminary check, checklist, ticket, officer view.

Fallbacks: typed Tenglish, sample-question buttons, browser voice, demo video.

## Tests

```bash
npm test
npm run build
```

## Post-launch checklist

- [ ] Domain connected and site live on Vercel
- [ ] Google Search Console verified and `sitemap.xml` submitted
- [ ] SEO title, description, keywords, Open Graph/Twitter cards, canonical, `robots.txt`, `sitemap.xml` and JSON-LD checked on the live domain
- [ ] Absolute Open Graph image URL updated after the final domain is known
- [ ] Useful public content checked: marine, price and scheme journeys explainable without login
- [ ] Fast mobile load, no broken links, real-phone PWA install and offline shell retested
- [ ] Optional Umami analytics and Tally contact form enabled only with real IDs

## Roadmap

Live IMD/INCOIS feed integration, verified harbour price feeds, incident reporting, field testing with fisherfolk, WhatsApp/call channel, more landing centres and coastal languages.

## Disclaimer

AGENTRON prototype, not an official government website. Advisory only: no sea-safety guarantee, no price guarantee, no benefit approval, no rescue dispatch. In an emergency, contact official services.

MIT License.
