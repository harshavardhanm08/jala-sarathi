"use client";

import { type FormEvent, useEffect, useState } from "react";
import { Lock, X } from "lucide-react";
import { HARBOURS } from "@/lib/harbours";
import type {
  AdvisoryLevel,
  HarbourId,
  OfficerSessionResponse,
  ReliefTicket,
  TicketStage,
} from "@/types/jala-sarathi";

interface OfficerModalProps {
  isOpen: boolean;
  activeHarbourId: HarbourId;
  onClose: () => void;
  onAdvisoryUpdated: () => void;
}

export function OfficerModal({
  isOpen,
  activeHarbourId,
  onClose,
  onAdvisoryUpdated,
}: OfficerModalProps) {
  const [password, setPassword] = useState("");
  const [session, setSession] = useState<OfficerSessionResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const loadSession = async () => {
    try {
      const res = await fetch("/api/officer");
      if (res.ok) {
        const data = (await res.json()) as OfficerSessionResponse;
        setSession(data);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (isOpen) {
      setErrorMsg(null);
      void loadSession();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/officer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as OfficerSessionResponse & { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error ?? "Authentication failed.");
      } else {
        setSession(data);
        setPassword("");
      }
    } catch {
      setErrorMsg("Network error while verifying officer credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/officer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    setSession((prev) =>
      prev ? { ...prev, authenticated: false, tickets: [], overrides: {} } : null,
    );
  };

  const handleSetAdvisory = async (level: AdvisoryLevel | null) => {
    const res = await fetch("/api/officer", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "advisory",
        harbourId: activeHarbourId,
        level,
      }),
    });
    if (res.ok) {
      await loadSession();
      onAdvisoryUpdated();
    }
  };

  const handleAdvanceTicket = async (ticket: ReliefTicket, stage: TicketStage) => {
    const res = await fetch("/api/officer", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "ticket",
        ticketId: ticket.id,
        stage,
      }),
    });
    if (res.ok) {
      await loadSession();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="officerModalHeading"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="glass-card rounded-2xl border border-teal-500/40 max-w-lg w-full p-5 shadow-2xl relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close officer portal"
          className="absolute top-4 right-4 text-white/70 hover:text-white p-1.5 rounded-lg"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        {!session?.authenticated ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-[#007791] flex items-center justify-center text-white">
                <Lock className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <h3 id="officerModalHeading" className="text-base font-bold text-white">
                  Fishery Development Officer (FDO) Portal
                </h3>
                <p className="text-xs text-white/60">
                  Mandal &amp; Coastal Zone Verification Desk
                </p>
              </div>
            </div>

            {session && !session.configured && (
              <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/35 text-xs text-amber-200">
                Server lock active: set <code>OFFICER_PASSWORD</code> in server
                environment variables to enable officer sign-in.
              </div>
            )}

            <div>
              <label
                htmlFor="officerPasswordInput"
                className="text-xs text-white/80 block mb-1"
              >
                Officer Passcode
              </label>
              <input
                id="officerPasswordInput"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter server-configured officer passcode"
                className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#1E293B] border border-white/20 text-white text-xs focus:outline-none focus:border-teal-400"
              />
              {errorMsg && (
                <div className="text-xs text-rose-400 mt-1.5">{errorMsg}</div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || !password}
                className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#007791] hover:bg-[#0088A8] disabled:opacity-60 text-xs font-bold text-white"
              >
                {loading ? "Verifying..." : "Unlock Portal"}
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5 pr-8">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                <h3 id="officerModalHeading" className="text-sm font-bold text-white">
                  FDO Officer Console • Verified
                </h3>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="text-xs text-rose-300 hover:underline"
              >
                Log Out
              </button>
            </div>

            <div className="p-3 rounded-xl bg-[#1E293B] border border-white/10 space-y-2">
              <div className="text-xs font-bold text-white flex items-center justify-between">
                <span>Harbour Alert Override:</span>
                <span className="text-[11px] text-amber-300">
                  {HARBOURS[activeHarbourId].nameEn}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => void handleSetAdvisory("GREEN")}
                  className="min-h-[34px] p-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 font-bold"
                >
                  GREEN
                </button>
                <button
                  type="button"
                  onClick={() => void handleSetAdvisory("YELLOW")}
                  className="min-h-[34px] p-1.5 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-200 font-bold"
                >
                  YELLOW
                </button>
                <button
                  type="button"
                  onClick={() => void handleSetAdvisory("RED")}
                  className="min-h-[34px] p-1.5 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-200 font-bold"
                >
                  RED
                </button>
                <button
                  type="button"
                  onClick={() => void handleSetAdvisory(null)}
                  className="min-h-[34px] p-1.5 rounded-lg bg-white/10 border border-white/20 text-white/85 font-semibold"
                >
                  Clear
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold text-white/85">
                Draft Relief Tickets ({session.tickets.length}):
              </div>
              <div className="max-h-52 overflow-y-auto space-y-2 pr-1">
                {session.tickets.map((t) => (
                  <div
                    key={t.id}
                    className="p-2.5 rounded-xl bg-black/35 border border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <div className="font-mono font-bold text-teal-300">{t.id}</div>
                      <div className="text-[11px] text-white/60">
                        {HARBOURS[t.harbourId].shortName} • {t.stage}
                      </div>
                    </div>
                    <select
                      aria-label={`Stage for ${t.id}`}
                      value={t.stage}
                      onChange={(e) =>
                        void handleAdvanceTicket(t, e.target.value as TicketStage)
                      }
                      className="px-2 py-1 rounded-lg bg-[#1E293B] border border-white/15 text-xs text-white"
                    >
                      <option value="DRAFTED">DRAFTED</option>
                      <option value="FIELD_VISIT">FIELD_VISIT</option>
                      <option value="FDO_REVIEW">FDO_REVIEW</option>
                      <option value="DBT_CREDIT">DBT_CREDIT</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[38px] px-4 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs text-white font-medium"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
