import Link from "next/link";
import { getSosGuidance } from "@/lib/sos";

export default function OfflinePage() {
  const sos = getSosGuidance();

  return (
    <main className="min-h-screen bg-[#F4F8F9] text-[#1E293B] flex items-center justify-center p-4 sm:p-6">
      <div className="max-w-xl w-full rounded-2xl bg-white border-2 border-rose-300 p-5 sm:p-6 space-y-4 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700">
              {sos.dataLabel}
            </span>
            <h1 className="text-xl font-extrabold text-[#0A2540]">
              Jala Sarathi — Offline SOS Guide
            </h1>
            <p className="text-xs text-slate-500 telugu-text">
              జల సారథి • ఇంటర్నెట్ లేని సమయంలో అత్యవసర సూచనలు
            </p>
          </div>
          <Link
            href="/"
            className="min-h-[38px] px-3.5 py-2 rounded-xl bg-[#007791] hover:bg-[#00637A] text-white text-xs font-bold inline-flex items-center"
          >
            Retry Home
          </Link>
        </div>

        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-900 space-y-1">
          <div>{sos.urgentBanner.en}</div>
          <div className="telugu-text font-semibold">{sos.urgentBanner.te}</div>
        </div>

        <div className="flex flex-wrap gap-2.5 text-xs font-extrabold">
          <a
            href="tel:112"
            className="min-h-[40px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white inline-flex items-center"
          >
            Emergency: 112
          </a>
          <a
            href="tel:1554"
            className="min-h-[40px] px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-300 inline-flex items-center"
          >
            Coast Guard SAR: 1554
          </a>
          <a
            href="tel:1093"
            className="min-h-[40px] px-4 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-[#007791] border border-sky-200 inline-flex items-center"
          >
            Marine Police: 1093
          </a>
        </div>

        <ol className="space-y-2 text-xs text-[#1E293B]">
          {sos.steps.en.map((step, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#F4F8F9] border border-slate-200"
            >
              <span className="w-5 h-5 shrink-0 rounded-full bg-rose-600 text-white text-[11px] font-bold flex items-center justify-center">
                {idx + 1}
              </span>
              <div className="space-y-0.5 leading-relaxed">
                <div>{step}</div>
                <div className="text-slate-600 telugu-text">{sos.steps.te[idx]}</div>
              </div>
            </li>
          ))}
        </ol>

        <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 font-medium">
          {sos.phoneSosNote.en}
        </div>

        <p className="text-[11px] text-slate-500 leading-relaxed">
          {sos.disclaimer.en} Check official IMD (mausam.imd.gov.in) and INCOIS
          (incois.gov.in) advisories before venturing to sea.
        </p>
      </div>
    </main>
  );
}
