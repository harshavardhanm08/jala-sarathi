export type Language = 'Telugu' | 'Tenglish' | 'English';
export type Intent = 'marine' | 'market' | 'governance';
export type DataLabel =
  | 'LIVE FORECAST'
  | 'OFFICIAL DOCUMENT'
  | 'SIMULATED DEMO DATA'
  | 'USER SUBMITTED';
export type MarineLevel = 'GREEN' | 'YELLOW' | 'RED';

export interface Harbour {
  id: string;
  name: string;
  district: string;
  lat: number;
  lon: number;
}

export interface FishPrice {
  id: string;
  name: string;
  price: number;
  unit: string;
  centre: string;
}

export interface PriceComparison {
  diff: number;
  pct: number;
  text: string;
}

export interface MarineWindow {
  time: string;
  wind: number;
  gust: number;
  rain: number;
  wave: number;
}

export interface MarineAssessment {
  level: MarineLevel;
  label: string;
  advice: string;
}

export interface MarineResponse extends MarineAssessment {
  harbour: Harbour;
  departure: MarineWindow;
  return: MarineWindow;
  label: DataLabel;
  source: string;
  retrievedAt: string;
  official: string;
  incois: string;
  disclaimer: string;
}

export interface MarketResponse {
  item: FishPrice;
  prices: FishPrice[];
  comparison: PriceComparison | null;
  label: DataLabel;
  source: string;
  date: string;
  disclaimer: string;
}

export type SchemeRole = 'crew' | 'owner' | 'other';
export type YesNo = 'yes' | 'no';

export interface SchemeInput {
  role: SchemeRole;
  verifiedList: YesNo;
  rationCard: YesNo;
  bankActive: YesNo;
}

export interface SchemeResult {
  met: string[];
  missing: string[];
  outcome: string;
  checklist: string[];
}

export interface Ticket {
  id: string;
  type: string;
  harbour: string;
  outcome: string;
  status: string;
  createdAt: string;
}

export interface GovernanceResponse extends SchemeResult {
  scheme: string;
  amount: string;
  ban: string;
  ticket: Ticket | null;
  label: DataLabel;
  source: string;
  retrievedAt: string;
  disclaimer: string;
}

export interface ActivityEntry {
  intent: Intent;
  specialist: string;
  lang: Language;
  label: DataLabel;
  latency: number;
  at: string;
}
