"use client";

import { History, PlayCircle, Trash2 } from "lucide-react";
import type { ConversationTurn } from "@/types/jala-sarathi";

interface HistorySectionProps {
  history: ConversationTurn[];
  onClearHistory: () => void;
  onReplayText: (text: string) => void;
}

export function HistorySection({
  history,
  onClearHistory,
  onReplayText,
}: HistorySectionProps) {
  return (
    <section
      id="history-section"
      aria-label="Conversation history"
      className="glass-card rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-sm space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-[#007791]/10 text-[#007791]">
            <History className="w-4 h-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-[#0A2540]">
              Synced Conversation History
            </h3>
            <p className="text-[11px] text-slate-500">
              Saved locally in your browser only (no Aadhaar, bank, or raw voice stored).
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClearHistory}
          className="min-h-[36px] px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold inline-flex items-center gap-1.5"
        >
          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Clear History</span>
        </button>
      </div>

      {history.length === 0 ? (
        <div className="p-4 rounded-xl bg-[#F4F8F9] border border-slate-200 text-xs text-slate-600 text-center">
          No conversation history yet. Ask Jala Sarathi by voice or tap a sample question.
        </div>
      ) : (
        <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
          {history.map((turn) => (
            <div
              key={turn.id}
              className={`p-3 rounded-xl border text-xs ${
                turn.role === "user"
                  ? "bg-[#007791]/8 border-[#007791]/20"
                  : "bg-[#F4F8F9] border-slate-200"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#0A2540]">
                    {turn.role === "user" ? "Fisher" : "Jala Sarathi"}
                  </span>
                  {turn.specialist && (
                    <span className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-semibold uppercase text-[#007791]">
                      {turn.specialist}
                    </span>
                  )}
                  {turn.dataLabel && (
                    <span className="px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-[10px] font-bold text-amber-800">
                      {turn.dataLabel}
                    </span>
                  )}
                  {turn.ticketId && (
                    <span className="font-mono text-[10px] font-bold text-[#E85D43]">
                      {turn.ticketId}
                    </span>
                  )}
                </div>

                {turn.role === "agent" && (
                  <button
                    type="button"
                    onClick={() => onReplayText(turn.text)}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#007791] hover:underline"
                  >
                    <PlayCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Hear again</span>
                  </button>
                )}
              </div>
              <p className="text-[#1E293B] leading-relaxed">{turn.text}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
