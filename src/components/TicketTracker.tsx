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
      className="md:col-span-7 glass-card rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-sm"
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-[#007791]/10 text-[#007791]">
            <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
          </span>
          <h3 className="text-sm sm:text-base font-extrabold text-[#0A2540]">
            {strings.title}
          </h3>
        </div>
        <span className="text-[11px] text-slate-500">Mandal Verification Queue</span>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2 mb-3">
        <input
          type="text"
          value={inputId}
          onChange={(e) => setInputId(e.target.value)}
          placeholder={strings.placeholder}
          aria-label={strings.placeholder}
          className="flex-1 min-h-[42px] px-3 py-2 rounded-xl bg-[#F4F8F9] border border-slate-300 text-xs text-[#0A2540] placeholder-slate-400 focus:outline-none focus:border-[#007791] focus:bg-white"
        />
        <button
          type="submit"
          disabled={ticketLoading}
          className="min-h-[42px] px-4 py-2 rounded-xl bg-[#007791] hover:bg-[#00637A] disabled:opacity-60 text-white text-xs font-bold transition-colors"
        >
          {ticketLoading ? "..." : strings.trackBtn}
        </button>
      </form>

      {ticketError && (
        <div className="mb-3 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
          {ticketError}
        </div>
      )}

      {activeTicket && (
        <div className="p-3.5 rounded-xl bg-[#F4F8F9] border border-slate-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[10px] text-slate-500 block">Active Ticket:</span>
              <div className="text-xs sm:text-sm font-mono font-bold text-[#007791]">
                {activeTicket.id}
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-300">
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
                      ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                      : current
                        ? "bg-amber-50 border-amber-300 text-amber-900"
                        : "bg-white border-slate-200 text-slate-500"
                  }`}
                >
                  <div className="font-bold">{stage.title}</div>
                  <div className="text-[9px] opacity-80">{stage.sub}</div>
                </div>
              );
            })}
          </div>

          {activeTicket.officerNote && (
            <div className="text-[11px] text-slate-600 border-t border-slate-200 pt-2">
              Note: {activeTicket.officerNote}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
