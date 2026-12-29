"use client";

import { useCallback, useEffect, useState } from "react";
import { HARBOUR_ORDER } from "@/lib/harbours";
import { UI_STRINGS } from "@/lib/i18n";
import type {
  AskResponse,
  ConversationTurn,
  GovernanceChecklistInput,
  GovernanceResponse,
  HarbourId,
  LanguageCode,
  MarineForecastResponse,
  MarketResponse,
  PendingVoiceIntent,
  PipelineTrace,
  ReliefTicket,
  SpecialistId,
} from "@/types/jala-sarathi";

export interface TranscriptEntry {
  id: string;
  role: "user" | "agent";
  text: string;
  specialist?: SpecialistId;
}

const HISTORY_STORAGE_KEY = "jala-sarathi-history-v1";

function getInitialIstWindow(): { dep: string; ret: string } {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Kolkata",
    }).formatToParts(new Date());
    const h = Number(parts.find((p) => p.type === "hour")?.value ?? "5");
    const m = Number(parts.find((p) => p.type === "minute")?.value ?? "0");
    const depH = Number.isFinite(h) ? h % 24 : 5;
    const depM = Number.isFinite(m) ? m % 60 : 0;
    const retH = (depH + 6) % 24;
    return {
      dep: `${String(depH).padStart(2, "0")}:${String(depM).padStart(2, "0")}`,
      ret: `${String(retH).padStart(2, "0")}:${String(depM).padStart(2, "0")}`,
    };
  } catch {
    return { dep: "05:00", ret: "11:00" };
  }
}

export function useJalaSarathi() {
  const [language, setLanguage] = useState<LanguageCode>("te");
  const [harbourId, setHarbourId] = useState<HarbourId>("visakhapatnam");
  const [activeSpecialist, setActiveSpecialist] = useState<SpecialistId>("marine");

  const initialTimes = getInitialIstWindow();
  const [departureTime, setDepartureTime] = useState(initialTimes.dep);
  const [returnTime, setReturnTime] = useState(initialTimes.ret);

  const [marineMap, setMarineMap] = useState<
    Partial<Record<HarbourId, MarineForecastResponse>>
  >({});
  const [marketData, setMarketData] = useState<MarketResponse | null>(null);
  const [selectedFishId, setSelectedFishId] = useState("vanjaram");
  const [governanceData, setGovernanceData] = useState<GovernanceResponse | null>(null);
  const [checklist, setChecklist] = useState<GovernanceChecklistInput>({
    hasRegisteredCraft: true,
    hasFisherIdCard: true,
    noConcurrentPension: true,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastVoiceReply, setLastVoiceReply] = useState<string>("");
  const [pendingIntent, setPendingIntent] = useState<PendingVoiceIntent | undefined>(
    undefined,
  );
  const [pipeline, setPipeline] = useState<PipelineTrace>({
    languageLabel: "తెలుగు / Te",
    intentLabel: "Marine Safety",
    specialistLabel: "Marine Desk",
    sourceLabel: "Open-Meteo + IMD/INCOIS",
  });
  const [followUps, setFollowUps] = useState<AskResponse["followUps"]>([]);
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([
    {
      id: "init-user",
      role: "user",
      text: UI_STRINGS.te.samples.marine.query,
    },
    {
      id: "init-agent",
      role: "agent",
      specialist: "marine",
      text: "విశాఖపట్నం వద్ద గ్రీన్ స్థాయి (హెచ్చరికలు కనుగొనబడలేదు). గ్రీన్ అంటే సంపూర్ణ భద్రత అని కాదు — IMD/INCOIS అధికారిక హెచ్చరికలే తుది.",
    },
  ]);
  const [history, setHistory] = useState<ConversationTurn[]>([]);

  const [activeTicket, setActiveTicket] = useState<ReliefTicket | null>(null);
  const [ticketError, setTicketError] = useState<string | null>(null);
  const [ticketLoading, setTicketLoading] = useState(false);
  const [backendStatus, setBackendStatus] = useState<{
    connected: boolean;
    demoMode: boolean;
    voiceMode: string;
    sarvamConfigured: boolean;
    geminiConfigured: boolean;
    officerPortalConfigured: boolean;
  }>({
    connected: false,
    demoMode: true,
    voiceMode: "browser-fallback",
    sarvamConfigured: false,
    geminiConfigured: false,
    officerPortalConfigured: false,
  });

  // Hydrate persisted localStorage conversation history (non-PII only)
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(HISTORY_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ConversationTurn[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          const recent = parsed.slice(-24);
          setHistory(recent);
          setTranscript(
            recent.slice(-8).map((t) => ({
              id: t.id,
              role: t.role,
              text: t.text,
              specialist: t.specialist,
            })),
          );
        }
      }
    } catch {
      // Ignore storage read errors
    }
  }, []);

  const appendHistory = useCallback((turns: ConversationTurn[]) => {
    setHistory((prev) => {
      const next = [...prev, ...turns].slice(-30);
      try {
        window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    try {
      window.localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // Ignore storage remove errors
    }
    setTranscript([
      {
        id: `reset-${Date.now()}`,
        role: "agent",
        specialist: "marine",
        text: UI_STRINGS[language].companionReady,
      },
    ]);
  }, [language]);

  const fetchMarineForHarbour = useCallback(
    async (targetHarbour: HarbourId, dep = departureTime, ret = returnTime) => {
      try {
        const res = await fetch(
          `/api/marine?harbour=${encodeURIComponent(targetHarbour)}&departure=${encodeURIComponent(dep)}&returnTime=${encodeURIComponent(ret)}`,
        );
        if (!res.ok) return null;
        const data = (await res.json()) as MarineForecastResponse;
        setMarineMap((prev) => ({ ...prev, [targetHarbour]: data }));
        return data;
      } catch {
        return null;
      }
    },
    [departureTime, returnTime],
  );

  const fetchMarket = useCallback(
    async (targetHarbour: HarbourId, fish = selectedFishId, offer?: number) => {
      try {
        const offerParam =
          typeof offer === "number" && Number.isFinite(offer) && offer > 0
            ? `&offer=${encodeURIComponent(String(offer))}`
            : "";
        const res = await fetch(
          `/api/market?harbour=${encodeURIComponent(targetHarbour)}&fish=${encodeURIComponent(fish)}${offerParam}`,
        );
        if (!res.ok) return null;
        const data = (await res.json()) as MarketResponse;
        setMarketData(data);
        return data;
      } catch {
        return null;
      }
    },
    [selectedFishId],
  );

  const fetchGovernance = useCallback(async (input: GovernanceChecklistInput) => {
    try {
      const res = await fetch("/api/governance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!res.ok) return null;
      const data = (await res.json()) as GovernanceResponse;
      setGovernanceData(data);
      return data;
    } catch {
      return null;
    }
  }, []);

  const refreshAllHarbours = useCallback(async () => {
    await Promise.all(HARBOUR_ORDER.map((id) => fetchMarineForHarbour(id)));
  }, [fetchMarineForHarbour]);

  useEffect(() => {
    void refreshAllHarbours();
    void fetchMarket("visakhapatnam", "vanjaram");
    void fetchGovernance({
      hasRegisteredCraft: true,
      hasFisherIdCard: true,
      noConcurrentPension: true,
    });
    void (async () => {
      try {
        const [healthRes, ticketRes] = await Promise.all([
          fetch("/api/health"),
          fetch("/api/tickets?id=JS-AP-2026-8491"),
        ]);
        if (healthRes.ok) {
          const health = (await healthRes.json()) as {
            ok?: boolean;
            demoMode?: boolean;
            voiceMode?: string;
            sarvamConfigured?: boolean;
            geminiConfigured?: boolean;
            officerPortalConfigured?: boolean;
          };
          setBackendStatus({
            connected: Boolean(health.ok),
            demoMode: health.demoMode !== false,
            voiceMode: health.voiceMode ?? "browser-fallback",
            sarvamConfigured: Boolean(health.sarvamConfigured),
            geminiConfigured: Boolean(health.geminiConfigured),
            officerPortalConfigured: Boolean(health.officerPortalConfigured),
          });
        }
        if (ticketRes.ok) {
          const data = (await ticketRes.json()) as { ticket: ReliefTicket };
          setActiveTicket(data.ticket);
        }
      } catch {
        setBackendStatus((prev) => ({ ...prev, connected: false }));
      }
    })();
  }, [fetchGovernance, fetchMarket, refreshAllHarbours]);

  const askQuestion = useCallback(
    async (query: string, overrideLang?: LanguageCode): Promise<AskResponse | null> => {
      const trimmed = query.trim();
      if (trimmed.length < 2) return null;

      const effectiveLang = overrideLang ?? language;
      setIsLoading(true);
      setErrorMessage(null);

      const userTurnId = `u-${Date.now()}`;
      setTranscript((prev) => [
        ...prev.slice(-8),
        {
          id: userTurnId,
          role: "user",
          text: trimmed,
        },
      ]);

      try {
        const res = await fetch("/api/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query: trimmed,
            language: effectiveLang,
            harbourId,
            departureTime,
            returnTime,
            fishId: selectedFishId,
            pendingIntent,
            history: history.slice(-8).map((h) => ({
              role: h.role,
              text: h.text,
              specialist: h.specialist,
              harbourId: h.harbourId,
            })),
          }),
        });

        if (!res.ok) {
          const err = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(err.error ?? "Unable to reach Jala Sarathi backend.");
        }

        const data = (await res.json()) as AskResponse;
        setActiveSpecialist(data.specialist);
        setHarbourId(data.harbourId);
        setPipeline(data.pipeline);
        setFollowUps(data.followUps);
        setLastVoiceReply(data.voiceText);
        setPendingIntent(data.nextPendingIntent);

        if (data.createdTicket) {
          setActiveTicket(data.createdTicket);
        } else if (data.trackedTicket) {
          setActiveTicket(data.trackedTicket);
        }

        if (data.marineData) {
          setMarineMap((prev) => ({
            ...prev,
            [data.harbourId]: data.marineData,
          }));
        }
        if (data.marketData) {
          setMarketData(data.marketData);
        }
        if (data.governanceData) {
          setGovernanceData(data.governanceData);
        }

        const agentTurnId = `a-${Date.now()}`;
        setTranscript((prev) => [
          ...prev.slice(-8),
          {
            id: agentTurnId,
            role: "agent",
            specialist: data.specialist,
            text: data.replyText,
          },
        ]);

        const nowIso = new Date().toISOString();
        appendHistory([
          {
            id: userTurnId,
            role: "user",
            text: trimmed,
            harbourId: data.harbourId,
            timestampIso: nowIso,
          },
          {
            id: agentTurnId,
            role: "agent",
            text: data.replyText,
            specialist: data.specialist,
            harbourId: data.harbourId,
            dataLabel: data.dataLabel,
            ticketId: data.createdTicket?.id ?? data.trackedTicket?.id,
            timestampIso: data.answeredAtIso || nowIso,
          },
        ]);

        return data;
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "Network error while asking Jala Sarathi.";
        setErrorMessage(msg);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [
      appendHistory,
      departureTime,
      harbourId,
      history,
      language,
      pendingIntent,
      returnTime,
      selectedFishId,
    ],
  );

  const changeLanguage = useCallback(
    (nextLang: LanguageCode) => {
      setLanguage(nextLang);
      const langLabel =
        nextLang === "te"
          ? "తెలుగు / Te"
          : nextLang === "teng"
            ? "Tenglish"
            : "English";
      setPipeline((prev) => ({ ...prev, languageLabel: langLabel }));

      const activeMarine = marineMap[harbourId];
      if (activeSpecialist === "marine" && activeMarine) {
        setLastVoiceReply(activeMarine.summary[nextLang]);
      } else if (activeSpecialist === "governance" && governanceData) {
        setLastVoiceReply(governanceData.summary[nextLang]);
      }

      setTranscript((prev) => {
        if (prev.length === 2 && prev[0]?.id === "init-user" && prev[1]?.id === "init-agent") {
          return [
            {
              id: "init-user",
              role: "user",
              text: UI_STRINGS[nextLang].samples.marine.query,
            },
            {
              id: "init-agent",
              role: "agent",
              specialist: "marine",
              text: activeMarine?.summary[nextLang] ?? prev[1].text,
            },
          ];
        }
        return prev;
      });
    },
    [activeSpecialist, governanceData, harbourId, marineMap],
  );

  const selectHarbour = useCallback(
    async (nextHarbour: HarbourId): Promise<string | null> => {
      setHarbourId(nextHarbour);
      setActiveSpecialist("marine");
      setPipeline((prev) => ({
        ...prev,
        intentLabel: "Marine Safety",
        specialistLabel: "Marine Desk",
      }));
      const [fresh] = await Promise.all([
        fetchMarineForHarbour(nextHarbour),
        fetchMarket(nextHarbour, selectedFishId),
      ]);
      if (fresh) {
        const summary = fresh.summary[language];
        setLastVoiceReply(summary);
        setTranscript((prev) => [
          ...prev.slice(-8),
          {
            id: `a-harbour-${Date.now()}`,
            role: "agent",
            specialist: "marine",
            text: summary,
          },
        ]);
        return summary;
      }
      return null;
    },
    [fetchMarineForHarbour, fetchMarket, language, selectedFishId],
  );

  const createDraftTicket = useCallback(
    async (craftType: "traditional" | "motorized" | "mechanized" = "motorized") => {
      setTicketLoading(true);
      setTicketError(null);
      try {
        const res = await fetch("/api/tickets", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            harbourId,
            craftType,
            checklist,
          }),
        });
        const data = (await res.json()) as { ticket?: ReliefTicket; error?: string };
        if (!res.ok || !data.ticket) {
          throw new Error(data.error ?? "Failed to create draft ticket.");
        }
        setActiveTicket(data.ticket);
        return data.ticket;
      } catch (err) {
        setTicketError(
          err instanceof Error ? err.message : "Failed to create draft ticket.",
        );
        return null;
      } finally {
        setTicketLoading(false);
      }
    },
    [checklist, harbourId],
  );

  const trackTicket = useCallback(async (ticketId: string) => {
    const clean = ticketId.trim();
    if (!clean) return null;
    setTicketLoading(true);
    setTicketError(null);
    try {
      const res = await fetch(`/api/tickets?id=${encodeURIComponent(clean)}`);
      const data = (await res.json()) as { ticket?: ReliefTicket; error?: string };
      if (!res.ok || !data.ticket) {
        throw new Error(data.error ?? "Ticket not found.");
      }
      setActiveTicket(data.ticket);
      return data.ticket;
    } catch (err) {
      setTicketError(err instanceof Error ? err.message : "Ticket lookup failed.");
      return null;
    } finally {
      setTicketLoading(false);
    }
  }, []);

  const syncTicketFromOfficer = useCallback((updated: ReliefTicket) => {
    setActiveTicket(updated);
    setTicketError(null);
  }, []);

  const clearTranscript = useCallback(() => {
    setTranscript([
      {
        id: `reset-${Date.now()}`,
        role: "agent",
        specialist: "marine",
        text: UI_STRINGS[language].companionReady,
      },
    ]);
    setErrorMessage(null);
  }, [language]);

  return {
    language,
    changeLanguage,
    harbourId,
    selectHarbour,
    activeSpecialist,
    setActiveSpecialist,
    departureTime,
    setDepartureTime,
    returnTime,
    setReturnTime,
    marineMap,
    fetchMarineForHarbour,
    refreshAllHarbours,
    marketData,
    selectedFishId,
    setSelectedFishId,
    fetchMarket,
    governanceData,
    checklist,
    setChecklist,
    fetchGovernance,
    isLoading,
    errorMessage,
    lastVoiceReply,
    pipeline,
    followUps,
    transcript,
    history,
    clearHistory,
    askQuestion,
    clearTranscript,
    activeTicket,
    ticketError,
    ticketLoading,
    createDraftTicket,
    trackTicket,
    syncTicketFromOfficer,
    backendStatus,
  };
}
