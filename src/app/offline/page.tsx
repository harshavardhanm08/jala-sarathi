import Link from "next/link";

export default function OfflinePage() {
  return (
    <main className="min-h-screen bg-[#F4F8F9] text-[#1E293B] flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-2xl bg-white border border-slate-200 p-6 text-center space-y-4 shadow-xl">
        <h1 className="text-xl font-extrabold text-[#0A2540]">
          Jala Sarathi — Offline Mode
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Network connection is unavailable right now. Please check official IMD
          (mausam.imd.gov.in) or INCOIS (incois.gov.in) radio/helplines before
          venturing to sea.
        </p>
        <div className="flex justify-center gap-3 text-xs font-bold">
          <a
            href="tel:1554"
            className="px-3.5 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200"
          >
            Coast Guard: 1554
          </a>
          <Link
            href="/"
            className="px-3.5 py-2 rounded-xl bg-[#007791] text-white"
          >
            Retry Home
          </Link>
        </div>
      </div>
    </main>
  );
}
