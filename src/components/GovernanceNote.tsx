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
    <div className="call-note-slide glass-card rounded-2xl p-4 border border-slate-200/90 shadow-lg flex flex-col gap-3.5">
      <div className="flex items-start justify-between gap-2 border-b border-slate-200 pb-2.5">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#007791]">
            SPECIALIST NOTE 03
          </span>
          <h4 className="text-base font-extrabold text-[#0A2540]">{strings.title}</h4>
        </div>
        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#007791]/10 text-[#007791] border border-[#007791]/25">
          61-DAY BAN
        </span>
      </div>

      <div className="p-2.5 rounded-xl bg-[#F4F8F9] border border-slate-200 text-xs text-[#0A2540]">
        <div className="font-bold">{strings.banInfo}</div>
        <a
          href="https://fisheries.ap.gov.in"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[11px] text-[#007791] font-semibold underline mt-1 hover:text-[#0A2540]"
        >
          fisheries.ap.gov.in <ExternalLink className="w-3 h-3" aria-hidden="true" />
        </a>
      </div>

      <div className="space-y-2 text-xs">
        <div className="text-[10px] font-bold text-slate-600 uppercase">
          {strings.checklistHeading}
        </div>
        <label className="flex items-center gap-2 text-[#1E293B] text-[11px] cursor-pointer min-h-[28px]">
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
        <label className="flex items-center gap-2 text-[#1E293B] text-[11px] cursor-pointer min-h-[28px]">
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
        <label className="flex items-center gap-2 text-[#1E293B] text-[11px] cursor-pointer min-h-[28px]">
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
        className={`p-2.5 rounded-xl border text-[11px] font-medium ${
          allChecked
            ? "bg-emerald-50 border-emerald-200 text-emerald-900"
            : "bg-amber-50 border-amber-200 text-amber-900"
        }`}
      >
        {allChecked
          ? "Preliminary criteria matched. Create a draft ticket — official eligibility is decided only by the FDO officer."
          : "Some preliminary criteria unchecked. Consult Mandal FDO with your physical documents."}
      </div>

      <div className="p-2.5 rounded-xl bg-[#F4F8F9] border border-slate-200 text-[11px] space-y-1">
        <div className="font-bold text-[#0A2540]">{strings.docsHeading}</div>
        <ul className="space-y-1 text-slate-700 text-[11px]">
          {docs.map((doc, idx) => (
            <li key={idx} className="flex items-start gap-1.5">
              <span className="text-[#007791] font-bold">{idx + 1}.</span>
              <span>{doc}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="text-[10px] text-slate-500 leading-snug">🛡️ {strings.zeroPii}</div>

      <button
        type="button"
        disabled={ticketLoading}
        onClick={onCreateTicket}
        className="w-full min-h-[42px] py-2 px-3 rounded-xl bg-gradient-to-r from-[#007791] to-[#E85D43] hover:opacity-95 disabled:opacity-60 text-white text-xs font-bold shadow-md transition-transform active:scale-[0.98] flex items-center justify-center gap-1.5"
      >
        <Plus className="w-4 h-4" aria-hidden="true" />
        <span>{ticketLoading ? "Creating..." : strings.createTicketBtn}</span>
      </button>
    </div>
  );
}
