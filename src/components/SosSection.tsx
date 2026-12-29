"use client";

import { AlertOctagon, PhoneCall } from "lucide-react";
import { getSosGuidance } from "@/lib/sos";
import type { LanguageCode } from "@/types/jala-sarathi";

interface SosSectionProps {
  language: LanguageCode;
  sectionId?: string;
  onSpeakSos?: () => void;
}

export function SosSection({ language, sectionId, onSpeakSos }: SosSectionProps) {
  const sos = getSosGuidance();

  return (
    <section
      id={sectionId}
      aria-label="Emergency SOS Guidance"
      className="rounded-2xl bg-white border-2 border-rose-300 shadow-lg p-4 sm:p-5 space-y-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rose-100 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center shadow-sm">
            <AlertOctagon className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700">
              {sos.dataLabel}
            </span>
            <h3 className="text-base font-extrabold text-[#0A2540]">
              {sos.title[language]}
            </h3>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="tel:112"
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm"
          >
            <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Call 112</span>
          </a>
          <a
            href="tel:1554"
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-300 text-xs font-extrabold inline-flex items-center gap-1.5"
          >
            <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Coast Guard 1554</span>
          </a>
          {onSpeakSos && (
            <button
              type="button"
              onClick={onSpeakSos}
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#0A2540] hover:bg-[#1E293B] text-white text-xs font-bold"
            >
              Hear SOS
            </button>
          )}
        </div>
      </div>

      <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-900">
        {sos.urgentBanner[language]}
      </div>

      <ol className="space-y-2 text-xs text-[#1E293B]">
        {sos.steps[language].map((step, idx) => (
          <li
            key={idx}
            className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#F4F8F9] border border-slate-200"
          >
            <span className="w-5 h-5 shrink-0 rounded-full bg-rose-600 text-white text-[11px] font-bold flex items-center justify-center">
              {idx + 1}
            </span>
            <span className="leading-relaxed">{step}</span>
          </li>
        ))}
      </ol>

      <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 font-medium">
        {sos.phoneSosNote[language]}
      </div>

      <div className="text-[11px] text-slate-600">{sos.disclaimer[language]}</div>
    </section>
  );
}
