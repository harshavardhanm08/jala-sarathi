"use client";

import { MapPin } from "lucide-react";
import { DEMO_MARINE_FALLBACK, HARBOURS, HARBOUR_ORDER } from "@/lib/harbours";
import { UI_STRINGS } from "@/lib/i18n";
import type {
  AdvisoryLevel,
  HarbourId,
  LanguageCode,
  MarineForecastResponse,
} from "@/types/jala-sarathi";

interface HarbourMapStripProps {
  activeHarbourId: HarbourId;
  language: LanguageCode;
  marineMap: Partial<Record<HarbourId, MarineForecastResponse>>;
  onSelectHarbour: (id: HarbourId) => void;
}

function dotColor(advisory: AdvisoryLevel): string {
  if (advisory === "RED") return "bg-rose-500 ring-rose-500/25";
  if (advisory === "YELLOW") return "bg-amber-400 ring-amber-400/25";
  return "bg-emerald-400 ring-emerald-400/25";
}

export function HarbourMapStrip({
  activeHarbourId,
  language,
  marineMap,
  onSelectHarbour,
}: HarbourMapStripProps) {
  const strings = UI_STRINGS[language];

  return (
    <div className="glass-card rounded-2xl p-3.5 border border-white/10">
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <span className="text-xs font-bold uppercase tracking-wider text-white/80 flex items-center gap-1.5">
          <MapPin className="w-4 h-4 text-[#E85D43]" aria-hidden="true" />
          <span>{strings.mapStripHeading}</span>
        </span>
        <span className="text-[11px] text-white/55">{strings.mapStripHint}</span>
      </div>

      <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
        {HARBOUR_ORDER.map((id) => {
          const meta = HARBOURS[id];
          const forecast = marineMap[id];
          const fallback = DEMO_MARINE_FALLBACK[id];
          const advisory = forecast?.advisory ?? fallback.advisory;
          const windKts = forecast?.windSpeedKts ?? fallback.windSpeedKts;
          const isSelected = activeHarbourId === id;

          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectHarbour(id)}
              aria-pressed={isSelected}
              className={`min-h-[68px] p-2 rounded-xl text-center transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85D43] ${
                isSelected
                  ? "bg-[#007791]/35 border-2 border-[#E85D43] text-white shadow-md"
                  : "bg-[#1E293B]/70 hover:bg-[#1E293B] border border-white/10 text-white/85"
              }`}
            >
              <div className="flex justify-center items-center mb-1">
                <span className={`w-2.5 h-2.5 rounded-full ring-4 ${dotColor(advisory)}`} />
              </div>
              <div className="font-bold text-[11px] sm:text-xs truncate">
                {meta.shortName}
              </div>
              <div className="text-[9px] text-teal-300 telugu-text truncate">
                {meta.nameTe}
              </div>
              <div className="text-[9px] text-white/60 font-mono mt-0.5">
                {windKts} kts
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
