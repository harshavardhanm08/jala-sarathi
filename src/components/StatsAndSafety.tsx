"use client";

export function StatsAndSafety() {
  return (
    <div className="md:col-span-5 glass-card rounded-2xl p-4 sm:p-5 border border-white/10 flex flex-col justify-between gap-3">
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-white/75 mb-2.5">
          Architecture &amp; Safety Guarantees
        </div>

        <div className="grid grid-cols-2 gap-2 text-center">
          <div className="p-2.5 rounded-xl bg-[#1E293B]/75 border border-white/10">
            <div className="text-lg sm:text-xl font-extrabold text-[#E85D43]">
              1 Voice Agent
            </div>
            <div className="text-[10px] text-white/65">No Citizen Login</div>
          </div>
          <div className="p-2.5 rounded-xl bg-[#1E293B]/75 border border-white/10">
            <div className="text-lg sm:text-xl font-extrabold text-teal-300">
              3 Specialists
            </div>
            <div className="text-[10px] text-white/65">Marine, Market, Governance</div>
          </div>
          <div className="p-2.5 rounded-xl bg-[#1E293B]/75 border border-white/10">
            <div className="text-lg sm:text-xl font-extrabold text-emerald-400">
              3 Languages
            </div>
            <div className="text-[10px] text-white/65">తెలుగు, Tenglish, English</div>
          </div>
          <div className="p-2.5 rounded-xl bg-[#1E293B]/75 border border-white/10">
            <div className="text-lg sm:text-xl font-extrabold text-amber-300">
              0 PII Stored
            </div>
            <div className="text-[10px] text-white/65">No Aadhaar / Bank / Voice</div>
          </div>
        </div>
      </div>

      <div className="text-[11px] text-white/65 leading-relaxed pt-2 border-t border-white/10">
        <span className="text-white/90 font-bold">Data Honesty:</span> Live coastal
        weather via Open-Meteo (free, no key); official warnings at IMD &amp; INCOIS;
        fish prices are simulated demo benchmarks.
      </div>
    </div>
  );
}
