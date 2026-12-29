"use client";

import { PhoneCall } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 px-4 py-6 pb-24 md:pb-6 mt-auto">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-600">
        <div>
          <div className="font-bold text-[#0A2540] flex flex-wrap items-center gap-2">
            <span>
              © 2026 Team Keyboard Smashers AG-116 • Jala Sarathi (జల సారథి) •
              AGENTRON Prototype
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 font-semibold">
              Advisory Only
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500 max-w-2xl leading-relaxed">
            Not an official Government of Andhra Pradesh website. Government does not
            provide private API keys or datasets for this hackathon; fish prices use
            simulated demo data, and official IMD/INCOIS/Port warnings always override.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <a
            href="tel:112"
            className="min-h-[38px] px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white flex items-center gap-1.5 font-bold transition-colors"
          >
            <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Emergency: 112</span>
          </a>
          <a
            href="tel:1554"
            className="min-h-[38px] px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 flex items-center gap-1.5 font-bold transition-colors"
          >
            <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Coast Guard: 1554</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
