"use client";

import { UI_STRINGS } from "@/lib/i18n";
import type { LanguageCode, PipelineTrace } from "@/types/jala-sarathi";

interface AgentPipelineTraceProps {
  language: LanguageCode;
  pipeline: PipelineTrace;
  isLoading: boolean;
}

export function AgentPipelineTrace({
  language,
  pipeline,
  isLoading,
}: AgentPipelineTraceProps) {
  const strings = UI_STRINGS[language];

  return (
    <div className="glass-card rounded-2xl p-3.5 border border-white/10">
      <div className="flex items-center justify-between mb-2.5">
        <span className="text-xs font-bold uppercase tracking-wider text-white/85 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          <span>{strings.pipelineHeading}</span>
        </span>
        <span className="text-[11px] font-mono text-emerald-400">
          {isLoading ? "Routing Specialist..." : "Channel Open"}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-center">
        <div className="p-2 rounded-xl bg-[#1E293B]/70 border border-white/10">
          <div className="text-[10px] text-white/55 font-medium">1. Language</div>
          <div className="text-[11px] font-bold text-teal-300 mt-0.5 truncate">
            {pipeline.languageLabel}
          </div>
        </div>
        <div className="p-2 rounded-xl bg-[#1E293B]/70 border border-white/10">
          <div className="text-[10px] text-white/55 font-medium">2. Intent</div>
          <div className="text-[11px] font-bold text-amber-300 mt-0.5 truncate">
            {pipeline.intentLabel}
          </div>
        </div>
        <div className="p-2 rounded-xl bg-[#1E293B]/70 border border-white/10">
          <div className="text-[10px] text-white/55 font-medium">3. Specialist</div>
          <div className="text-[11px] font-bold text-[#E85D43] mt-0.5 truncate">
            {pipeline.specialistLabel}
          </div>
        </div>
        <div className="p-2 rounded-xl bg-[#1E293B]/70 border border-white/10">
          <div className="text-[10px] text-white/55 font-medium">4. Sources</div>
          <div className="text-[11px] font-bold text-emerald-400 mt-0.5 truncate">
            {pipeline.sourceLabel}
          </div>
        </div>
      </div>
    </div>
  );
}
