"use client";

import { useEffect, useState } from "react";
import { AlertOctagon, Mic, Shield } from "lucide-react";
import { UI_STRINGS } from "@/lib/i18n";
import type { LanguageCode } from "@/types/jala-sarathi";

interface TopHeaderProps {
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  onOpenOfficer: () => void;
  onTriggerSos: () => void;
}

const LANG_OPTIONS: Array<{ code: LanguageCode; label: string }> = [
  { code: "te", label: "తెలుగు" },
  { code: "teng", label: "Tenglish" },
  { code: "en", label: "English" },
];

export function TopHeader({
  language,
  onChangeLanguage,
  onOpenOfficer,
  onTriggerSos,
}: TopHeaderProps) {
  const strings = UI_STRINGS[language];
  const [clockLabel, setClockLabel] = useState("IST");

  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
          timeZone: "Asia/Kolkata",
        }).format(new Date());
        setClockLabel(`${formatted} IST`);
      } catch {
        setClockLabel("IST");
      }
    };
    updateClock();
    const timer = setInterval(updateClock, 30_000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 px-3 sm:px-5 py-2.5 shadow-xs">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative flex items-center justify-center w-10 h-10 shrink-0 rounded-xl bg-gradient-to-br from-[#E85D43] to-[#007791] text-white shadow-md shadow-[#E85D43]/20">
            <Mic className="w-5 h-5" aria-hidden="true" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full animate-ping" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-white" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-[#0A2540] flex items-center gap-1.5">
                <span>Jala Sarathi</span>
                <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-[#007791]/10 text-[#007791] border border-[#007791]/25 telugu-text">
                  జల సారథి
                </span>
              </h1>
              <span className="hidden lg:inline-block text-[11px] text-slate-500 border-l border-slate-300 pl-2">
                {strings.subtitleTeam}
              </span>
            </div>
            <p className="text-xs text-[#E85D43] font-semibold tracking-wide truncate">
              {strings.tagline}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5 ml-auto flex-wrap">
          <div
            role="group"
            aria-label="Language selection"
            className="flex items-center p-0.5 rounded-xl bg-[#F4F8F9] border border-slate-200 shadow-inner"
          >
            {LANG_OPTIONS.map((opt) => {
              const active = language === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => onChangeLanguage(opt.code)}
                  aria-pressed={active}
                  className={`min-h-[36px] px-2.5 sm:px-3 py-1 text-xs font-bold rounded-lg transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85D43] ${
                    active
                      ? "bg-[#E85D43] text-white shadow-sm"
                      : "text-[#1E293B] hover:text-[#0A2540] hover:bg-white"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="hidden lg:flex items-center gap-2 pl-2 border-l border-slate-200 text-xs text-slate-600">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            <span className="font-mono font-semibold text-[#0A2540]">{clockLabel}</span>
          </div>

          <button
            type="button"
            onClick={onTriggerSos}
            className="min-h-[38px] flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
          >
            <AlertOctagon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>SOS</span>
          </button>

          <button
            type="button"
            onClick={onOpenOfficer}
            className="min-h-[38px] flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl bg-[#007791]/10 hover:bg-[#007791]/20 text-[#007791] border border-[#007791]/30 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007791]"
          >
            <Shield className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="font-bold">{strings.officerBtn}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
