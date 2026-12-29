import type {
  FishPrice,
  Harbour,
  Intent,
  Language,
  MarineAssessment,
  PriceComparison,
  SchemeInput,
  SchemeResult,
} from './types';

export const HARBOURS: Harbour[] = [
  { id: 'visakhapatnam', name: 'Visakhapatnam Harbour', district: 'Visakhapatnam', lat: 17.6868, lon: 83.2185 },
  { id: 'kakinada', name: 'Kakinada Harbour', district: 'Kakinada', lat: 16.9891, lon: 82.2475 },
  { id: 'machilipatnam', name: 'Machilipatnam', district: 'Krishna', lat: 16.1875, lon: 81.1389 },
  { id: 'nellore', name: 'Krishnapatnam / Nellore coast', district: 'SPSR Nellore', lat: 14.251, lon: 80.123 },
  { id: 'srikakulam', name: 'Kalingapatnam, Srikakulam', district: 'Srikakulam', lat: 18.336, lon: 84.125 },
];

export const PRICES: FishPrice[] = [
  { id: 'vanjaram', name: 'Vanjaram (Seer fish)', price: 520, unit: 'Rs/kg', centre: 'Visakhapatnam landing centre' },
  { id: 'pomfret', name: 'Pomfret', price: 650, unit: 'Rs/kg', centre: 'Visakhapatnam landing centre' },
  { id: 'prawns', name: 'Prawns', price: 480, unit: 'Rs/kg', centre: 'Visakhapatnam landing centre' },
  { id: 'sardine', name: 'Sardine', price: 120, unit: 'Rs/kg', centre: 'Visakhapatnam landing centre' },
  { id: 'mackerel', name: 'Mackerel', price: 220, unit: 'Rs/kg', centre: 'Visakhapatnam landing centre' },
];

const MARKET_TERMS = [
  'vanjaram', 'pomfret', 'prawn', 'prawns', 'sardine', 'mackerel',
  'rate', 'price', 'offer', 'dhara', 'chepa', 'fish', 'market', 'kg', 'kilo',
  'చేప', 'ధర', 'వంజరం', 'రొయ్య', 'మార్కెట్', 'కిలో',
];

const GOVERNANCE_TERMS = [
  'ban', 'dabbulu', 'eligible', 'eligibility', 'scheme', 'sevalo', 'matsyakarula',
  'sahayam', 'support', 'pension', 'documents', 'document', 'checklist', 'application',
  'ticket', 'ration', 'passbook', 'పథకం', 'డబ్బులు', 'దరఖాస్తు', 'అర్హత', 'నిషేధం', 'సహాయం',
];

const MARINE_TERMS = [
  'sea', 'samudram', 'vellacha', 'vellali', 'harbour', 'wind', 'wave', 'waves',
  'cyclone', 'weather', 'storm', 'rain', 'advisory', 'boat', 'launch', 'forecast',
  'సముద్రం', 'సముద్రంలోకి', 'వెళ్లవచ్చా', 'గాలి', 'అలలు', 'తుఫాను', 'వాతావరణం',
];

function countMatches(text: string, terms: string[]): number {
  let score = 0;
  for (const term of terms) {
    if (/[\u0C00-\u0C7F]/.test(term)) {
      if (text.includes(term)) score += 2;
    } else if (new RegExp(`\\b${term}\\b`, 'i').test(text)) {
      score += 1;
    }
  }
  return score;
}

export function routeIntent(text = ''): Intent {
  const t = text.toLowerCase();
  const marketScore = countMatches(t, MARKET_TERMS);
  const govScore = countMatches(t, GOVERNANCE_TERMS);
  const marineScore = countMatches(t, MARINE_TERMS);

  if (govScore > marketScore && govScore > marineScore) return 'governance';
  if (marketScore > govScore && marketScore > marineScore) return 'market';
  if (govScore > 0 && govScore === marketScore) return 'governance';
  if (marketScore > 0 && marineScore === 0) return 'market';
  if (govScore > 0 && marineScore === 0) return 'governance';
  return 'marine';
}

export function detectLanguage(text = ''): Language {
  if (/[\u0C00-\u0C7F]/.test(text)) return 'Telugu';
  const t = text.toLowerCase();
  if (
    /\b(anna|repu|samudram|vellacha|vellali|vastaya|entha|dhara|chepa|dabbulu|naaku|nenu|meeru|kavali|cheppandi|ippudu|ekkada|enduku|avuna|kadha|lopu|nundi|naa|undi|unnayi|cheyandi|ee roju|ban time lo)\b/.test(
      t
    )
  ) {
    return 'Tenglish';
  }
  return 'English';
}

export function marineLevel({
  wind = 0,
  gust = 0,
  wave = 0,
  rain = 0,
}: {
  wind?: number;
  gust?: number;
  wave?: number;
  rain?: number;
} = {}): MarineAssessment {
  if (wind >= 55 || gust >= 75 || wave >= 3.5) {
    return {
      level: 'RED',
      label: 'Severe conditions in retrieved data',
      advice: 'Do not venture out until official IMD/INCOIS advisory clears.',
    };
  }
  if (wind >= 32 || gust >= 45 || wave >= 1.8 || rain >= 10) {
    return {
      level: 'YELLOW',
      label: 'Caution',
      advice: 'Conditions need care. Check the latest official warning before departure and return.',
    };
  }
  return {
    level: 'GREEN',
    label: 'No relevant warning found in retrieved data',
    advice: 'Green is not a safety guarantee. Recheck official IMD/INCOIS warnings before launch.',
  };
}

export function compareOffer(reference: number, offer: number): PriceComparison | null {
  if (!reference || !Number.isFinite(offer) || offer <= 0) return null;
  const diff = Math.round(offer - reference);
  const pct = Math.round((diff / reference) * 100);
  if (diff === 0) {
    return { diff, pct, text: 'Offer equals the demo reference price.' };
  }
  if (diff > 0) {
    return {
      diff,
      pct,
      text: `Offer is Rs ${diff}/kg above the demo reference (${pct}%). Actual price depends on size, freshness and demand.`,
    };
  }
  return {
    diff,
    pct,
    text: `Offer is Rs ${Math.abs(diff)}/kg below the demo reference (${Math.abs(pct)}%). Actual price depends on size, freshness and demand.`,
  };
}

export function sanitizeSchemeInput(raw: Record<string, unknown> = {}): SchemeInput {
  const role = raw.role === 'crew' || raw.role === 'owner' ? raw.role : 'other';
  const verifiedList = raw.verifiedList === 'yes' ? 'yes' : 'no';
  const rationCard = raw.rationCard === 'yes' ? 'yes' : 'no';
  const bankActive = raw.bankActive === 'yes' ? 'yes' : 'no';
  return { role, verifiedList, rationCard, bankActive };
}

export function schemeCheck(raw: Record<string, unknown> = {}): SchemeResult {
  const a = sanitizeSchemeInput(raw);
  const checks: [string, boolean][] = [
    ['Fisher family / boat crew or owner as notified', a.role === 'crew' || a.role === 'owner'],
    ['Name expected in Fisheries Department verified list', a.verifiedList === 'yes'],
    ['Ration card available', a.rationCard === 'yes'],
    ['Aadhaar-linked bank account active', a.bankActive === 'yes'],
  ];
  const met = checks.filter(([, ok]) => ok).map(([name]) => name);
  const missing = checks.filter(([, ok]) => !ok).map(([name]) => name);
  return {
    met,
    missing,
    outcome:
      missing.length === 0
        ? 'appears to match published conditions'
        : 'more information / confirmation required',
    checklist: [
      'Aadhaar card (show at office; do not enter number in app)',
      'Ration card',
      'Aadhaar-linked bank passbook',
      'Boat registration / licence where applicable',
      'Landing centre / village or ward secretariat verification',
    ],
  };
}

export const SAMPLE_MARINE = {
  wind: 24,
  gust: 36,
  wave: 1.4,
  rain: 0,
  source: 'Offline sample fallback (live data unavailable)',
  label: 'SIMULATED DEMO DATA' as const,
};
