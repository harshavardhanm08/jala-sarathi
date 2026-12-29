"use client";

import { PhoneCall } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#051221] border-t border-white/10 px-4 py-6 mt-auto">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/65">
        <div>
          <div className="font-bold text-white flex flex-wrap items-center gap-2">
            <span>Jala Sarathi (జల సారథి) • Track 02 Fisheries</span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-rose-900/40 text-rose-200 border border-rose-500/35">
              Advisory Prototype Only
            </span>
          </div>
          <p className="mt-1 text-[11px] text-white/55 max-w-2xl leading-relaxed">
            Not an official Government of Andhra Pradesh portal. Government does not
            provide private API keys or datasets for this hackathon; fish prices use
            simulated demo data, and official IMD/INCOIS/Port warnings always override.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <a
            href="tel:1554"
            className="min-h-[38px] px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-500/40 flex items-center gap-1.5 font-bold transition-colors"
          >
            <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Coast Guard: 1554</span>
          </a>
          <a
            href="tel:1093"
            className="min-h-[38px] px-3 py-1.5 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 text-blue-200 border border-blue-500/40 flex items-center gap-1.5 font-bold transition-colors"
          >
            <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Marine Police: 1093</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
