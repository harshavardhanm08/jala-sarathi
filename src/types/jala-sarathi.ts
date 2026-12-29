export type LanguageCode = "te" | "teng" | "en";

export type HarbourId =
  | "visakhapatnam"
  | "kakinada"
  | "machilipatnam"
  | "krishnapatnam"
  | "kalingapatnam";

export type SpecialistId = "marine" | "market" | "governance";

export type AdvisoryLevel = "GREEN" | "YELLOW" | "RED";

export type TicketStage =
  | "DRAFTED"
  | "FIELD_VISIT"
  | "FDO_REVIEW"
  | "DBT_CREDIT";

export interface HarbourMeta {
  id: HarbourId;
  nameEn: string;
  nameTe: string;
  shortName: string;
  lat: number;
  lon: number;
  coordsLabel: string;
  channel: string;
}

export interface MarineForecastResponse {
  harbourId: HarbourId;
  harbourNameEn: string;
  harbourNameTe: string;
  advisory: AdvisoryLevel;
  advisoryOverride: boolean;
  windSpeedKts: number;
  windGustKts: number;
  windDirection: string;
  waveHeightM: number;
  wavePeriodSec: number;
  rainProbabilityPct: number;
  visibilityKm: number;
  tideEstimateM: string;
  tideTrend: string;
  departureTime: string;
  returnTime: string;
  durationMinutes: number;
  timeValidation: {
    valid: boolean;
    warning: boolean;
    message: Record<LanguageCode, string>;
  };
  summary: Record<LanguageCode, string>;
  disclaimer: Record<LanguageCode, string>;
  source: string;
  isLive: boolean;
  isDemoFallback: boolean;
  fetchedAtIso: string;
  officialLinks: {
    imd: string;
    incois: string;
  };
}

export interface FishPriceItem {
  id: string;
  nameEn: string;
  nameTe: string;
  nameTeng: string;
  modalPriceInr: number;
  minPriceInr: number;
  maxPriceInr: number;
  unit: "kg";
  trend: "up" | "steady" | "down";
}

export interface BuyerOfferEvaluation {
  fishId: string;
  fishNameEn: string;
  offeredPriceInr: number;
  modalPriceInr: number;
  diffInr: number;
  diffPct: number;
  verdict: "FAIR" | "SLIGHTLY_LOW" | "LOW" | "ABOVE_MODAL";
  message: Record<LanguageCode, string>;
}

export interface MarketResponse {
  harbourId: HarbourId;
  items: FishPriceItem[];
  selectedFish: FishPriceItem;
  evaluation?: BuyerOfferEvaluation;
  isDemoData: true;
  disclaimer: Record<LanguageCode, string>;
  updatedAtIso: string;
}

export interface GovernanceChecklistInput {
  hasRegisteredCraft: boolean;
  hasFisherIdCard: boolean;
  noConcurrentPension: boolean;
}

export interface GovernanceResponse {
  schemeName: string;
  reliefAmountInr: number;
  banPeriod: string;
  preliminaryEligible: boolean;
  checklistPassedCount: number;
  checklistTotalCount: number;
  documents: Record<LanguageCode, string[]>;
  summary: Record<LanguageCode, string>;
  disclaimer: Record<LanguageCode, string>;
  sourceUrl: string;
}

export interface ReliefTicket {
  id: string;
  harbourId: HarbourId;
  craftType: "traditional" | "motorized" | "mechanized";
  stage: TicketStage;
  preliminaryMatch: boolean;
  checklistSummary: GovernanceChecklistInput;
  createdAtIso: string;
  updatedAtIso: string;
  officerNote?: string;
}

export interface PipelineTrace {
  languageLabel: string;
  intentLabel: string;
  specialistLabel: string;
  sourceLabel: string;
}

export type PendingVoiceIntent = "create_ticket" | "marine_time" | "market_offer";

export interface AskRequest {
  query: string;
  language: LanguageCode;
  harbourId: HarbourId;
  departureTime?: string;
  returnTime?: string;
  fishId?: string;
  buyerOfferInr?: number;
  pendingIntent?: PendingVoiceIntent;
}

export interface AskResponse {
  query: string;
  language: LanguageCode;
  harbourId: HarbourId;
  specialist: SpecialistId;
  replyText: string;
  voiceText: string;
  clarificationNeeded?: boolean;
  nextPendingIntent?: PendingVoiceIntent;
  createdTicket?: ReliefTicket;
  trackedTicket?: ReliefTicket;
  pipeline: PipelineTrace;
  followUps: Array<{
    id: string;
    label: string;
    query: string;
    specialist: SpecialistId;
  }>;
  marineData?: MarineForecastResponse;
  marketData?: MarketResponse;
  governanceData?: GovernanceResponse;
  answeredAtIso: string;
}

export interface OfficerSessionResponse {
  authenticated: boolean;
  configured: boolean;
  overrides: Partial<Record<HarbourId, AdvisoryLevel>>;
  tickets: ReliefTicket[];
}
