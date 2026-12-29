"use client";

import { type FormEvent, useState } from "react";
import { UI_STRINGS } from "@/lib/i18n";
import type { LanguageCode, MarketResponse } from "@/types/jala-sarathi";

interface MarketNoteProps {
  language: LanguageCode;
  marketData: MarketResponse | null;
  selectedFishId: string;
  onSelectFish: (fishId: string) => void;
  onCompareOffer: (offerInr: number) => void;
}

export function MarketNote({
  language,
  marketData,
  selectedFishId,
  onSelectFish,
  onCompareOffer,
}: MarketNoteProps) {
  const strings = UI_STRINGS[language].marketLabels;
  const [offerInput, setOfferInput] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = Number(offerInput);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    onCompareOffer(parsed);
  };

  const selected = marketData?.selectedFish;

  return (
    <div className="call-note-slide glass-card rounded-2xl p-4 border border-slate-200/90 shadow-lg flex flex-col gap-3.5">
      <div className="flex items-start justify-between gap-2 border-b border-slate-200 pb-2.5">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
            SPECIALIST NOTE 02
          </span>
          <h4 className="text-base font-extrabold text-[#0A2540]">{strings.title}</h4>
        </div>
        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-300">
          DEMO ONLY
        </span>
      </div>

      <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-[11px] text-rose-800 font-semibold">
        ⚠️ {strings.demoBanner}
      </div>

      <div>
        <label
          htmlFor="fishSelector"
          className="text-[11px] text-slate-600 block mb-1 font-semibold"
        >
          {strings.selectFish}
        </label>
        <select
          id="fishSelector"
          value={selectedFishId}
          onChange={(e) => onSelectFish(e.target.value)}
          className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#F4F8F9] border border-slate-300 text-xs text-[#0A2540] font-medium focus:outline-none focus:border-[#E85D43]"
        >
          {(marketData?.items ?? []).map((item) => (
            <option key={item.id} value={item.id}>
              {language === "te"
                ? `${item.nameTe} (${item.nameEn})`
                : `${item.nameEn} (${item.nameTe})`}
            </option>
          ))}
        </select>
      </div>

      <div className="p-3 rounded-xl bg-[#F4F8F9] border border-slate-200 flex items-center justify-between">
        <div>
          <span className="text-[10px] text-slate-500 block">{strings.modalPrice}</span>
          <div className="text-xl font-black text-[#0A2540]">
            ₹{selected?.modalPriceInr ?? 720} / kg
          </div>
        </div>
        <div className="text-right">
          <span className="text-[10px] text-slate-500 block">Demo Range:</span>
          <div className="text-xs font-mono font-semibold text-[#007791]">
            ₹{selected?.minPriceInr ?? 680} – ₹{selected?.maxPriceInr ?? 760}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-2">
        <label
          htmlFor="buyerOfferInput"
          className="text-[11px] font-bold text-[#0A2540] block"
        >
          {strings.offerLabel}
        </label>
        <div className="flex gap-2">
          <input
            id="buyerOfferInput"
            type="number"
            min={1}
            max={100000}
            value={offerInput}
            onChange={(e) => setOfferInput(e.target.value)}
            placeholder={strings.offerPlaceholder}
            className="flex-1 min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs text-[#0A2540] focus:outline-none focus:border-[#E85D43]"
          />
          <button
            type="submit"
            className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#E85D43] hover:bg-[#D44E35] text-white text-xs font-bold transition-colors"
          >
            {strings.compareBtn}
          </button>
        </div>

        <div className="p-2.5 rounded-xl bg-[#F4F8F9] border border-slate-200 text-xs">
          {marketData?.evaluation ? (
            <div className="space-y-1">
              <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-[#007791]/10 text-[#007791]">
                {marketData.evaluation.verdict.replace("_", " ")}
              </span>
              <div className="text-[#0A2540] leading-relaxed">
                {marketData.evaluation.message[language]}
              </div>
            </div>
          ) : (
            <div className="text-slate-600 text-[11px]">
              {marketData?.disclaimer[language] ?? strings.demoBanner}
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
