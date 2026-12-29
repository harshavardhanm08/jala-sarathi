"use client";

import {
  AlertOctagon,
  ClipboardCheck,
  CloudSun,
  Fish,
  History,
  Landmark,
  Mic,
  Shield,
} from "lucide-react";
import type { NavSectionId } from "@/types/jala-sarathi";

interface SectionNavProps {
  activeSection: NavSectionId;
  onSelectSection: (section: NavSectionId) => void;
}

const DESKTOP_ITEMS: Array<{
  id: NavSectionId;
  label: string;
  Icon: typeof Mic;
  isSos?: boolean;
}> = [
  { id: "voice", label: "Voice", Icon: Mic },
  { id: "weather", label: "Weather", Icon: CloudSun },
  { id: "market", label: "Fish Price", Icon: Fish },
  { id: "scheme", label: "Scheme", Icon: Landmark },
  { id: "ticket", label: "Ticket", Icon: ClipboardCheck },
  { id: "sos", label: "SOS", Icon: AlertOctagon, isSos: true },
  { id: "officer", label: "Officer", Icon: Shield },
  { id: "history", label: "History", Icon: History },
];

const MOBILE_ITEMS: Array<{
  id: NavSectionId;
  label: string;
  Icon: typeof Mic;
  isVoice?: boolean;
  isSos?: boolean;
}> = [
  { id: "weather", label: "Weather", Icon: CloudSun },
  { id: "market", label: "Price", Icon: Fish },
  { id: "scheme", label: "Scheme", Icon: Landmark },
  { id: "voice", label: "Voice", Icon: Mic, isVoice: true },
  { id: "ticket", label: "Ticket", Icon: ClipboardCheck },
  { id: "history", label: "History", Icon: History },
  { id: "sos", label: "SOS", Icon: AlertOctagon, isSos: true },
];

export function SectionNav({ activeSection, onSelectSection }: SectionNavProps) {
  return (
    <>
      {/* Desktop / Tablet Top Section Navigation Bar */}
      <nav
        aria-label="Section navigation"
        className="hidden md:block bg-white/95 border-b border-slate-200 px-4 py-1.5"
      >
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-1.5 flex-wrap">
          {DESKTOP_ITEMS.map(({ id, label, Icon, isSos }) => {
            const active = activeSection === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectSection(id)}
                aria-current={active ? "page" : undefined}
                className={`min-h-[34px] px-3 py-1 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85D43] ${
                  isSos
                    ? active
                      ? "bg-rose-600 text-white shadow-sm"
                      : "bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
                    : active
                      ? "bg-[#007791] text-white shadow-sm"
                      : "text-[#1E293B] hover:bg-[#F4F8F9] hover:text-[#0A2540]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Mobile Bottom Thumb-Friendly Navigation Bar */}
      <nav
        aria-label="Mobile bottom navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-1.5 py-1.5 shadow-lg"
      >
        <div className="grid grid-cols-7 items-center gap-0.5 max-w-md mx-auto">
          {MOBILE_ITEMS.map(({ id, label, Icon, isVoice, isSos }) => {
            const active = activeSection === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectSection(id)}
                aria-current={active ? "page" : undefined}
                className={`min-h-[46px] flex flex-col items-center justify-center rounded-xl px-1 py-1 text-[10px] font-bold transition-colors ${
                  isVoice
                    ? "bg-[#E85D43] text-white shadow-md -mt-2 py-2"
                    : isSos
                      ? active
                        ? "bg-rose-600 text-white"
                        : "bg-rose-50 text-rose-700 border border-rose-200"
                      : active
                        ? "bg-[#007791]/12 text-[#007791]"
                        : "text-slate-600 hover:text-[#0A2540]"
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" aria-hidden="true" />
                <span className="truncate max-w-full">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
