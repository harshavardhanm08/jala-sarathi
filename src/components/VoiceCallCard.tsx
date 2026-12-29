"use client";

import { type FormEvent, useState } from "react";
import { ArrowRight, Mic, Phone, PhoneOff, PlayCircle, Square } from "lucide-react";
import type { TranscriptEntry } from "@/hooks/useJalaSarathi";
import { UI_STRINGS } from "@/lib/i18n";
import type { AskResponse, LanguageCode, SpecialistId } from "@/types/jala-sarathi";

interface VoiceCallCardProps {
  language: LanguageCode;
  activeSpecialist: SpecialistId;
  transcript: TranscriptEntry[];
  followUps: AskResponse["followUps"];
  isListening: boolean;
  isSpeaking: boolean;
  isLoading: boolean;
  callSeconds: number;
  voiceNotice: string | null;
  errorMessage: string | null;
  onToggleMic: () => void;
  onHearAgain: () => void;
  onEndCall: () => void;
  onSubmitQuery: (query: string) => void;
}

const WAVE_BAR_HEIGHTS = [10, 18, 24, 30, 34, 24, 16, 10];

function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function specialistLabel(id: SpecialistId): string {
  if (id === "market") return "Market";
  if (id === "governance") return "Governance";
  return "Marine";
}

export function VoiceCallCard({
  language,
  activeSpecialist,
  transcript,
  followUps,
  isListening,
  isSpeaking,
  isLoading,
  callSeconds,
  voiceNotice,
  errorMessage,
  onToggleMic,
  onHearAgain,
  onEndCall,
  onSubmitQuery,
}: VoiceCallCardProps) {
  const strings = UI_STRINGS[language];
  const [typedText, setTypedText] = useState("");

  const statusText = isListening
    ? strings.companionListening
    : isLoading
      ? strings.companionThinking
      : isSpeaking
        ? strings.companionSpeaking
        : strings.companionReady;

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    const clean = typedText.trim();
    if (clean.length < 2) return;
    setTypedText("");
    onSubmitQuery(clean);
  };

  return (
    <div className="glass-card rounded-3xl p-4 sm:p-5 border border-slate-200/90 shadow-xl flex flex-col justify-between relative overflow-hidden min-h-[580px]">
      <div className="absolute -top-20 -left-20 w-48 h-48 bg-[#E85D43]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -right-20 w-48 h-48 bg-[#007791]/12 rounded-full blur-3xl pointer-events-none" />

      {/* Call Status Bar */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-3 z-10">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            {strings.audioLinkConnected}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-mono text-[#0A2540] bg-[#F4F8F9] border border-slate-200 px-2.5 py-1 rounded-md">
          <Phone className="w-3 h-3 text-[#E85D43]" aria-hidden="true" />
          <span>{formatDuration(callSeconds)}</span>
        </div>
      </div>

      {/* Companion Avatar */}
      <div className="my-3 flex flex-col items-center text-center z-10">
        <div className="relative mb-2.5">
          <div
            className={`absolute inset-0 rounded-full bg-[#E85D43]/20 ${
              isListening || isSpeaking ? "avatar-call-ring-active" : "avatar-call-ring"
            }`}
          />
          <div className="relative w-24 h-24 rounded-full p-1 bg-gradient-to-tr from-[#E85D43] via-[#007791] to-amber-300 shadow-lg flex items-center justify-center">
            <div className="w-full h-full rounded-full bg-[#0A2540] flex items-center justify-center overflow-hidden border-2 border-white">
              <svg className="w-14 h-14 text-white" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                <path d="M16 28C16 18 22 12 32 12C42 12 48 18 48 28H16Z" fill="#E85D43" />
                <path d="M14 28H50C52 28 52 32 48 32H16C12 32 12 28 14 28Z" fill="#C2410C" />
                <ellipse cx="32" cy="36" rx="12" ry="11" fill="#FDBA74" />
                <circle cx="28" cy="35" r="1.5" fill="#1E293B" />
                <circle cx="36" cy="35" r="1.5" fill="#1E293B" />
                <path d="M26 39C28 41 36 41 38 39" stroke="#1E293B" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M22 38C22 46 26 50 32 50C38 50 42 46 42 38" fill="#1E293B" />
                <path d="M44 32C46 32 48 34 48 38V44C48 48 42 50 38 50" stroke="#007791" strokeWidth="2.5" strokeLinecap="round" />
                <circle cx="38" cy="50" r="3" fill="#007791" />
              </svg>
            </div>
          </div>
          <span className="absolute -bottom-1 -right-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#E85D43] text-white border-2 border-white shadow">
            {specialistLabel(activeSpecialist)}
          </span>
        </div>

        <h3 className="text-xl font-extrabold text-[#0A2540] tracking-tight">Jala Sarathi</h3>
        <p
          aria-live="polite"
          className="text-xs text-[#007791] font-semibold mt-0.5 telugu-text"
        >
          {statusText}
        </p>
      </div>

      {/* Waveform Visualizer */}
      <div className="flex items-center justify-center gap-1.5 h-10 px-4 my-1 z-10" aria-hidden="true">
        {WAVE_BAR_HEIGHTS.map((height, idx) => (
          <div
            key={idx}
            style={{
              height: isListening || isSpeaking ? undefined : `${Math.max(8, Math.round(height * 0.45))}px`,
              animationDelay: `${idx * 90}ms`,
            }}
            className={`w-1.5 rounded-full wave-bar ${
              idx % 3 === 0
                ? "bg-[#007791]"
                : idx % 3 === 1
                  ? "bg-[#E85D43]"
                  : "bg-amber-500"
            } ${isListening || isSpeaking ? "wave-bar-active" : ""}`}
          />
        ))}
      </div>

      {/* Big Phone-Call Controls — Prominently visible first */}
      <div className="flex items-center justify-center gap-4 py-2.5 border-y border-slate-200 z-10">
        <button
          type="button"
          onClick={onHearAgain}
          aria-label="Hear voice answer again"
          className="flex flex-col items-center justify-center w-13 h-13 rounded-full bg-[#F4F8F9] hover:bg-slate-200 border border-slate-200 text-[#007791] transition-transform active:scale-95 shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007791]"
        >
          <PlayCircle className="w-5 h-5" aria-hidden="true" />
          <span className="text-[9px] font-bold text-[#0A2540] mt-0.5">
            {strings.hearAgain}
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleMic}
          aria-label={isListening ? "Stop recording" : "Start voice question"}
          className={`relative flex items-center justify-center w-20 h-20 rounded-full text-white shadow-xl transition-all duration-300 active:scale-95 border-4 border-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E85D43] ${
            isListening
              ? "bg-rose-600 hover:bg-rose-700 shadow-rose-500/35"
              : "bg-[#E85D43] hover:bg-[#D44E35] shadow-[#E85D43]/35"
          }`}
        >
          <span className="absolute inset-0 rounded-full bg-[#E85D43] animate-ping opacity-20 pointer-events-none" />
          {isListening ? (
            <Square className="w-8 h-8" aria-hidden="true" />
          ) : (
            <Mic className="w-9 h-9" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={onEndCall}
          aria-label="Reset call transcript"
          className="flex flex-col items-center justify-center w-13 h-13 rounded-full bg-[#F4F8F9] hover:bg-rose-50 hover:border-rose-300 border border-slate-200 text-rose-600 transition-transform active:scale-95 shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
        >
          <PhoneOff className="w-5 h-5" aria-hidden="true" />
          <span className="text-[9px] font-bold text-[#0A2540] mt-0.5">
            {strings.endCall}
          </span>
        </button>
      </div>

      {/* Transcript Bubbles */}
      <div
        aria-live="polite"
        className="flex-1 overflow-y-auto max-h-[175px] space-y-2.5 my-2 p-3 rounded-2xl bg-[#F4F8F9] border border-slate-200 z-10"
      >
        {transcript.map((item) => (
          <div
            key={item.id}
            className={`flex flex-col ${item.role === "user" ? "items-end" : "items-start"}`}
          >
            <span
              className={`text-[10px] mb-0.5 font-semibold ${
                item.role === "user" ? "text-slate-500" : "text-[#E85D43]"
              }`}
            >
              {item.role === "user"
                ? strings.userLabel
                : `${strings.agentLabel} (${specialistLabel(item.specialist ?? "marine")})`}
            </span>
            <div
              className={`max-w-[90%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed shadow-xs ${
                item.role === "user"
                  ? "rounded-tr-none bg-[#007791] text-white font-semibold"
                  : "rounded-tl-none bg-white text-[#0A2540] border border-slate-200"
              }`}
            >
              {item.text}
            </div>
          </div>
        ))}
      </div>

      {/* Notices & Errors */}
      {(voiceNotice || errorMessage) && (
        <div
          role="status"
          className="z-10 mb-2 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-300 text-[11px] text-amber-900 font-medium"
        >
          {errorMessage ?? voiceNotice}
        </div>
      )}

      {/* Sample Questions + Follow-up Chips */}
      <div className="z-10 mb-2 space-y-1.5">
        <div className="text-[10px] text-slate-500 font-semibold flex items-center justify-between">
          <span>{strings.samplesHeading}</span>
          <span className="text-[#007791]">{strings.tapToSpeak}</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => onSubmitQuery(strings.samples.marine.query)}
            className="min-h-[34px] text-xs px-2.5 py-1 rounded-full bg-[#F4F8F9] hover:bg-[#007791] hover:text-white text-[#0A2540] border border-slate-200 font-medium transition-colors"
          >
            {strings.samples.marine.label}
          </button>
          <button
            type="button"
            onClick={() => onSubmitQuery(strings.samples.market.query)}
            className="min-h-[34px] text-xs px-2.5 py-1 rounded-full bg-[#F4F8F9] hover:bg-[#007791] hover:text-white text-[#0A2540] border border-slate-200 font-medium transition-colors"
          >
            {strings.samples.market.label}
          </button>
          <button
            type="button"
            onClick={() => onSubmitQuery(strings.samples.governance.query)}
            className="min-h-[34px] text-xs px-2.5 py-1 rounded-full bg-[#F4F8F9] hover:bg-[#007791] hover:text-white text-[#0A2540] border border-slate-200 font-medium transition-colors"
          >
            {strings.samples.governance.label}
          </button>
          <button
            type="button"
            onClick={() => onSubmitQuery("SOS stuck at sea")}
            className="min-h-[34px] text-xs px-2.5 py-1 rounded-full bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-700 border border-rose-200 font-bold transition-colors"
          >
            🆘 SOS
          </button>
          {followUps.map((fu) => (
            <button
              key={fu.id}
              type="button"
              onClick={() => onSubmitQuery(fu.query)}
              className="min-h-[34px] text-xs px-2.5 py-1 rounded-full bg-[#007791]/10 hover:bg-[#007791] hover:text-white text-[#007791] border border-[#007791]/25 font-semibold transition-colors"
            >
              {fu.label}
            </button>
          ))}
        </div>
      </div>

      {/* Typed Fallback Input */}
      <form onSubmit={handleFormSubmit} className="relative mt-3 z-10">
        <input
          type="text"
          value={typedText}
          onChange={(e) => setTypedText(e.target.value)}
          placeholder={strings.typedPlaceholder}
          aria-label={strings.typedPlaceholder}
          className="w-full min-h-[44px] pl-3.5 pr-24 py-2.5 rounded-xl bg-[#F4F8F9] border border-slate-200 text-xs text-[#0A2540] placeholder-slate-400 focus:outline-none focus:border-[#E85D43] focus:bg-white transition-colors"
        />
        <button
          type="submit"
          disabled={isLoading}
          className="absolute right-1.5 top-1.5 min-h-[32px] px-3 py-1.5 rounded-lg bg-[#007791] hover:bg-[#00637A] disabled:opacity-60 text-white text-xs font-bold transition-colors flex items-center gap-1 shadow-xs"
        >
          <span>{strings.askBtn}</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </form>
      <p className="text-[10px] text-slate-500 text-center mt-1.5 z-10">
        Mic consent: voice is processed for your answer and never stored.
      </p>
    </div>
  );
}
