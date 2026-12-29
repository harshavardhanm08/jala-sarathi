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
    <div className="call-note-slide glass-card rounded-2xl p-4 border border-[#007791]/40 shadow-xl flex flex-col gap-3.5">
      <div className="flex items-start justify-between gap-2 border-b border-white/10 pb-2.5">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
            SPECIALIST NOTE 02
          </span>
          <h4 className="text-base font-extrabold text-white">{strings.title}</h4>
        </div>
        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-200 border border-amber-500/35">
          DEMO ONLY
        </span>
      </div>

      <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/35 text-[11px] text-rose-100 font-semibold">
        ⚠️ {strings.demoBanner}
      </div>

      <div>
        <label
          htmlFor="fishSelector"
          className="text-[11px] text-white/70 block mb-1 font-semibold"
        >
          {strings.selectFish}
        </label>
        <select
          id="fishSelector"
          value={selectedFishId}
          onChange={(e) => onSelectFish(e.target.value)}
          className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#1E293B] border border-white/15 text-xs text-white focus:outline-none focus:border-[#E85D43]"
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

      <div className="p-3 rounded-xl bg-black/30 border border-white/10 flex items-center justify-between">
        <div>
          <span className="text-[10px] text-white/55 block">{strings.modalPrice}</span>
          <div className="text-xl font-black text-amber-300">
            ₹{selected?.modalPriceInr ?? 720} / kg
          </div>
        </div>
        <div className="text-right">
          <span className="text-[10px] text-white/55 block">Demo Range:</span>
          <div className="text-xs font-mono text-white/85">
            ₹{selected?.minPriceInr ?? 680} – ₹{selected?.maxPriceInr ?? 760}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-2">
        <label
          htmlFor="buyerOfferInput"
          className="text-[11px] font-bold text-white/85 block"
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
            className="flex-1 min-h-[40px] px-3 py-1.5 rounded-xl bg-[#1E293B] border border-white/15 text-xs text-white focus:outline-none focus:border-[#E85D43]"
          />
          <button
            type="submit"
            className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#E85D43] hover:bg-[#D44E35] text-white text-xs font-bold transition-colors"
          >
            {strings.compareBtn}
          </button>
        </div>

        <div className="p-2.5 rounded-xl bg-[#1E293B]/70 border border-white/10 text-xs">
          {marketData?.evaluation ? (
            <div className="text-teal-200 leading-relaxed">
              {marketData.evaluation.message[language]}
            </div>
          ) : (
            <div className="text-white/60 text-[11px]">
              {marketData?.disclaimer[language] ?? strings.demoBanner}
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
