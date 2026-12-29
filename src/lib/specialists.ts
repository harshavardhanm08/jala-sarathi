import { polishAnswerWithGemini } from "@/lib/gemini";
import { DEMO_MARINE_FALLBACK, HARBOURS } from "@/lib/harbours";
import { getSosGuidance } from "@/lib/sos";
import { createReliefTicket, getHarbourOverride, getTicketById } from "@/lib/store";
import type {
  AdvisoryLevel,
  AskRequest,
  AskResponse,
  BuyerOfferEvaluation,
  FishPriceItem,
  GovernanceChecklistInput,
  GovernanceResponse,
  HarbourId,
  LanguageCode,
  MarineForecastResponse,
  MarketResponse,
  ReliefTicket,
  SpecialistId,
} from "@/types/jala-sarathi";

export function getCurrentIstWindow(): {
  departureTime: string;
  returnTime: string;
} {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Kolkata",
    }).formatToParts(new Date());
    const h = Number(parts.find((p) => p.type === "hour")?.value ?? "5");
    const m = Number(parts.find((p) => p.type === "minute")?.value ?? "0");
    const depH = Number.isFinite(h) ? h % 24 : 5;
    const depM = Number.isFinite(m) ? m % 60 : 0;
    const retH = (depH + 6) % 24;
    return {
      departureTime: `${String(depH).padStart(2, "0")}:${String(depM).padStart(2, "0")}`,
      returnTime: `${String(retH).padStart(2, "0")}:${String(depM).padStart(2, "0")}`,
    };
  } catch {
    return { departureTime: "05:00", returnTime: "11:00" };
  }
}

const marineCache = new Map<
  HarbourId,
  {
    expiresAt: number;
    windSpeedKts: number;
    windGustKts: number;
    windDirection: string;
    waveHeightM: number;
    wavePeriodSec: number;
    rainProbabilityPct: number;
    visibilityKm: number;
    isLive: boolean;
    isDemoFallback: boolean;
    source: string;
  }
>();

function degreesToCompass(deg: number): string {
  const dirs = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
  const idx = Math.round(((deg % 360) / 22.5)) % 16;
  return dirs[idx] ?? "NE";
}

function parseTimeMinutes(hhmm: string): number | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(hhmm.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const mins = Number(match[2]);
  return hours * 60 + mins;
}

export function validateTripWindow(
  departureTime: string,
  returnTime: string,
): MarineForecastResponse["timeValidation"] & { durationMinutes: number } {
  const depMins = parseTimeMinutes(departureTime);
  const retMins = parseTimeMinutes(returnTime);

  if (depMins === null || retMins === null) {
    return {
      valid: false,
      warning: true,
      durationMinutes: 0,
      message: {
        te: "దయచేసి సరైన బయలుదేరే మరియు తిరిగి వచ్చే సమయాన్ని (HH:MM) ఇవ్వండి.",
        teng: "Dayachesi valid departure mariyu return time (HH:MM) ivvandi.",
        en: "Please enter valid departure and return times (HH:MM).",
      },
    };
  }

  let duration = retMins - depMins;
  let crossesMidnight = false;
  if (duration <= 0) {
    duration += 24 * 60;
    crossesMidnight = true;
  }

  const hours = Math.floor(duration / 60);
  const mins = duration % 60;
  const durLabel = `${hours}h ${String(mins).padStart(2, "0")}m`;

  if (crossesMidnight || duration > 14 * 60) {
    return {
      valid: true,
      warning: true,
      durationMinutes: duration,
      message: {
        te: `యాత్ర వ్యవధి ${durLabel} (రాత్రి లేదా 14 గంటలకు మించి). తీరప్రాంత గస్తీతో సంప్రదించి VHF ఛానల్ 16 ఆన్‌లో ఉంచండి.`,
        teng: `Trip duration ${durLabel} (overnight or >14h). Coast Guard VHF Channel 16 on lo unchandi.`,
        en: `Extended voyage (${durLabel}, overnight or >14h). Keep VHF Channel 16 active and inform harbour desk.`,
      },
    };
  }

  return {
    valid: true,
    warning: false,
    durationMinutes: duration,
    message: {
      te: `యాత్ర వ్యవధి: ${durLabel} • పగటిపూట తిరిగి వచ్చే సమయం నమోదైంది.`,
      teng: `Trip duration: ${durLabel} • Daylight return window confirmed.`,
      en: `Trip duration: ${durLabel} • Daylight return window confirmed.`,
    },
  };
}

function classifyAdvisory(
  windKts: number,
  gustKts: number,
  waveM: number,
): AdvisoryLevel {
  if (windKts >= 22 || gustKts >= 28 || waveM >= 2.5) return "RED";
  if (windKts >= 15 || gustKts >= 20 || waveM >= 1.6) return "YELLOW";
  return "GREEN";
}

function buildMarineSummary(
  harbourId: HarbourId,
  advisory: AdvisoryLevel,
  windKts: number,
  waveM: number,
  returnTime: string,
  isDemoFallback: boolean,
): Record<LanguageCode, string> {
  const h = HARBOURS[harbourId];
  const tag = isDemoFallback ? " [SIMULATED DEMO DATA]" : "";
  if (advisory === "RED") {
    return {
      te: `${h.nameTe} వద్ద రెడ్ అలర్ట్ స్థాయి ఉంది (గాలి ${windKts} నాట్లు, అలలు ${waveM.toFixed(1)} మీ.). దయచేసి సముద్రానికి వెళ్లవద్దు. IMD/INCOIS అధికారిక హెచ్చరికలను పాటించండి.${tag}`,
      teng: `${h.nameEn} daggara RED alert level undi (gaali ${windKts} kts, alalu ${waveM.toFixed(1)}m). Samudraniki vellakandi. IMD/INCOIS official warnings follow avvandi.${tag}`,
      en: `RED advisory level at ${h.nameEn} (wind ${windKts} kts, waves ${waveM.toFixed(1)} m). Do NOT venture into sea. Follow official IMD/INCOIS warnings.${tag}`,
    };
  }
  if (advisory === "YELLOW") {
    return {
      te: `${h.nameTe} వద్ద ఎల్లో జాగ్రత్త స్థాయి (గాలి ${windKts} నాట్లు, అలలు ${waveM.toFixed(1)} మీ.). చిన్న కట్టమరన్ బోట్లు వెళ్లకపోవడమే మంచిది. ${returnTime} లోపు తిరిగి రండి.${tag}`,
      teng: `${h.nameEn} lo YELLOW caution undi (gaali ${windKts} kts, alalu ${waveM.toFixed(1)}m). Chinna catamaran boatlu vellakudadhu. ${returnTime} lopala return avvandi.${tag}`,
      en: `YELLOW caution at ${h.nameEn} (wind ${windKts} kts, waves ${waveM.toFixed(1)} m). Small traditional crafts should avoid open sea. Plan return by ${returnTime}.${tag}`,
    };
  }
  return {
    te: `${h.nameTe} వద్ద గ్రీన్ స్థాయి (సంబంధిత ప్రతికూల హెచ్చరికలు గుర్తించబడలేదు). గాలి ${windKts} నాట్లు, అలలు ${waveM.toFixed(1)} మీ. గ్రీన్ అంటే సంపూర్ణ భద్రత అని కాదు — ${returnTime} లోపు తిరిగి రండి.${tag}`,
    teng: `${h.nameEn} lo GREEN level (relevant adverse warnings kanipinchaledu). Gaali ${windKts} kts, alalu ${waveM.toFixed(1)}m. Green ante 100% safe kaadu — ${returnTime} lopala return avvandi.${tag}`,
    en: `GREEN level at ${h.nameEn} (no relevant adverse warning detected). Wind ${windKts} kts, waves ${waveM.toFixed(1)} m. GREEN never guarantees safety — plan return by ${returnTime}.${tag}`,
  };
}

export async function getMarineForecast(
  harbourId: HarbourId,
  departureTime?: string,
  returnTime?: string,
): Promise<MarineForecastResponse> {
  const istDefault = getCurrentIstWindow();
  const effectiveDep = departureTime?.trim() || istDefault.departureTime;
  const effectiveRet = returnTime?.trim() || istDefault.returnTime;
  const h = HARBOURS[harbourId];
  const fallback = DEMO_MARINE_FALLBACK[harbourId];
  const timeCheck = validateTripWindow(effectiveDep, effectiveRet);
  const override = getHarbourOverride(harbourId);

  let windSpeedKts = fallback.windSpeedKts;
  let windGustKts = fallback.windGustKts;
  let windDirection = fallback.windDirection;
  let waveHeightM = fallback.waveHeightM;
  let wavePeriodSec = fallback.wavePeriodSec;
  let rainProbabilityPct = fallback.rainProbabilityPct;
  let visibilityKm = fallback.visibilityKm;
  let isLive = false;
  let isDemoFallback = true;
  let source = "SIMULATED DEMO DATA (Offline Fallback)";

  const cached = marineCache.get(harbourId);
  if (cached && cached.expiresAt > Date.now()) {
    windSpeedKts = cached.windSpeedKts;
    windGustKts = cached.windGustKts;
    windDirection = cached.windDirection;
    waveHeightM = cached.waveHeightM;
    wavePeriodSec = cached.wavePeriodSec;
    rainProbabilityPct = cached.rainProbabilityPct;
    visibilityKm = cached.visibilityKm;
    isLive = cached.isLive;
    isDemoFallback = cached.isDemoFallback;
    source = cached.source;
  } else {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4000);

      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${h.lat}&longitude=${h.lon}&current=wind_speed_10m,wind_gusts_10m,wind_direction_10m,precipitation_probability,visibility&wind_speed_unit=kn&timezone=Asia%2FKolkata`;
      const marineUrl = `https://marine-api.open-meteo.com/v1/marine?latitude=${h.lat}&longitude=${h.lon}&current=wave_height,wave_period&timezone=Asia%2FKolkata`;

      const [weatherRes, marineRes] = await Promise.all([
        fetch(weatherUrl, { signal: controller.signal, cache: "no-store" }),
        fetch(marineUrl, { signal: controller.signal, cache: "no-store" }),
      ]);

      clearTimeout(timer);

      if (weatherRes.ok) {
        const wJson = (await weatherRes.json()) as {
          current?: {
            wind_speed_10m?: number;
            wind_gusts_10m?: number;
            wind_direction_10m?: number;
            precipitation_probability?: number;
            visibility?: number;
          };
        };
        if (wJson.current) {
          if (typeof wJson.current.wind_speed_10m === "number") {
            windSpeedKts = Math.round(wJson.current.wind_speed_10m);
          }
          if (typeof wJson.current.wind_gusts_10m === "number") {
            windGustKts = Math.round(wJson.current.wind_gusts_10m);
          }
          if (typeof wJson.current.wind_direction_10m === "number") {
            windDirection = degreesToCompass(wJson.current.wind_direction_10m);
          }
          if (typeof wJson.current.precipitation_probability === "number") {
            rainProbabilityPct = Math.round(wJson.current.precipitation_probability);
          }
          if (typeof wJson.current.visibility === "number") {
            visibilityKm = Math.max(1, Math.round(wJson.current.visibility / 1000));
          }
          isLive = true;
          isDemoFallback = false;
          source = "Open-Meteo Live Weather & Marine Forecast";
        }
      }

      if (marineRes.ok) {
        const mJson = (await marineRes.json()) as {
          current?: {
            wave_height?: number;
            wave_period?: number;
          };
        };
        if (mJson.current) {
          if (typeof mJson.current.wave_height === "number") {
            waveHeightM = Number(mJson.current.wave_height.toFixed(1));
          }
          if (typeof mJson.current.wave_period === "number") {
            wavePeriodSec = Math.round(mJson.current.wave_period);
          }
        }
      }

      if (isLive) {
        marineCache.set(harbourId, {
          expiresAt: Date.now() + 60_000,
          windSpeedKts,
          windGustKts,
          windDirection,
          waveHeightM,
          wavePeriodSec,
          rainProbabilityPct,
          visibilityKm,
          isLive,
          isDemoFallback,
          source,
        });
      }
    } catch {
      // Cleanly fall back to SIMULATED DEMO DATA when network/Open-Meteo is unavailable
    }
  }

  const computedAdvisory = classifyAdvisory(windSpeedKts, windGustKts, waveHeightM);
  const advisory = override ?? computedAdvisory;

  return {
    harbourId,
    harbourNameEn: h.nameEn,
    harbourNameTe: h.nameTe,
    advisory,
    advisoryOverride: Boolean(override),
    windSpeedKts,
    windGustKts,
    windDirection,
    waveHeightM,
    wavePeriodSec,
    rainProbabilityPct,
    visibilityKm,
    tideEstimateM: fallback.tideEstimateM,
    tideTrend: fallback.tideTrend,
    departureTime: effectiveDep,
    returnTime: effectiveRet,
    durationMinutes: timeCheck.durationMinutes,
    timeValidation: {
      valid: timeCheck.valid,
      warning: timeCheck.warning,
      message: timeCheck.message,
    },
    summary: buildMarineSummary(
      harbourId,
      advisory,
      windSpeedKts,
      waveHeightM,
      effectiveRet,
      isDemoFallback,
    ),
    disclaimer: {
      te: "గ్రీన్ అంటే సంబంధిత హెచ్చరికలు కనుగొనబడలేదు అని మాత్రమే అర్థం — సముద్రం 100% సురక్షితం అని ఎప్పుడూ కాదు. IMD/INCOIS మరియు పోర్ట్ అధికారుల ఆదేశాలే తుది.",
      teng: "GREEN ante relevant warning kanipinchaledu ani matrame — 100% safe ani kaadu. Official IMD/INCOIS & Port warnings always override.",
      en: "GREEN means no relevant warning was found — never that the sea is safe. Official IMD, INCOIS, and Coast Guard warnings always override.",
    },
    source,
    dataLabel: isLive ? "LIVE FORECAST" : "SIMULATED DEMO DATA",
    isLive,
    isDemoFallback,
    fetchedAtIso: new Date().toISOString(),
    officialLinks: {
      imd: "https://mausam.imd.gov.in",
      incois: "https://incois.gov.in",
    },
  };
}

const BASE_FISH_PRICES: FishPriceItem[] = [
  {
    id: "vanjaram",
    nameEn: "Vanjaram (King Seer)",
    nameTe: "వంజరం చేప",
    nameTeng: "Vanjaram",
    modalPriceInr: 720,
    minPriceInr: 680,
    maxPriceInr: 760,
    unit: "kg",
    trend: "up",
  },
  {
    id: "pomfret",
    nameEn: "White Pomfret",
    nameTe: "చందమామ చేప",
    nameTeng: "White Pomfret",
    modalPriceInr: 860,
    minPriceInr: 810,
    maxPriceInr: 920,
    unit: "kg",
    trend: "steady",
  },
  {
    id: "prawns",
    nameEn: "Tiger Prawns",
    nameTe: "టైగర్ రొయ్యలు",
    nameTeng: "Tiger Prawns",
    modalPriceInr: 540,
    minPriceInr: 490,
    maxPriceInr: 590,
    unit: "kg",
    trend: "up",
  },
  {
    id: "sardine",
    nameEn: "Indian Sardine",
    nameTe: "కవళ్లు",
    nameTeng: "Kavallu / Sardine",
    modalPriceInr: 165,
    minPriceInr: 140,
    maxPriceInr: 190,
    unit: "kg",
    trend: "steady",
  },
  {
    id: "mackerel",
    nameEn: "Indian Mackerel",
    nameTe: "కానగర్తలు",
    nameTeng: "Kanagarthalu / Mackerel",
    modalPriceInr: 230,
    minPriceInr: 205,
    maxPriceInr: 260,
    unit: "kg",
    trend: "down",
  },
];

const HARBOUR_PRICE_OFFSET: Record<HarbourId, number> = {
  visakhapatnam: 0,
  kakinada: -15,
  machilipatnam: -20,
  krishnapatnam: 10,
  kalingapatnam: -25,
};

export function getMarketIntelligence(
  harbourId: HarbourId,
  fishId = "vanjaram",
  buyerOfferInr?: number,
): MarketResponse {
  const offset = HARBOUR_PRICE_OFFSET[harbourId];
  const items: FishPriceItem[] = BASE_FISH_PRICES.map((item) => ({
    ...item,
    modalPriceInr: Math.max(80, item.modalPriceInr + offset),
    minPriceInr: Math.max(60, item.minPriceInr + offset),
    maxPriceInr: Math.max(100, item.maxPriceInr + offset),
  }));

  const selectedFish =
    items.find((item) => item.id === fishId) ?? items[0]!;

  let evaluation: BuyerOfferEvaluation | undefined;
  if (typeof buyerOfferInr === "number" && Number.isFinite(buyerOfferInr) && buyerOfferInr > 0) {
    const diffInr = Math.round(buyerOfferInr - selectedFish.modalPriceInr);
    const diffPct = Math.round((diffInr / selectedFish.modalPriceInr) * 100);
    let verdict: BuyerOfferEvaluation["verdict"] = "FAIR";
    if (diffPct >= 5) verdict = "ABOVE_MODAL";
    else if (diffPct <= -15) verdict = "LOW";
    else if (diffPct <= -5) verdict = "SLIGHTLY_LOW";

    evaluation = {
      fishId: selectedFish.id,
      fishNameEn: selectedFish.nameEn,
      offeredPriceInr: Math.round(buyerOfferInr),
      modalPriceInr: selectedFish.modalPriceInr,
      diffInr,
      diffPct,
      verdict,
      message: {
        te: `SIMULATED DEMO DATA: ${selectedFish.nameTe} నమూనా ధర ₹${selectedFish.modalPriceInr}/కిలో. వ్యాపారి ధర ₹${Math.round(buyerOfferInr)} (${diffInr >= 0 ? "+" : ""}${diffPct}%). ధర హామీ లేదు.`,
        teng: `SIMULATED DEMO DATA: ${selectedFish.nameTeng} sample rate ₹${selectedFish.modalPriceInr}/kg. Buyer offer ₹${Math.round(buyerOfferInr)} (${diffInr >= 0 ? "+" : ""}${diffPct}%). Guarantee ledu.`,
        en: `SIMULATED DEMO DATA: ${selectedFish.nameEn} demo benchmark is ₹${selectedFish.modalPriceInr}/kg. Offer ₹${Math.round(buyerOfferInr)} is ${diffPct >= 0 ? "+" : ""}${diffPct}% vs demo modal. No price guarantee.`,
      },
    };
  }

  return {
    harbourId,
    items,
    selectedFish,
    evaluation,
    isDemoData: true,
    dataLabel: "SIMULATED DEMO DATA",
    source: "Jala Sarathi Demo Harbour Benchmark Table",
    disclaimer: {
      te: "SIMULATED DEMO DATA: చేపల ధరలకు ఉచిత లైవ్ ప్రభుత్వ API లేదు. ఇవి నమూనా రేట్లు మాత్రమే — ధర హామీ లేదు.",
      teng: "SIMULATED DEMO DATA: Live govt fish price API ledu. Ivi sample rates matrame — price guarantee ledu.",
      en: "SIMULATED DEMO DATA: No free live government fish price API exists. Reference demo figures only — no price guarantee.",
    },
    updatedAtIso: new Date().toISOString(),
  };
}

export function getGovernanceAdvisory(
  checklist: GovernanceChecklistInput = {
    hasRegisteredCraft: true,
    hasFisherIdCard: true,
    noConcurrentPension: true,
  },
): GovernanceResponse {
  const passedCount = [
    checklist.hasRegisteredCraft,
    checklist.hasFisherIdCard,
    checklist.noConcurrentPension,
  ].filter(Boolean).length;

  const preliminaryEligible = passedCount === 3;

  return {
    schemeName: "Matsyakarula Sevalo (Marine Fishing Ban Relief)",
    reliefAmountInr: 20000,
    banPeriod: "15 Apr – 14 Jun (61 days)",
    preliminaryEligible,
    checklistPassedCount: passedCount,
    checklistTotalCount: 3,
    documents: {
      te: [
        "పడవ రిజిస్ట్రేషన్ సర్టిఫికెట్ (RC)",
        "చెల్లుబాటు అయ్యే MFRA సముద్ర వేట లైసెన్స్",
        "మత్స్యశాఖ బయోమెట్రిక్ గుర్తింపు కార్డు",
        "బ్యాంక్ పాస్‌బుక్ నకలు (FDO భౌతిక తనిఖీ వద్ద మాత్రమే)",
      ],
      teng: [
        "Craft Registration Certificate (Boat RC)",
        "Active MFRA Marine Fishing License",
        "Department Biometric Fisher ID Card",
        "Bank Passbook copy (Only at physical FDO visit)",
      ],
      en: [
        "Craft Registration Certificate (Boat RC)",
        "Active MFRA Marine Fishing License",
        "Department Biometric Fisher Identity Card",
        "Bank Passbook copy (Physical FDO verification only)",
      ],
    },
    summary: {
      te: `మత్స్యకారుల సేవలో కింద 61 రోజుల వేట నిషేధ కాలానికి ₹20,000 ఆర్థిక సాయం పథకం ఉంది. ప్రాథమిక పరిశీలన: ${passedCount}/3 ప్రమాణాలు. ఇది అధికారిక అర్హత నిర్ధారణ కాదు — FDO అధికారి తుది నిర్ణయం తీసుకుంటారు.`,
      teng: `Matsyakarula Sevalo scheme lo 61-day ban relief ₹20,000 undi. Preliminary check: ${passedCount}/3 match. Idi official eligibility kaadu — FDO officer final decision teesukuntaru.`,
      en: `Matsyakarula Sevalo provides ₹20,000 relief during the 61-day marine fishing ban (15 Apr – 14 Jun). Preliminary check: ${passedCount}/3 criteria met. Never officially eligible here — FDO officer decides.`,
    },
    disclaimer: {
      te: "ఆధార్, బ్యాంక్ ఖాతా, OTP లేదా వాయిస్ రికార్డింగ్ సేకరించము. తుది అర్హతను మత్స్యశాఖ అధికారి మాత్రమే నిర్ణయిస్తారు.",
      teng: "Aadhaar, bank account, OTP or raw voice collect cheyamu. Final eligibility officer decide chestaru.",
      en: "Zero Aadhaar, bank, OTP, or raw voice stored. Preliminary check only — Fisheries Department officer decides official eligibility.",
    },
    sourceUrl: "https://fisheries.ap.gov.in",
    dataLabel: "OFFICIAL SCHEME GUIDANCE",
    updatedAtIso: new Date().toISOString(),
  };
}

function isSosIntent(query: string): boolean {
  const q = query.toLowerCase();
  const sosPhrases = [
    "sos",
    "stuck at sea",
    "stuck in sea",
    "irukkupoyanu",
    "samudram lo",
    "సహాయం",
    "చిక్కుకున్నాను",
    "ప్రమాదం",
    "emergency",
    "mayday",
    "rescue",
    "capsized",
    "engine failed",
    "life jacket",
  ];
  return sosPhrases.some((p) => q.includes(p));
}

function isMemoryRecallIntent(query: string): boolean {
  const q = query.toLowerCase();
  const memoryPhrases = [
    "mundhu",
    "mundu",
    "earlier",
    "previous",
    "last question",
    "what did i ask",
    "daniki samadhanam",
    "repeat",
    "ముందు",
    "ఇంతకుముందు",
    "మళ్ళీ చెప్పు",
  ];
  return memoryPhrases.some((p) => q.includes(p));
}

function detectSpecialist(query: string): SpecialistId {
  const q = query.toLowerCase();
  if (isSosIntent(q)) return "sos";

  let govScore = 0;
  let marketScore = 0;
  let marineScore = 0;

  const govStrong = [
    "matsyakarula",
    "sevalo",
    "20000",
    "20,000",
    "20k",
    "ban relief",
    "scheme",
    "ticket",
    "eligible",
    "eligibility",
    "document",
    "checklist",
    "pension",
    "fdo",
    "మత్స్యకారుల",
    "సేవలో",
    "నిషేధ",
    "సాయం",
    "అర్హత",
    "పత్రాలు",
    "టికెట్",
    "పథకం",
  ];
  for (const kw of govStrong) {
    if (q.includes(kw)) govScore += 3;
  }

  const marketStrong = [
    "price",
    "rate",
    "vanjaram",
    "pomfret",
    "prawn",
    "sardine",
    "mackerel",
    "buyer",
    "offer",
    "market",
    "ధర",
    "రేటు",
    "చేప",
    "వంజరం",
    "రొయ్య",
    "వ్యాపారి",
    "entha",
    "konukkuntunnadu",
  ];
  for (const kw of marketStrong) {
    if (q.includes(kw)) marketScore += 3;
  }
  if (/\bfish\b/.test(q)) marketScore += 2;

  const marineStrong = [
    "sea",
    "weather",
    "wind",
    "wave",
    "cyclone",
    "storm",
    "rain",
    "harbour",
    "tide",
    "సముద్రా",
    "సముద్రం",
    "వాతావరణం",
    "గాలి",
    "అలలు",
    "తుఫాన్",
    "samudram",
    "samudraniki",
    "vellavacha",
    "vellacha",
  ];
  for (const kw of marineStrong) {
    if (q.includes(kw)) marineScore += 3;
  }

  if (govScore >= marketScore && govScore >= marineScore && govScore > 0) {
    return "governance";
  }
  if (marketScore > govScore && marketScore >= marineScore && marketScore > 0) {
    return "market";
  }
  return "marine";
}

function detectHarbourFromQuery(query: string, fallback: HarbourId): HarbourId {
  const q = query.toLowerCase();
  if (q.includes("kakinada") || q.includes("కాకినాడ")) return "kakinada";
  if (q.includes("machili") || q.includes("మచిలీ")) return "machilipatnam";
  if (q.includes("krishna") || q.includes("కృష్ణపట్నం")) return "krishnapatnam";
  if (q.includes("kalinga") || q.includes("కళింగ")) return "kalingapatnam";
  if (q.includes("vizag") || q.includes("visakh") || q.includes("విశాఖ")) return "visakhapatnam";
  return fallback;
}

function detectFishFromQuery(query: string, fallback = "vanjaram"): string {
  const q = query.toLowerCase();
  if (q.includes("pomfret") || q.includes("చందమామ")) return "pomfret";
  if (q.includes("prawn") || q.includes("రొయ్య")) return "prawns";
  if (q.includes("sardine") || q.includes("కవళ్లు") || q.includes("kavallu")) return "sardine";
  if (q.includes("mackerel") || q.includes("కానగర్త")) return "mackerel";
  if (q.includes("vanjaram") || q.includes("వంజరం")) return "vanjaram";
  return fallback;
}

function extractOfferAmount(query: string): number | undefined {
  const match = /\b([1-9]\d{2,3})\b/.exec(query);
  if (!match) return undefined;
  const val = Number(match[1]);
  if (val >= 50 && val <= 5000 && val !== 2026) {
    return val;
  }
  return undefined;
}

function detectCraftTypeFromQuery(
  query: string,
): "traditional" | "motorized" | "mechanized" | null {
  const q = query.toLowerCase();
  if (
    q.includes("traditional") ||
    q.includes("catamaran") ||
    q.includes("సాంప్రదాయ") ||
    q.includes("కట్టమరన్")
  ) {
    return "traditional";
  }
  if (
    q.includes("mechanized") ||
    q.includes("trawler") ||
    q.includes("మెకనైజ్డ్")
  ) {
    return "mechanized";
  }
  if (
    q.includes("motorized") ||
    q.includes("motor") ||
    q.includes("మోటరైజ్డ్") ||
    q.includes("మోటార్")
  ) {
    return "motorized";
  }
  return null;
}

function isTicketRaiseIntent(query: string): boolean {
  const q = query.toLowerCase();
  const phrases = [
    "raise ticket",
    "create ticket",
    "draft ticket",
    "new ticket",
    "make ticket",
    "apply relief",
    "ticket cheyandi",
    "ticket veyandi",
    "టికెట్ సృష్టించ",
    "టికెట్ వేయండి",
    "డ్రాఫ్ట్ టికెట్",
    "టికెట్ కావాలి",
  ];
  return phrases.some((p) => q.includes(p)) || (q.includes("ticket") && !q.includes("track"));
}

function isConfirmationReply(query: string): boolean {
  const q = query.toLowerCase();
  return [
    "yes",
    "ok",
    "confirm",
    "proceed",
    "have rc",
    "all documents",
    "అవును",
    "ఉన్నాయి",
    "సరే",
    "avunu",
    "unnayi",
  ].some((w) => q.includes(w));
}

export async function routeAskQuery(req: AskRequest): Promise<AskResponse> {
  const harbourId = detectHarbourFromQuery(req.query, req.harbourId);
  const lang = req.language;
  const langLabel =
    lang === "te" ? "తెలుగు / Te" : lang === "teng" ? "Tenglish" : "English";

  // 1. SOS Emergency Command (highest priority)
  if (isSosIntent(req.query)) {
    const sosData = getSosGuidance();
    const replyText = `${sosData.urgentBanner[lang]} ${sosData.steps[lang].slice(0, 3).join(" ")} ${sosData.phoneSosNote[lang]}`;
    return {
      query: req.query,
      language: lang,
      harbourId,
      specialist: "sos",
      replyText,
      voiceText: replyText,
      dataLabel: sosData.dataLabel,
      sosData,
      pipeline: {
        languageLabel: langLabel,
        intentLabel: "Emergency SOS",
        specialistLabel: "SOS Guide",
        sourceLabel: "112 / 1554 Official",
      },
      followUps: [
        {
          id: "sea-check",
          label: lang === "te" ? "సముద్ర వాతావరణం" : "Check Sea Safety",
          query: lang === "te" ? "ఈరోజు సముద్రానికి వెళ్లవచ్చా?" : "Can I go to sea today?",
          specialist: "marine",
        },
      ],
      answeredAtIso: new Date().toISOString(),
    };
  }

  // 2. Conversation Memory Recall ("Mundhu adiganu kadha...")
  if (isMemoryRecallIntent(req.query) && req.history && req.history.length > 0) {
    const users = req.history.filter((m) => m.role === "user");
    const agents = req.history.filter((m) => m.role === "agent");
    const prevUser = users[users.length - 1];
    const prevAgent = agents[agents.length - 1];
    if (prevUser && prevAgent) {
      const recallDraft =
        lang === "te"
          ? `అవును అన్నా, ముందు మీరు "${prevUser.text}" అని అడిగారు. దాని సమాధానం: ${prevAgent.text}`
          : lang === "teng"
            ? `Avunu anna, mundhu meeru "${prevUser.text}" ani adigaru. Daaniki samadhanam: ${prevAgent.text}`
            : `Yes, earlier you asked: "${prevUser.text}". The answer was: ${prevAgent.text}`;
      const replyText = await polishAnswerWithGemini({
        factualDraft: recallDraft,
        userQuery: req.query,
        language: lang,
        previousContext: `${prevUser.text} -> ${prevAgent.text}`,
      });
      return {
        query: req.query,
        language: lang,
        harbourId: prevAgent.harbourId ?? harbourId,
        specialist: prevAgent.specialist ?? "marine",
        replyText,
        voiceText: replyText,
        dataLabel: "CONVERSATION MEMORY",
        pipeline: {
          languageLabel: langLabel,
          intentLabel: "Memory Recall",
          specialistLabel: "Context Sync",
          sourceLabel: "Session History",
        },
        followUps: [
          {
            id: "sea-check",
            label: lang === "te" ? "సముద్ర వాతావరణం" : "Check Sea Safety",
            query: lang === "te" ? "ఈరోజు సముద్రానికి వెళ్లవచ్చా?" : "Can I go to sea today?",
            specialist: "marine",
          },
        ],
        answeredAtIso: new Date().toISOString(),
      };
    }
  }

  const ticketIdMatch = /\b(JS-AP-2026-[A-Z0-9]{4,8})\b/i.exec(req.query);
  if (ticketIdMatch) {
    const requestedId = ticketIdMatch[1]!.toUpperCase();
    const foundTicket = getTicketById(requestedId);
    const governanceData = getGovernanceAdvisory();
    const replyText = foundTicket
      ? lang === "te"
        ? `టికెట్ ${foundTicket.id} ప్రస్తుత స్థితి: ${foundTicket.stage.replace("_", " ")} (${HARBOURS[foundTicket.harbourId].nameTe}).`
        : lang === "teng"
          ? `Ticket ${foundTicket.id} current status: ${foundTicket.stage.replace("_", " ")} (${HARBOURS[foundTicket.harbourId].nameEn}).`
          : `Ticket ${foundTicket.id} is currently at stage: ${foundTicket.stage.replace("_", " ")} (${HARBOURS[foundTicket.harbourId].nameEn}).`
      : lang === "te"
        ? `టికెట్ ${requestedId} కనుగొనబడలేదు. దయచేసి సరైన టికెట్ ID చెప్పండి.`
        : lang === "teng"
          ? `Ticket ${requestedId} kanipinchaledu. Dayachesi correct Ticket ID cheppandi.`
          : `Ticket ${requestedId} was not found. Please check your Ticket ID.`;

    return {
      query: req.query,
      language: lang,
      harbourId,
      specialist: "governance",
      replyText,
      voiceText: replyText,
      dataLabel: "Mandal Ticket Queue",
      trackedTicket: foundTicket,
      pipeline: {
        languageLabel: langLabel,
        intentLabel: "Track Ticket",
        specialistLabel: "Governance Desk",
        sourceLabel: "Mandal Queue",
      },
      followUps: [
        {
          id: "raise-ticket-voice",
          label: lang === "te" ? "కొత్త టికెట్ వేయండి" : "Raise New Ticket",
          query:
            lang === "te"
              ? "వాయిస్‌తో డ్రాఫ్ట్ టికెట్ వేయండి"
              : "Raise draft relief ticket by voice",
          specialist: "governance",
        },
      ],
      governanceData,
      answeredAtIso: new Date().toISOString(),
    };
  }

  const craftFromQuery = detectCraftTypeFromQuery(req.query);
  const wantsTicket =
    isTicketRaiseIntent(req.query) ||
    (req.pendingIntent === "create_ticket" &&
      (craftFromQuery !== null || isConfirmationReply(req.query)));

  if (wantsTicket) {
    const governanceData = getGovernanceAdvisory();
    if (!craftFromQuery && req.pendingIntent !== "create_ticket") {
      const clarifyText =
        lang === "te"
          ? "వాయిస్ ద్వారా డ్రాఫ్ట్ సాయం టికెట్ సృష్టించడానికి, మీ పడవ రకం చెప్పండి — సాంప్రదాయ పడవ (Traditional), మోటరైజ్డ్ (Motorized), లేదా మెకనైజ్డ్ (Mechanized)? అలాగే బోట్ RC మరియు మత్స్యశాఖ గుర్తింపు కార్డు ఉన్నాయో చెప్పండి."
          : lang === "teng"
            ? "Voice dwara draft relief ticket create cheyadaniki, mee boat type cheppandi — Traditional, Motorized, leda Mechanized? Mariyu Boat RC, Fisher ID card unnaya?"
            : "To raise your draft relief ticket by voice, please tell me your craft type — Traditional, Motorized, or Mechanized — and confirm if you have your Boat RC and Fisher ID card.";

      return {
        query: req.query,
        language: lang,
        harbourId,
        specialist: "governance",
        replyText: clarifyText,
        voiceText: clarifyText,
        dataLabel: governanceData.dataLabel,
        clarificationNeeded: true,
        nextPendingIntent: "create_ticket",
        pipeline: {
          languageLabel: langLabel,
          intentLabel: "Voice Clarification",
          specialistLabel: "Governance Desk",
          sourceLabel: "fisheries.ap.gov.in",
        },
        followUps: [
          {
            id: "voice-motorized",
            label: lang === "te" ? "మోటరైజ్డ్ పడవ, RC ఉంది" : "Motorized boat, have RC",
            query:
              lang === "te"
                ? "మోటరైజ్డ్ పడవ, బోట్ RC మరియు కార్డు ఉన్నాయి"
                : "Motorized boat, I have Boat RC and Fisher ID card",
            specialist: "governance",
          },
          {
            id: "voice-traditional",
            label: lang === "te" ? "సాంప్రదాయ పడవ, RC ఉంది" : "Traditional boat, have RC",
            query:
              lang === "te"
                ? "సాంప్రదాయ పడవ, బోట్ RC మరియు కార్డు ఉన్నాయి"
                : "Traditional boat, I have Boat RC and Fisher ID card",
            specialist: "governance",
          },
        ],
        governanceData,
        answeredAtIso: new Date().toISOString(),
      };
    }

    const craftType = craftFromQuery ?? "motorized";
    const createdTicket: ReliefTicket = createReliefTicket({
      harbourId,
      craftType,
      checklist: {
        hasRegisteredCraft: true,
        hasFisherIdCard: true,
        noConcurrentPension: true,
      },
    });

    const harbourName = lang === "te" ? HARBOURS[harbourId].nameTe : HARBOURS[harbourId].nameEn;
    const confirmText =
      lang === "te"
        ? `మీ డ్రాఫ్ట్ సాయం టికెట్ ${createdTicket.id} (${harbourName}, ${craftType} పడవ) సృష్టించబడింది! భౌతిక తనిఖీ కోసం మీ బోట్ RC, MFRA లైసెన్స్, మత్స్యశాఖ కార్డు FDO వద్ద చూపించండి. తుది నిర్ణయం అధికారిదే.`
        : lang === "teng"
          ? `Mee draft relief ticket ${createdTicket.id} (${harbourName}, ${craftType} boat) create ayyindi! Physical inspection kosam Boat RC, MFRA license, Fisher ID card FDO daggara chupinchandi. Final decision officer de.`
          : `Your draft relief ticket ${createdTicket.id} for ${harbourName} (${craftType} craft) is created! Bring your Boat RC, MFRA license, and Fisher ID card for FDO verification. Official eligibility is decided by the officer.`;

    return {
      query: req.query,
      language: lang,
      harbourId,
      specialist: "governance",
      replyText: confirmText,
      voiceText: confirmText,
      dataLabel: governanceData.dataLabel,
      createdTicket,
      pipeline: {
        languageLabel: langLabel,
        intentLabel: "Ticket Created",
        specialistLabel: "Governance Desk",
        sourceLabel: "Mandal Queue",
      },
      followUps: [
        {
          id: "sea-check",
          label: lang === "te" ? "సముద్ర వాతావరణం" : "Check Sea Safety",
          query: lang === "te" ? "ఈరోజు సముద్రానికి వెళ్లవచ్చా?" : "Can I go to sea today?",
          specialist: "marine",
        },
        {
          id: "market-check",
          label: lang === "te" ? "చేపల ధరలు" : "Check Fish Price",
          query: lang === "te" ? "ఈరోజు వంజరం ధర ఎంత?" : "What is Vanjaram price?",
          specialist: "market",
        },
      ],
      governanceData,
      answeredAtIso: new Date().toISOString(),
    };
  }

  const specialist =
    req.pendingIntent === "market_offer" && extractOfferAmount(req.query) !== undefined
      ? "market"
      : detectSpecialist(req.query);

  if (specialist === "market") {
    const fishId = detectFishFromQuery(req.query, req.fishId ?? "vanjaram");
    const offer = req.buyerOfferInr ?? extractOfferAmount(req.query);
    const marketData = getMarketIntelligence(harbourId, fishId, offer);
    const replyText = marketData.evaluation
      ? marketData.evaluation.message[lang]
      : lang === "te"
        ? `SIMULATED DEMO DATA: ${marketData.selectedFish.nameTe} నమూనా ధర ₹${marketData.selectedFish.modalPriceInr}/కిలో (శ్రేణి ₹${marketData.selectedFish.minPriceInr}-₹${marketData.selectedFish.maxPriceInr}). వ్యాపారి చెప్పిన ధరను మైక్‌లో చెబితే పోల్చి చెబుతాను.`
        : lang === "teng"
          ? `SIMULATED DEMO DATA: ${marketData.selectedFish.nameTeng} sample rate ₹${marketData.selectedFish.modalPriceInr}/kg (range ₹${marketData.selectedFish.minPriceInr}-₹${marketData.selectedFish.maxPriceInr}). Buyer cheppina rate mic lo chepthe compare chestanu.`
          : `SIMULATED DEMO DATA: ${marketData.selectedFish.nameEn} demo benchmark is ₹${marketData.selectedFish.modalPriceInr}/kg (range ₹${marketData.selectedFish.minPriceInr}-₹${marketData.selectedFish.maxPriceInr}). Tell me the buyer's offer by voice to compare.`;

    return {
      query: req.query,
      language: lang,
      harbourId,
      specialist: "market",
      replyText,
      voiceText: replyText.replace("SIMULATED DEMO DATA:", "Demo rates only."),
      dataLabel: marketData.dataLabel,
      clarificationNeeded: !marketData.evaluation,
      nextPendingIntent: !marketData.evaluation ? "market_offer" : undefined,
      pipeline: {
        languageLabel: langLabel,
        intentLabel: "Market Price",
        specialistLabel: "Market Desk",
        sourceLabel: "Demo Benchmark",
      },
      followUps: [
        {
          id: "offer-620",
          label: lang === "te" ? "వ్యాపారి 620 అడిగాడు" : "Buyer offered 620",
          query: lang === "te" ? "వ్యాపారి 620 అడుగుతున్నాడు" : "Buyer offered 620",
          specialist: "market",
        },
        {
          id: "raise-ticket-voice",
          label: lang === "te" ? "వాయిస్‌తో టికెట్ వేయండి" : "Raise Relief Ticket",
          query:
            lang === "te"
              ? "వాయిస్‌తో డ్రాఫ్ట్ టికెట్ వేయండి"
              : "Raise draft relief ticket by voice",
          specialist: "governance",
        },
      ],
      marketData,
      answeredAtIso: new Date().toISOString(),
    };
  }

  if (specialist === "governance") {
    const governanceData = getGovernanceAdvisory();
    const replyText =
      lang === "te"
        ? `${governanceData.summary.te} మీ పడవ రకం చెప్పి డ్రాఫ్ట్ టికెట్ ఇప్పుడే వాయిస్‌తో వేయించుకోవచ్చు.`
        : lang === "teng"
          ? `${governanceData.summary.teng} Mee boat type cheppi draft ticket ippude voice tho create cheyinchukovachu.`
          : `${governanceData.summary.en} Say "raise ticket" with your craft type to create a draft ticket by voice.`;

    return {
      query: req.query,
      language: lang,
      harbourId,
      specialist: "governance",
      replyText,
      voiceText: replyText,
      dataLabel: governanceData.dataLabel,
      clarificationNeeded: true,
      nextPendingIntent: "create_ticket",
      pipeline: {
        languageLabel: langLabel,
        intentLabel: "Welfare Scheme",
        specialistLabel: "Governance Desk",
        sourceLabel: "fisheries.ap.gov.in",
      },
      followUps: [
        {
          id: "raise-ticket-voice",
          label: lang === "te" ? "వాయిస్‌తో టికెట్ వేయండి" : "Raise Ticket by Voice",
          query:
            lang === "te"
              ? "మోటరైజ్డ్ పడవకు డ్రాఫ్ట్ టికెట్ వేయండి"
              : "Create draft ticket for motorized boat",
          specialist: "governance",
        },
        {
          id: "sea-check",
          label: lang === "te" ? "సముద్ర వాతావరణం" : "Check Sea Safety",
          query: lang === "te" ? "ఈరోజు సముద్రానికి వెళ్లవచ్చా?" : "Can I go to sea today?",
          specialist: "marine",
        },
      ],
      governanceData,
      answeredAtIso: new Date().toISOString(),
    };
  }

  const marineData = await getMarineForecast(
    harbourId,
    req.departureTime,
    req.returnTime,
  );
  const replyText = await polishAnswerWithGemini({
    factualDraft: marineData.summary[lang],
    userQuery: req.query,
    language: lang,
  });

  return {
    query: req.query,
    language: lang,
    harbourId,
    specialist: "marine",
    replyText,
    voiceText: replyText,
    dataLabel: marineData.dataLabel,
    pipeline: {
      languageLabel: langLabel,
      intentLabel: "Marine Safety",
      specialistLabel: "Marine Desk",
      sourceLabel: marineData.isLive ? "Open-Meteo Live" : "Demo + IMD/INCOIS",
    },
    followUps: [
      {
        id: "market-check",
        label: lang === "te" ? "చేపల ధరలు" : "Check Price",
        query: lang === "te" ? "ఈరోజు వంజరం ధర ఎంత?" : "What is today's Vanjaram price?",
        specialist: "market",
      },
      {
        id: "raise-ticket-voice",
        label: lang === "te" ? "వాయిస్‌తో టికెట్ వేయండి" : "Raise Relief Ticket",
        query:
          lang === "te"
            ? "వాయిస్‌తో డ్రాఫ్ట్ టికెట్ వేయండి"
            : "Raise draft relief ticket by voice",
        specialist: "governance",
      },
    ],
    marineData,
    answeredAtIso: new Date().toISOString(),
  };
}
