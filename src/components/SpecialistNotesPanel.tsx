"use client";

import { GovernanceNote } from "@/components/GovernanceNote";
import { MarineNote } from "@/components/MarineNote";
import { MarketNote } from "@/components/MarketNote";
import { SosSection } from "@/components/SosSection";
import { UI_STRINGS } from "@/lib/i18n";
import type {
  GovernanceChecklistInput,
  GovernanceResponse,
  HarbourId,
  LanguageCode,
  MarineForecastResponse,
  MarketResponse,
  SpecialistId,
} from "@/types/jala-sarathi";

interface SpecialistNotesPanelProps {
  language: LanguageCode;
  harbourId: HarbourId;
  activeSpecialist: SpecialistId;
  onSelectSpecialist: (id: SpecialistId) => void;
  forecast?: MarineForecastResponse;
  departureTime: string;
  returnTime: string;
  onChangeDeparture: (val: string) => void;
  onChangeReturn: (val: string) => void;
  marketData: MarketResponse | null;
  selectedFishId: string;
  onSelectFish: (fishId: string) => void;
  onCompareOffer: (offerInr: number) => void;
  governanceData: GovernanceResponse | null;
  checklist: GovernanceChecklistInput;
  ticketLoading: boolean;
  onChangeChecklist: (next: GovernanceChecklistInput) => void;
  onCreateTicket: () => void;
}

const TABS: Array<{ id: SpecialistId; label: string }> = [
  { id: "marine", label: "Marine" },
  { id: "market", label: "Market" },
  { id: "governance", label: "Governance" },
  { id: "sos", label: "SOS" },
];

export function SpecialistNotesPanel(props: SpecialistNotesPanelProps) {
  const strings = UI_STRINGS[props.language];

  return (
    <div className="flex flex-col gap-3.5">
      <div className="glass-card rounded-2xl p-3 border border-slate-200/90 shadow-sm flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-2.5 h-2.5 rounded-full bg-[#E85D43] shrink-0" />
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#0A2540]">
            {strings.callNotesTitle}
          </span>
        </div>

        <div role="tablist" aria-label="Specialist notes" className="flex items-center gap-1 text-[11px]">
          {TABS.map((tab) => {
            const active = props.activeSpecialist === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => props.onSelectSpecialist(tab.id)}
                className={`min-h-[32px] px-2.5 py-1 rounded-lg font-bold transition-colors ${
                  active
                    ? "bg-[#E85D43] text-white shadow-xs"
                    : "text-slate-600 hover:text-[#0A2540] hover:bg-slate-100"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {props.activeSpecialist === "marine" && (
        <MarineNote
          harbourId={props.harbourId}
          language={props.language}
          forecast={props.forecast}
          departureTime={props.departureTime}
          returnTime={props.returnTime}
          onChangeDeparture={props.onChangeDeparture}
          onChangeReturn={props.onChangeReturn}
        />
      )}

      {props.activeSpecialist === "market" && (
        <MarketNote
          language={props.language}
          marketData={props.marketData}
          selectedFishId={props.selectedFishId}
          onSelectFish={props.onSelectFish}
          onCompareOffer={props.onCompareOffer}
        />
      )}

      {props.activeSpecialist === "governance" && (
        <GovernanceNote
          language={props.language}
          governanceData={props.governanceData}
          checklist={props.checklist}
          ticketLoading={props.ticketLoading}
          onChangeChecklist={props.onChangeChecklist}
          onCreateTicket={props.onCreateTicket}
        />
      )}

      {props.activeSpecialist === "sos" && (
        <SosSection language={props.language} />
      )}
    </div>
  );
}
