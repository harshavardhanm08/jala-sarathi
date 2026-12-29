"use client";

import { CloudRain, Compass, Volume2, VolumeX, Waves, Wind } from "lucide-react";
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
      badgeClass: "bg-rose-500/25 text-rose-200 border-rose-400/50",
      label: {
        te: "రెడ్ • సముద్రానికి వెళ్లవద్దు",
        teng: "RED • VELLAKANDI",
        en: "RED • DO NOT VENTURE",
      },
    };
  }
  if (advisory === "YELLOW") {
    return {
      badgeClass: "bg-amber-500/25 text-amber-200 border-amber-400/50",
      label: {
        te: "ఎల్లో • జాగ్రత్త అవసరం",
        teng: "YELLOW • JAGRATTHA",
        en: "YELLOW • CAUTION ADVISED",
      },
    };
  }
  return {
    badgeClass: "bg-emerald-500/20 text-emerald-200 border-emerald-400/45",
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

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-b from-[#0A2540] via-[#0E365B] to-[#004B6E] shadow-2xl min-h-[300px] sm:min-h-[330px] flex flex-col justify-between p-4">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-[#E85D43]/40 via-transparent to-transparent pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#002D42] via-[#004B6E]/80 to-transparent pointer-events-none" />

      {/* Dawn Harbour Silhouette & Lighthouse SVG */}
      <div className="absolute top-3 right-4 pointer-events-none z-10">
        <svg width="130" height="92" viewBox="0 0 130 92" fill="none" aria-hidden="true">
          <rect
            x="14"
            y="32"
            width="16"
            height="46"
            rx="2"
            fill="#1E293B"
            stroke="#64748B"
            strokeWidth="1.5"
          />
          <polygon points="14,32 22,18 30,32" fill="#E85D43" />
          <circle cx="22" cy="24" r="4" fill="#FDE047" className="animate-pulse" />
          <g className="lighthouse-beam">
            <polygon points="22,24 128,0 128,72" fill="url(#beamGlow)" opacity="0.45" />
          </g>
          <defs>
            <linearGradient
              id="beamGlow"
              x1="22"
              y1="24"
              x2="128"
              y2="36"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#FEF08A" stopOpacity="0.85" />
              <stop offset="1" stopColor="#E85D43" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Animated Sea Waves */}
      <div className="absolute inset-x-0 bottom-0 h-20 overflow-hidden pointer-events-none">
        <svg
          className="absolute bottom-0 w-[200%] h-14 animate-wave-slow opacity-50"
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
          className="absolute bottom-0 w-[200%] h-12 animate-wave-fast opacity-70"
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0,60 C200,20 400,90 600,50 C800,10 1000,80 1200,60 L1200,120 L0,120 Z"
            fill="#004B6E"
          />
        </svg>
      </div>

      {/* Top Info */}
      <div className="relative z-20 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-black/45 border border-white/20 text-white/90">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5 animate-pulse" />
              {meta.channel}
            </span>
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${advStyle.badgeClass}`}
            >
              {advStyle.label[language]}
            </span>
            {forecast?.isDemoFallback && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-200 border border-amber-400/40">
                SIMULATED DEMO DATA
              </span>
            )}
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1.5 tracking-tight flex flex-wrap items-baseline gap-2">
            <span>{meta.nameEn}</span>
            <span className="text-sm font-semibold text-teal-300 telugu-text">
              {meta.nameTe}
            </span>
          </h2>
          <p className="text-xs text-white/70 font-mono">{meta.coordsLabel}</p>
        </div>

        <button
          type="button"
          onClick={onToggleVhfChime}
          aria-label={vhfChimeEnabled ? "Mute marine VHF chime" : "Enable marine VHF chime"}
          title={vhfChimeEnabled ? "Marine VHF chime on" : "Marine VHF chime muted"}
          className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl bg-black/45 hover:bg-black/65 border border-white/20 text-white/85 hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85D43]"
        >
          {vhfChimeEnabled ? (
            <Volume2 className="w-4 h-4" aria-hidden="true" />
          ) : (
            <VolumeX className="w-4 h-4 text-rose-400" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Telemetry Chips */}
      <div className="relative z-20 grid grid-cols-2 sm:grid-cols-4 gap-2 pt-12">
        <div className="glass-pill rounded-xl p-2.5 text-left border border-white/10">
          <div className="flex items-center gap-1.5 text-white/65 text-[11px]">
            <Wind className="w-3.5 h-3.5 text-cyan-300" aria-hidden="true" />
            <span>{strings.wind}</span>
          </div>
          <div className="text-sm sm:text-base font-extrabold text-white mt-0.5">
            {windKts} kts {windDir}
          </div>
          <div className="text-[10px] text-teal-300">
            Gusts {forecast?.windGustKts ?? fallback.windGustKts} kts
          </div>
        </div>

        <div className="glass-pill rounded-xl p-2.5 text-left border border-white/10">
          <div className="flex items-center gap-1.5 text-white/65 text-[11px]">
            <Waves className="w-3.5 h-3.5 text-teal-300" aria-hidden="true" />
            <span>{strings.wave}</span>
          </div>
          <div className="text-sm sm:text-base font-extrabold text-white mt-0.5">
            {waveM.toFixed(1)} m
          </div>
          <div className="text-[10px] text-emerald-300">Period: {wavePeriod}s</div>
        </div>

        <div className="glass-pill rounded-xl p-2.5 text-left border border-white/10">
          <div className="flex items-center gap-1.5 text-white/65 text-[11px]">
            <Compass className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
            <span>{strings.tide}</span>
          </div>
          <div className="text-sm sm:text-base font-extrabold text-white mt-0.5">
            {tideM}
          </div>
          <div className="text-[10px] text-amber-300">{tideTrend}</div>
        </div>

        <div className="glass-pill rounded-xl p-2.5 text-left border border-white/10">
          <div className="flex items-center gap-1.5 text-white/65 text-[11px]">
            <CloudRain className="w-3.5 h-3.5 text-blue-300" aria-hidden="true" />
            <span>{strings.rain}</span>
          </div>
          <div className="text-sm sm:text-base font-extrabold text-white mt-0.5">
            {rainPct}% • {visKm} km
          </div>
          <div className="text-[10px] text-blue-200">
            {forecast?.isLive ? "Open-Meteo Live" : "Demo Feed"}
          </div>
        </div>
      </div>
    </div>
  );
}
