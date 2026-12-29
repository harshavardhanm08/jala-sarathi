import type { AdvisoryLevel, HarbourId, HarbourMeta } from "@/types/jala-sarathi";

export const HARBOURS: Record<HarbourId, HarbourMeta> = {
  visakhapatnam: {
    id: "visakhapatnam",
    nameEn: "Visakhapatnam",
    nameTe: "విశాఖపట్నం",
    shortName: "Vizag",
    lat: 17.6868,
    lon: 83.2185,
    coordsLabel: "17.69° N, 83.22° E • Outer Harbour Jetty",
    channel: "AP Coastal Channel 16",
  },
  kakinada: {
    id: "kakinada",
    nameEn: "Kakinada",
    nameTe: "కాకినాడ",
    shortName: "Kakinada",
    lat: 16.9891,
    lon: 82.2475,
    coordsLabel: "16.99° N, 82.25° E • Hope Island Sheltered Bay",
    channel: "AP Coastal Channel 16",
  },
  machilipatnam: {
    id: "machilipatnam",
    nameEn: "Machilipatnam",
    nameTe: "మచిలీపట్నం",
    shortName: "Machili",
    lat: 16.1875,
    lon: 81.1389,
    coordsLabel: "16.19° N, 81.14° E • Krishna Delta Estuary",
    channel: "AP Coastal Channel 16",
  },
  krishnapatnam: {
    id: "krishnapatnam",
    nameEn: "Krishnapatnam",
    nameTe: "కృష్ణపట్నం",
    shortName: "Krishna",
    lat: 14.2536,
    lon: 80.1194,
    coordsLabel: "14.25° N, 80.12° E • Kandaleru Mouth Port",
    channel: "AP Coastal Channel 16",
  },
  kalingapatnam: {
    id: "kalingapatnam",
    nameEn: "Kalingapatnam",
    nameTe: "కళింగపట్నం",
    shortName: "Kalinga",
    lat: 18.3422,
    lon: 84.1242,
    coordsLabel: "18.34° N, 84.12° E • Vamsadhara Coastline",
    channel: "AP Coastal Channel 16",
  },
};

export const HARBOUR_ORDER: HarbourId[] = [
  "visakhapatnam",
  "kakinada",
  "machilipatnam",
  "krishnapatnam",
  "kalingapatnam",
];

export interface DemoMarineTelemetry {
  advisory: AdvisoryLevel;
  windSpeedKts: number;
  windGustKts: number;
  windDirection: string;
  waveHeightM: number;
  wavePeriodSec: number;
  rainProbabilityPct: number;
  visibilityKm: number;
  tideEstimateM: string;
  tideTrend: string;
}

export const DEMO_MARINE_FALLBACK: Record<HarbourId, DemoMarineTelemetry> = {
  visakhapatnam: {
    advisory: "GREEN",
    windSpeedKts: 11,
    windGustKts: 14,
    windDirection: "NE",
    waveHeightM: 1.1,
    wavePeriodSec: 7,
    rainProbabilityPct: 10,
    visibilityKm: 8,
    tideEstimateM: "+0.78 m",
    tideTrend: "Rising tide",
  },
  kakinada: {
    advisory: "GREEN",
    windSpeedKts: 9,
    windGustKts: 12,
    windDirection: "ENE",
    waveHeightM: 0.8,
    wavePeriodSec: 6,
    rainProbabilityPct: 15,
    visibilityKm: 9,
    tideEstimateM: "+0.62 m",
    tideTrend: "Calm bay",
  },
  machilipatnam: {
    advisory: "YELLOW",
    windSpeedKts: 17,
    windGustKts: 22,
    windDirection: "E",
    waveHeightM: 1.8,
    wavePeriodSec: 9,
    rainProbabilityPct: 45,
    visibilityKm: 5,
    tideEstimateM: "+1.10 m",
    tideTrend: "Moderate swell",
  },
  krishnapatnam: {
    advisory: "GREEN",
    windSpeedKts: 12,
    windGustKts: 15,
    windDirection: "NE",
    waveHeightM: 1.2,
    wavePeriodSec: 8,
    rainProbabilityPct: 20,
    visibilityKm: 7,
    tideEstimateM: "+0.85 m",
    tideTrend: "Estuary flow",
  },
  kalingapatnam: {
    advisory: "RED",
    windSpeedKts: 24,
    windGustKts: 31,
    windDirection: "NNE",
    waveHeightM: 2.7,
    wavePeriodSec: 11,
    rainProbabilityPct: 75,
    visibilityKm: 3,
    tideEstimateM: "+1.45 m",
    tideTrend: "Rough surf",
  },
};

export function isValidHarbourId(value: string): value is HarbourId {
  return value in HARBOURS;
}
