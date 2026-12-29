"use client";

export function StatsAndSafety() {
  return (
    <div className="md:col-span-5 glass-card rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-sm flex flex-col justify-between gap-3">
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2.5">
          Architecture &amp; Safety Guarantees
        </div>

        <div className="grid grid-cols-2 gap-2 text-center">
          <div className="p-2.5 rounded-xl bg-[#F4F8F9] border border-slate-200">
            <div className="text-lg sm:text-xl font-extrabold text-[#E85D43]">
              1 Voice Agent
            </div>
            <div className="text-[10px] text-slate-600">No Citizen Login</div>
          </div>
          <div className="p-2.5 rounded-xl bg-[#F4F8F9] border border-slate-200">
            <div className="text-lg sm:text-xl font-extrabold text-[#007791]">
              3 Specialists
            </div>
            <div className="text-[10px] text-slate-600">Marine, Market, Governance</div>
          </div>
          <div className="p-2.5 rounded-xl bg-[#F4F8F9] border border-slate-200">
            <div className="text-lg sm:text-xl font-extrabold text-emerald-700">
              3 Languages
            </div>
            <div className="text-[10px] text-slate-600">తెలుగు, Tenglish, English</div>
          </div>
          <div className="p-2.5 rounded-xl bg-[#F4F8F9] border border-slate-200">
            <div className="text-lg sm:text-xl font-extrabold text-[#0A2540]">
              0 PII Stored
            </div>
            <div className="text-[10px] text-slate-600">No Aadhaar / Bank / Voice</div>
          </div>
        </div>
      </div>

      <div className="text-[11px] text-slate-600 leading-relaxed pt-2 border-t border-slate-200">
        <span className="text-[#0A2540] font-bold">Data Honesty:</span> Live coastal
        weather via Open-Meteo (free, no key); official warnings at IMD &amp; INCOIS;
        fish prices are simulated demo benchmarks.
      </div>
    </div>
  );
}
