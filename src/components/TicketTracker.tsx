"use client";

import { type FormEvent, useState } from "react";
import { ClipboardCheck } from "lucide-react";
import { UI_STRINGS } from "@/lib/i18n";
import type { LanguageCode, ReliefTicket, TicketStage } from "@/types/jala-sarathi";

interface TicketTrackerProps {
  language: LanguageCode;
  activeTicket: ReliefTicket | null;
  ticketLoading: boolean;
  ticketError: string | null;
  onTrackTicket: (ticketId: string) => void;
}

const STAGES: Array<{ id: TicketStage; title: string; sub: string }> = [
  { id: "DRAFTED", title: "1. Drafted", sub: "By Fisher" },
  { id: "FIELD_VISIT", title: "2. Field Visit", sub: "Asst Inspector" },
  { id: "FDO_REVIEW", title: "3. FDO Review", sub: "Mandal Desk" },
  { id: "DBT_CREDIT", title: "4. DBT Credit", sub: "₹20,000 Direct" },
];

function stageIndex(stage: TicketStage): number {
  return STAGES.findIndex((s) => s.id === stage);
}

export function TicketTracker({
  language,
  activeTicket,
  ticketLoading,
  ticketError,
  onTrackTicket,
}: TicketTrackerProps) {
  const strings = UI_STRINGS[language].trackerLabels;
  const [inputId, setInputId] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!inputId.trim()) return;
    onTrackTicket(inputId.trim());
  };

  const currentStageIdx = activeTicket ? stageIndex(activeTicket.stage) : 0;

  return (
    <div
      id="ticket-tracker"
      className="md:col-span-7 glass-card rounded-2xl p-4 sm:p-5 border border-white/10"
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-teal-500/20 text-teal-300">
            <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
          </span>
          <h3 className="text-sm sm:text-base font-extrabold text-white">
            {strings.title}
          </h3>
        </div>
        <span className="text-[11px] text-white/55">Mandal Verification Queue</span>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2 mb-3">
        <input
          type="text"
          value={inputId}
          onChange={(e) => setInputId(e.target.value)}
          placeholder={strings.placeholder}
          aria-label={strings.placeholder}
          className="flex-1 min-h-[42px] px-3 py-2 rounded-xl bg-[#1E293B] border border-white/15 text-xs text-white placeholder-white/45 focus:outline-none focus:border-teal-400"
        />
        <button
          type="submit"
          disabled={ticketLoading}
          className="min-h-[42px] px-4 py-2 rounded-xl bg-[#007791] hover:bg-[#0088A8] disabled:opacity-60 text-white text-xs font-bold transition-colors"
        >
          {ticketLoading ? "..." : strings.trackBtn}
        </button>
      </form>

      {ticketError && (
        <div className="mb-3 p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/35 text-xs text-rose-200">
          {ticketError}
        </div>
      )}

      {activeTicket && (
        <div className="p-3.5 rounded-xl bg-black/30 border border-white/10 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[10px] text-white/55 block">Active Ticket:</span>
              <div className="text-xs sm:text-sm font-mono font-bold text-teal-300">
                {activeTicket.id}
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-200 border border-amber-500/35">
              {activeTicket.stage.replace("_", " ")}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-center pt-1">
            {STAGES.map((stage, idx) => {
              const done = idx < currentStageIdx;
              const current = idx === currentStageIdx;
              return (
                <div
                  key={stage.id}
                  className={`p-2 rounded-lg border text-[10px] ${
                    done
                      ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-200"
                      : current
                        ? "bg-amber-500/20 border-amber-500/40 text-amber-200"
                        : "bg-white/5 border-white/10 text-white/45"
                  }`}
                >
                  <div className="font-bold">{stage.title}</div>
                  <div className="text-[9px] opacity-75">{stage.sub}</div>
                </div>
              );
            })}
          </div>

          {activeTicket.officerNote && (
            <div className="text-[11px] text-white/70 border-t border-white/10 pt-2">
              Note: {activeTicket.officerNote}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
