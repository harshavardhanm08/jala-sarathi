"use client";

import { AlertTriangle, CloudRain, Compass, ShieldCheck, Volume2, VolumeX, Waves, Wind } from "lucide-react";
import { DEMO_MARINE_FALLBACK, HARBOURS } from "@/lib/harbours";
import { UI_STRINGS } from "@/lib/i18n";
import type {
  AdvisoryLevel,
  HarbourId,
  LanguageCode,
  MarineForecastResponse,
} from "@/types/jala-sarathi";

interface HarbourDawnSceneProps {
  harbourId: HarbourId;
  language: LanguageCode;
  forecast?: MarineForecastResponse;
  vhfChimeEnabled: boolean;
  onToggleVhfChime: () => void;
}

function getAdvisoryStyle(advisory: AdvisoryLevel): {
  badgeClass: string;
  label: Record<LanguageCode, string>;
} {
  if (advisory === "RED") {
    return {
      badgeClass: "bg-rose-600 text-white border-rose-700",
      label: {
        te: "రెడ్ • సముద్రానికి వెళ్లవద్దు",
        teng: "RED • VELLAKANDI",
        en: "RED • DO NOT VENTURE",
      },
    };
  }
  if (advisory === "YELLOW") {
    return {
      badgeClass: "bg-amber-100 text-amber-900 border-amber-400",
      label: {
        te: "ఎల్లో • జాగ్రత్త అవసరం",
        teng: "YELLOW • JAGRATTHA",
        en: "YELLOW • CAUTION ADVISED",
      },
    };
  }
  return {
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-300",
    label: {
      te: "గ్రీన్ • హెచ్చరిక లేదు (భద్రత హామీ కాదు)",
      teng: "GREEN • NO WARNING DETECTED",
      en: "GREEN • NO ADVERSE WARNING",
    },
  };
}

export function HarbourDawnScene({
  harbourId,
  language,
  forecast,
  vhfChimeEnabled,
  onToggleVhfChime,
}: HarbourDawnSceneProps) {
  const meta = HARBOURS[harbourId];
  const fallback = DEMO_MARINE_FALLBACK[harbourId];
  const strings = UI_STRINGS[language].marineLabels;

  const advisory = forecast?.advisory ?? fallback.advisory;
  const windKts = forecast?.windSpeedKts ?? fallback.windSpeedKts;
  const windDir = forecast?.windDirection ?? fallback.windDirection;
  const waveM = forecast?.waveHeightM ?? fallback.waveHeightM;
  const wavePeriod = forecast?.wavePeriodSec ?? fallback.wavePeriodSec;
  const tideM = forecast?.tideEstimateM ?? fallback.tideEstimateM;
  const tideTrend = forecast?.tideTrend ?? fallback.tideTrend;
  const rainPct = forecast?.rainProbabilityPct ?? fallback.rainProbabilityPct;
  const visKm = forecast?.visibilityKm ?? fallback.visibilityKm;

  const advStyle = getAdvisoryStyle(advisory);
  const dataLabel = forecast?.dataLabel ?? "COASTAL ESTIMATE";

  return (
    <div
      id="weather-section"
      className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-gradient-to-b from-[#FFF7F3] via-[#F4F8F9] to-[#D9EEF5] shadow-lg min-h-[295px] sm:min-h-[320px] flex flex-col justify-between p-4"
    >
      <div className="absolute -top-14 -right-14 w-56 h-56 rounded-full bg-gradient-to-br from-[#E85D43]/25 via-amber-200/25 to-transparent blur-2xl pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#007791]/20 via-[#007791]/5 to-transparent pointer-events-none" />

      {/* Animated Sea Waves */}
      <div className="absolute inset-x-0 bottom-0 h-20 overflow-hidden pointer-events-none">
        <svg
          className="absolute bottom-0 w-[200%] h-14 animate-wave-slow opacity-35"
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0,45 C150,90 350,10 500,50 C650,90 900,10 1200,45 L1200,120 L0,120 Z"
            fill="#007791"
          />
        </svg>
        <svg
          className="absolute bottom-0 w-[200%] h-12 animate-wave-fast opacity-45"
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0,60 C200,20 400,90 600,50 C800,10 1000,80 1200,60 L1200,120 L0,120 Z"
            fill="#0A2540"
          />
        </svg>
      </div>

      {/* Top Info */}
      <div className="relative z-20 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-white/90 border border-slate-200 text-[#0A2540] shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse" />
              {meta.channel}
            </span>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border shadow-xs ${advStyle.badgeClass}`}
            >
              {advisory === "GREEN" ? (
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              {advStyle.label[language]}
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/90 text-[#0A2540] border border-slate-200">
              {dataLabel}
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A2540] mt-2 tracking-tight flex flex-wrap items-baseline gap-2">
            <span>{meta.nameEn}</span>
            <span className="text-sm font-bold text-[#007791] telugu-text">
              {meta.nameTe}
            </span>
          </h2>
          <p className="text-xs text-slate-600 font-mono">{meta.coordsLabel}</p>
        </div>

        <button
          type="button"
          onClick={onToggleVhfChime}
          aria-label={vhfChimeEnabled ? "Mute marine VHF chime" : "Enable marine VHF chime"}
          title={vhfChimeEnabled ? "Marine VHF chime on" : "Marine VHF chime muted"}
          className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl bg-white/90 hover:bg-white border border-slate-200 text-[#0A2540] shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85D43]"
        >
          {vhfChimeEnabled ? (
            <Volume2 className="w-4 h-4 text-[#007791]" aria-hidden="true" />
          ) : (
            <VolumeX className="w-4 h-4 text-rose-600" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Severe Warning Banner for RED / YELLOW */}
      {advisory !== "GREEN" && (
        <div
          role="alert"
          className={`relative z-20 mt-2 p-2.5 rounded-xl border text-xs font-bold flex items-center gap-2 ${
            advisory === "RED"
              ? "bg-rose-600 text-white border-rose-700"
              : "bg-amber-100 text-amber-950 border-amber-400"
          }`}
        >
          <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            {advisory === "RED"
              ? "SEVERE SEA WARNING: Do not venture into sea. Check official IMD/INCOIS bulletins."
              : "MODERATE SWELL CAUTION: Small traditional crafts avoid open waters. Check IMD/INCOIS."}
          </span>
        </div>
      )}

      {/* Telemetry Chips */}
      <div className="relative z-20 grid grid-cols-2 sm:grid-cols-4 gap-2 pt-8">
        <div className="glass-pill rounded-xl p-2.5 text-left border border-slate-200/90 shadow-xs">
          <div className="flex items-center gap-1.5 text-slate-500 text-[11px] font-medium">
            <Wind className="w-3.5 h-3.5 text-[#007791]" aria-hidden="true" />
            <span>{strings.wind}</span>
          </div>
          <div className="text-sm sm:text-base font-extrabold text-[#0A2540] mt-0.5">
            {windKts} kts {windDir}
          </div>
          <div className="text-[10px] font-semibold text-[#007791]">
            Gusts {forecast?.windGustKts ?? fallback.windGustKts} kts
          </div>
        </div>

        <div className="glass-pill rounded-xl p-2.5 text-left border border-slate-200/90 shadow-xs">
          <div className="flex items-center gap-1.5 text-slate-500 text-[11px] font-medium">
            <Waves className="w-3.5 h-3.5 text-[#007791]" aria-hidden="true" />
            <span>{strings.wave}</span>
          </div>
          <div className="text-sm sm:text-base font-extrabold text-[#0A2540] mt-0.5">
            {waveM.toFixed(1)} m
          </div>
          <div className="text-[10px] font-semibold text-emerald-700">
            Period: {wavePeriod}s
          </div>
        </div>

        <div className="glass-pill rounded-xl p-2.5 text-left border border-slate-200/90 shadow-xs">
          <div className="flex items-center gap-1.5 text-slate-500 text-[11px] font-medium">
            <Compass className="w-3.5 h-3.5 text-[#E85D43]" aria-hidden="true" />
            <span>{strings.tide}</span>
          </div>
          <div className="text-sm sm:text-base font-extrabold text-[#0A2540] mt-0.5">
            {tideM}
          </div>
          <div className="text-[10px] font-semibold text-amber-700">{tideTrend}</div>
        </div>

        <div className="glass-pill rounded-xl p-2.5 text-left border border-slate-200/90 shadow-xs">
          <div className="flex items-center gap-1.5 text-slate-500 text-[11px] font-medium">
            <CloudRain className="w-3.5 h-3.5 text-[#007791]" aria-hidden="true" />
            <span>{strings.rain}</span>
          </div>
          <div className="text-sm sm:text-base font-extrabold text-[#0A2540] mt-0.5">
            {rainPct}% • {visKm} km
          </div>
          <div className="text-[10px] font-semibold text-slate-600">
            {forecast?.isLive ? "Open-Meteo Live" : "Coastal Estimate"}
          </div>
        </div>
      </div>
    </div>
  );
}
