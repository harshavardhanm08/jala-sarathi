export type LanguageCode = "te" | "teng" | "en";

export type HarbourId =
  | "visakhapatnam"
  | "kakinada"
  | "machilipatnam"
  | "krishnapatnam"
  | "kalingapatnam";

export type SpecialistId = "marine" | "market" | "governance" | "sos";

export type AdvisoryLevel = "GREEN" | "YELLOW" | "RED";

export type TicketStage =
  | "DRAFTED"
  | "FIELD_VISIT"
  | "FDO_REVIEW"
  | "DBT_CREDIT";

export type NavSectionId =
  | "voice"
  | "weather"
  | "market"
  | "scheme"
  | "ticket"
  | "sos"
  | "officer"
  | "history";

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
  dataLabel: "LIVE FORECAST" | "SIMULATED DEMO DATA";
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
  dataLabel: "SIMULATED DEMO DATA";
  source: string;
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
  dataLabel: "OFFICIAL SCHEME GUIDANCE";
  updatedAtIso: string;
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

export interface SosGuidanceResponse {
  title: Record<LanguageCode, string>;
  urgentBanner: Record<LanguageCode, string>;
  steps: Record<LanguageCode, string[]>;
  phoneSosNote: Record<LanguageCode, string>;
  disclaimer: Record<LanguageCode, string>;
  helplines: Array<{ label: string; number: string }>;
  dataLabel: "STATIC OFFLINE GUIDANCE";
  updatedAtIso: string;
}

export interface ConversationTurn {
  id: string;
  role: "user" | "agent";
  text: string;
  specialist?: SpecialistId;
  harbourId?: HarbourId;
  dataLabel?: string;
  ticketId?: string;
  timestampIso: string;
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
  history?: Array<{
    role: "user" | "agent";
    text: string;
    specialist?: SpecialistId;
    harbourId?: HarbourId;
  }>;
}

export interface AskResponse {
  query: string;
  language: LanguageCode;
  harbourId: HarbourId;
  specialist: SpecialistId;
  replyText: string;
  voiceText: string;
  dataLabel: string;
  clarificationNeeded?: boolean;
  nextPendingIntent?: PendingVoiceIntent;
  createdTicket?: ReliefTicket;
  trackedTicket?: ReliefTicket;
  sosData?: SosGuidanceResponse;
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
  officerEmail?: string;
  overrides: Partial<Record<HarbourId, AdvisoryLevel>>;
  tickets: ReliefTicket[];
}
