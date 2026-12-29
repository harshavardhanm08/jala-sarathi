"use client";

import { ExternalLink, Plus } from "lucide-react";
import { UI_STRINGS } from "@/lib/i18n";
import type {
  GovernanceChecklistInput,
  GovernanceResponse,
  LanguageCode,
} from "@/types/jala-sarathi";

interface GovernanceNoteProps {
  language: LanguageCode;
  governanceData: GovernanceResponse | null;
  checklist: GovernanceChecklistInput;
  ticketLoading: boolean;
  onChangeChecklist: (next: GovernanceChecklistInput) => void;
  onCreateTicket: () => void;
}

export function GovernanceNote({
  language,
  governanceData,
  checklist,
  ticketLoading,
  onChangeChecklist,
  onCreateTicket,
}: GovernanceNoteProps) {
  const strings = UI_STRINGS[language].govLabels;
  const docs = governanceData?.documents[language] ?? [
    "Craft Registration Certificate (Boat RC)",
    "Active MFRA Marine Fishing License",
    "Department Biometric Fisher Identity Card",
    "Bank Passbook copy (Physical FDO verification only)",
  ];

  const allChecked =
    checklist.hasRegisteredCraft &&
    checklist.hasFisherIdCard &&
    checklist.noConcurrentPension;

  return (
    <div className="call-note-slide glass-card rounded-2xl p-4 border border-purple-500/40 shadow-xl flex flex-col gap-3.5">
      <div className="flex items-start justify-between gap-2 border-b border-white/10 pb-2.5">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-purple-300">
            SPECIALIST NOTE 03
          </span>
          <h4 className="text-base font-extrabold text-white">{strings.title}</h4>
        </div>
        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-500/20 text-purple-200 border border-purple-500/35">
          61-DAY BAN
        </span>
      </div>

      <div className="p-2.5 rounded-xl bg-purple-900/25 border border-purple-500/35 text-xs text-purple-100">
        <div className="font-bold text-purple-200">{strings.banInfo}</div>
        <a
          href="https://fisheries.ap.gov.in"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[11px] text-teal-300 underline mt-1 hover:text-white"
        >
          fisheries.ap.gov.in <ExternalLink className="w-3 h-3" aria-hidden="true" />
        </a>
      </div>

      <div className="space-y-2 text-xs">
        <div className="text-[10px] font-bold text-white/75 uppercase">
          {strings.checklistHeading}
        </div>
        <label className="flex items-center gap-2 text-white/90 text-[11px] cursor-pointer min-h-[28px]">
          <input
            type="checkbox"
            checked={checklist.hasRegisteredCraft}
            onChange={(e) =>
              onChangeChecklist({
                ...checklist,
                hasRegisteredCraft: e.target.checked,
              })
            }
            className="w-4 h-4 rounded accent-[#E85D43]"
          />
          <span>Registered Craft / Valid MFRA License</span>
        </label>
        <label className="flex items-center gap-2 text-white/90 text-[11px] cursor-pointer min-h-[28px]">
          <input
            type="checkbox"
            checked={checklist.hasFisherIdCard}
            onChange={(e) =>
              onChangeChecklist({
                ...checklist,
                hasFisherIdCard: e.target.checked,
              })
            }
            className="w-4 h-4 rounded accent-[#E85D43]"
          />
          <span>Department Fisher Identity Card</span>
        </label>
        <label className="flex items-center gap-2 text-white/90 text-[11px] cursor-pointer min-h-[28px]">
          <input
            type="checkbox"
            checked={checklist.noConcurrentPension}
            onChange={(e) =>
              onChangeChecklist({
                ...checklist,
                noConcurrentPension: e.target.checked,
              })
            }
            className="w-4 h-4 rounded accent-[#E85D43]"
          />
          <span>No concurrent government pension/relief</span>
        </label>
      </div>

      <div
        className={`p-2.5 rounded-xl border text-[11px] ${
          allChecked
            ? "bg-emerald-500/15 border-emerald-500/35 text-emerald-100"
            : "bg-amber-500/15 border-amber-500/35 text-amber-100"
        }`}
      >
        {allChecked
          ? "Preliminary criteria matched. Create a draft ticket — official eligibility is decided only by the FDO officer."
          : "Some preliminary criteria unchecked. Consult Mandal FDO with your physical documents."}
      </div>

      <div className="p-2.5 rounded-xl bg-black/35 border border-purple-500/30 text-[11px] space-y-1">
        <div className="font-bold text-purple-200">{strings.docsHeading}</div>
        <ul className="space-y-1 text-white/80 text-[11px]">
          {docs.map((doc, idx) => (
            <li key={idx} className="flex items-start gap-1.5">
              <span className="text-teal-300 font-bold">{idx + 1}.</span>
              <span>{doc}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="text-[10px] text-white/60 leading-snug">🛡️ {strings.zeroPii}</div>

      <button
        type="button"
        disabled={ticketLoading}
        onClick={onCreateTicket}
        className="w-full min-h-[42px] py-2 px-3 rounded-xl bg-gradient-to-r from-purple-600 to-[#E85D43] hover:from-purple-500 hover:to-[#D44E35] disabled:opacity-60 text-white text-xs font-bold shadow-lg transition-transform active:scale-98 flex items-center justify-center gap-1.5"
      >
        <Plus className="w-4 h-4" aria-hidden="true" />
        <span>{ticketLoading ? "Creating..." : strings.createTicketBtn}</span>
      </button>
    </div>
  );
}
