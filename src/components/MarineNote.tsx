"use client";

import { AlertTriangle, ExternalLink } from "lucide-react";
import { DEMO_MARINE_FALLBACK } from "@/lib/harbours";
import { UI_STRINGS } from "@/lib/i18n";
import type {
  HarbourId,
  LanguageCode,
  MarineForecastResponse,
} from "@/types/jala-sarathi";

interface MarineNoteProps {
  harbourId: HarbourId;
  language: LanguageCode;
  forecast?: MarineForecastResponse;
  departureTime: string;
  returnTime: string;
  onChangeDeparture: (val: string) => void;
  onChangeReturn: (val: string) => void;
}

export function MarineNote({
  harbourId,
  language,
  forecast,
  departureTime,
  returnTime,
  onChangeDeparture,
  onChangeReturn,
}: MarineNoteProps) {
  const strings = UI_STRINGS[language].marineLabels;
  const fallback = DEMO_MARINE_FALLBACK[harbourId];
  const advisory = forecast?.advisory ?? fallback.advisory;
  const windKts = forecast?.windSpeedKts ?? fallback.windSpeedKts;
  const gustKts = forecast?.windGustKts ?? fallback.windGustKts;
  const windDir = forecast?.windDirection ?? fallback.windDirection;
  const waveM = forecast?.waveHeightM ?? fallback.waveHeightM;
  const wavePeriod = forecast?.wavePeriodSec ?? fallback.wavePeriodSec;

  const badgeStyle =
    advisory === "RED"
      ? "bg-rose-50 text-rose-700 border-rose-300"
      : advisory === "YELLOW"
        ? "bg-amber-50 text-amber-800 border-amber-300"
        : "bg-emerald-50 text-emerald-800 border-emerald-300";

  return (
    <div className="call-note-slide glass-card rounded-2xl p-4 border border-slate-200/90 shadow-lg flex flex-col gap-3.5">
      <div className="flex items-start justify-between gap-2 border-b border-slate-200 pb-2.5">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#007791]">
            SPECIALIST NOTE 01
          </span>
          <h4 className="text-base font-extrabold text-[#0A2540]">{strings.title}</h4>
        </div>
        <span className={`px-2.5 py-1 rounded-full text-xs font-black border ${badgeStyle}`}>
          {advisory} LEVEL
        </span>
      </div>

      <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 leading-relaxed flex gap-2">
        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
        <span>
          {forecast?.disclaimer[language] ??
            "GREEN means no relevant warning found — never that the sea is safe. Official IMD/INCOIS & Port warnings always override."}
        </span>
      </div>

      <div className="p-3 rounded-xl bg-[#F4F8F9] border border-slate-200 space-y-2">
        <div className="text-[11px] font-bold text-[#0A2540]">
          {strings.scheduleHeading}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div>
            <label htmlFor="depTimeInput" className="text-[10px] text-slate-500 block mb-0.5">
              {strings.departure}
            </label>
            <input
              id="depTimeInput"
              type="time"
              value={departureTime}
              onChange={(e) => onChangeDeparture(e.target.value)}
              className="w-full min-h-[38px] px-2 py-1 rounded-lg bg-white border border-slate-300 text-xs text-[#0A2540]"
            />
          </div>
          <div>
            <label htmlFor="retTimeInput" className="text-[10px] text-slate-500 block mb-0.5">
              {strings.returnTime}
            </label>
            <input
              id="retTimeInput"
              type="time"
              value={returnTime}
              onChange={(e) => onChangeReturn(e.target.value)}
              className="w-full min-h-[38px] px-2 py-1 rounded-lg bg-white border border-slate-300 text-xs text-[#0A2540]"
            />
          </div>
        </div>
        {forecast?.timeValidation && (
          <div
            className={`text-[11px] font-semibold ${
              forecast.timeValidation.warning ? "text-amber-700" : "text-emerald-700"
            }`}
          >
            {forecast.timeValidation.message[language]}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="p-2.5 rounded-xl bg-[#F4F8F9] border border-slate-200">
          <span className="text-slate-500 text-[10px]">Wind &amp; Gusts</span>
          <div className="font-extrabold text-[#0A2540] text-sm">
            {windKts}–{gustKts} kts {windDir}
          </div>
          <span className="text-[10px] font-semibold text-[#007791]">
            Rain {forecast?.rainProbabilityPct ?? fallback.rainProbabilityPct}%
          </span>
        </div>
        <div className="p-2.5 rounded-xl bg-[#F4F8F9] border border-slate-200">
          <span className="text-slate-500 text-[10px]">Significant Wave</span>
          <div className="font-extrabold text-[#0A2540] text-sm">
            {waveM.toFixed(1)} m ({wavePeriod}s)
          </div>
          <span className="text-[10px] font-semibold text-emerald-700">
            Vis {forecast?.visibilityKm ?? fallback.visibilityKm} km
          </span>
        </div>
      </div>

      <div className="pt-2 border-t border-slate-200 text-[11px] text-slate-600 flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-2.5">
          <a
            href="https://mausam.imd.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#007791] font-semibold underline hover:text-[#0A2540] inline-flex items-center gap-0.5"
          >
            IMD <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
          <a
            href="https://incois.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#007791] font-semibold underline hover:text-[#0A2540] inline-flex items-center gap-0.5"
          >
            INCOIS <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
        </span>
        <span className="font-mono text-[10px] text-slate-500">
          {forecast?.isDemoFallback
            ? "SIMULATED DEMO DATA"
            : forecast?.source ?? "Open-Meteo Live"}
        </span>
      </div>
    </div>
  );
}
