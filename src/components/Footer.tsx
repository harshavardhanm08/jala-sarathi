"use client";

import { PhoneCall } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 px-4 py-6 mt-auto">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-600">
        <div>
          <div className="font-bold text-[#0A2540] flex flex-wrap items-center gap-2">
            <span>Jala Sarathi (జల సారథి) • Track 02 Fisheries</span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 font-semibold">
              Advisory Prototype Only
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500 max-w-2xl leading-relaxed">
            Not an official Government of Andhra Pradesh portal. Government does not
            provide private API keys or datasets for this hackathon; fish prices use
            simulated demo data, and official IMD/INCOIS/Port warnings always override.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <a
            href="tel:1554"
            className="min-h-[38px] px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 flex items-center gap-1.5 font-bold transition-colors"
          >
            <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Coast Guard: 1554</span>
          </a>
          <a
            href="tel:1093"
            className="min-h-[38px] px-3 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-[#007791] border border-sky-200 flex items-center gap-1.5 font-bold transition-colors"
          >
            <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Marine Police: 1093</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
