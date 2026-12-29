"use client";

import { useEffect, useState } from "react";
import { Mic, Shield } from "lucide-react";
import { UI_STRINGS } from "@/lib/i18n";
import type { LanguageCode } from "@/types/jala-sarathi";

interface TopHeaderProps {
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  onOpenOfficer: () => void;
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
}: TopHeaderProps) {
  const strings = UI_STRINGS[language];
  const [clockLabel, setClockLabel] = useState("04:18 IST");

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
    <header className="sticky top-0 z-40 bg-[#0A2540]/92 backdrop-blur-md border-b border-white/10 px-3 sm:px-5 py-2.5">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative flex items-center justify-center w-10 h-10 shrink-0 rounded-xl bg-gradient-to-br from-[#E85D43] to-[#007791] text-white shadow-lg shadow-[#E85D43]/25">
            <Mic className="w-5 h-5" aria-hidden="true" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full animate-ping" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-[#F4F8F9] flex items-center gap-1.5">
                <span>Jala Sarathi</span>
                <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-[#007791]/40 text-teal-200 border border-teal-400/30 telugu-text">
                  జల సారథి
                </span>
              </h1>
              <span className="hidden lg:inline-block text-[11px] text-white/60 border-l border-white/20 pl-2">
                {strings.subtitleTeam}
              </span>
            </div>
            <p className="text-xs text-[#E85D43] font-semibold tracking-wide truncate">
              {strings.tagline}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 ml-auto">
          <div
            role="group"
            aria-label="Language selection"
            className="flex items-center p-0.5 rounded-xl bg-[#1E293B] border border-white/15 shadow-inner"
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
                      ? "bg-[#E85D43] text-white shadow"
                      : "text-white/75 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="hidden md:flex items-center gap-2 pl-2 border-l border-white/10 text-xs text-white/75">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span className="font-mono text-white/90">{clockLabel}</span>
          </div>

          <button
            type="button"
            onClick={onOpenOfficer}
            className="min-h-[38px] flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl bg-[#007791]/35 hover:bg-[#007791]/65 text-teal-100 border border-teal-400/40 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300"
          >
            <Shield className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="font-semibold">{strings.officerBtn}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
