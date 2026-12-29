"use client";

import { useCallback, useEffect, useState } from "react";
import { HARBOUR_ORDER } from "@/lib/harbours";
import { UI_STRINGS } from "@/lib/i18n";
import type {
  AskResponse,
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

export function useJalaSarathi() {
  const [language, setLanguage] = useState<LanguageCode>("te");
  const [harbourId, setHarbourId] = useState<HarbourId>("visakhapatnam");
  const [activeSpecialist, setActiveSpecialist] = useState<SpecialistId>("marine");

  const [departureTime, setDepartureTime] = useState("04:30");
  const [returnTime, setReturnTime] = useState("11:30");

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
      text: "విశాఖపట్నం వద్ద గ్రీన్ స్థాయి (హెచ్చరికలు కనుగొనబడలేదు). గాలి 11 నాట్లు, అలలు 1.1 మీ. గ్రీన్ అంటే సంపూర్ణ భద్రత అని కాదు — మధ్యాహ్నం 12:00 లోపు తిరిగి రండి.",
    },
  ]);

  const [activeTicket, setActiveTicket] = useState<ReliefTicket | null>(null);
  const [ticketError, setTicketError] = useState<string | null>(null);
  const [ticketLoading, setTicketLoading] = useState(false);
  const [backendStatus, setBackendStatus] = useState<{
    connected: boolean;
    sarvamConfigured: boolean;
    officerPortalConfigured: boolean;
  }>({
    connected: false,
    sarvamConfigured: false,
    officerPortalConfigured: false,
  });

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
    // Initial health & ticket load
    void (async () => {
      try {
        const [healthRes, ticketRes] = await Promise.all([
          fetch("/api/health"),
          fetch("/api/tickets?id=JS-AP-2026-8491"),
        ]);
        if (healthRes.ok) {
          const health = (await healthRes.json()) as {
            ok?: boolean;
            sarvamConfigured?: boolean;
            officerPortalConfigured?: boolean;
          };
          setBackendStatus({
            connected: Boolean(health.ok),
            sarvamConfigured: Boolean(health.sarvamConfigured),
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

      setTranscript((prev) => [
        ...prev.slice(-8),
        {
          id: `u-${Date.now()}`,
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

        setTranscript((prev) => [
          ...prev.slice(-8),
          {
            id: `a-${Date.now()}`,
            role: "agent",
            specialist: data.specialist,
            text: data.replyText,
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
    [departureTime, harbourId, language, pendingIntent, returnTime, selectedFishId],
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
        const summary = activeMarine.summary[nextLang];
        setLastVoiceReply(summary);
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
    askQuestion,
    clearTranscript,
    activeTicket,
    ticketError,
    ticketLoading,
    createDraftTicket,
    trackTicket,
    backendStatus,
  };
}
