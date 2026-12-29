"use client";

import { useEffect, useState } from "react";
import { AgentPipelineTrace } from "@/components/AgentPipelineTrace";
import { Footer } from "@/components/Footer";
import { HarbourDawnScene } from "@/components/HarbourDawnScene";
import { HarbourMapStrip } from "@/components/HarbourMapStrip";
import { HistorySection } from "@/components/HistorySection";
import { OfficerModal } from "@/components/OfficerModal";
import { SectionNav } from "@/components/SectionNav";
import { SosSection } from "@/components/SosSection";
import { SpecialistNotesPanel } from "@/components/SpecialistNotesPanel";
import { StatsAndSafety } from "@/components/StatsAndSafety";
import { TicketTracker } from "@/components/TicketTracker";
import { TopHeader } from "@/components/TopHeader";
import { VoiceCallCard } from "@/components/VoiceCallCard";
import { useJalaSarathi } from "@/hooks/useJalaSarathi";
import { useVoiceCall } from "@/hooks/useVoiceCall";
import type { NavSectionId } from "@/types/jala-sarathi";

export function JalaSarathiApp() {
  const js = useJalaSarathi();
  const voice = useVoiceCall(js.language, js.backendStatus.sarvamConfigured);
  const [officerOpen, setOfficerOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<NavSectionId>("voice");

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Ignore registration errors in dev/restricted environments
      });
    }
  }, []);

  const handleSubmitQuery = async (query: string) => {
    const res = await js.askQuestion(query);
    if (res?.voiceText) {
      void voice.speakText(res.voiceText);
    }
  };

  const handleToggleMic = () => {
    void voice.toggleListening((transcript) => {
      void handleSubmitQuery(transcript);
    });
  };

  const handleHearAgain = () => {
    const fallbackText =
      js.lastVoiceReply ||
      js.marineMap[js.harbourId]?.summary[js.language] ||
      "Jala Sarathi is ready.";
    void voice.speakText(fallbackText);
  };

  const handleEndCall = () => {
    voice.resetTimer();
    js.clearTranscript();
  };

  const handleSelectHarbour = async (id: Parameters<typeof js.selectHarbour>[0]) => {
    const summary = await js.selectHarbour(id);
    if (summary) {
      void voice.speakText(summary);
    }
  };

  const scrollToElement = (elementId: string) => {
    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleSelectSection = (section: NavSectionId) => {
    setActiveSection(section);
    if (section === "officer") {
      setOfficerOpen(true);
      return;
    }
    if (section === "voice") {
      scrollToElement("voice-section");
      return;
    }
    if (section === "weather") {
      js.setActiveSpecialist("marine");
      scrollToElement("weather-section");
      return;
    }
    if (section === "market") {
      js.setActiveSpecialist("market");
      scrollToElement("notes-section");
      return;
    }
    if (section === "scheme") {
      js.setActiveSpecialist("governance");
      scrollToElement("notes-section");
      return;
    }
    if (section === "ticket") {
      scrollToElement("ticket-tracker");
      return;
    }
    if (section === "sos") {
      js.setActiveSpecialist("sos");
      scrollToElement("sos-section");
      return;
    }
    if (section === "history") {
      scrollToElement("history-section");
    }
  };

  const handleTriggerSos = () => {
    setActiveSection("sos");
    void handleSubmitQuery("SOS stuck at sea");
    scrollToElement("sos-section");
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#F4F8F9] via-[#EEF5F7] to-[#E6F0F4] text-[#1E293B] overflow-x-hidden">
      <TopHeader
        language={js.language}
        onChangeLanguage={(nextLang) => {
          voice.stopSpeaking();
          js.changeLanguage(nextLang);
        }}
        onOpenOfficer={() => setOfficerOpen(true)}
        onTriggerSos={handleTriggerSos}
      />

      <SectionNav
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
      />

      <main className="flex-1 max-w-7xl mx-auto w-full p-3 sm:p-5 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section
          aria-label="Harbour status and agent pipeline"
          className="order-2 lg:order-1 lg:col-span-5 flex flex-col gap-4 min-w-0"
        >
          <HarbourDawnScene
            harbourId={js.harbourId}
            language={js.language}
            forecast={js.marineMap[js.harbourId]}
            vhfChimeEnabled={voice.vhfChimeEnabled}
            onToggleVhfChime={() =>
              voice.setVhfChimeEnabled(!voice.vhfChimeEnabled)
            }
          />
          <HarbourMapStrip
            activeHarbourId={js.harbourId}
            language={js.language}
            marineMap={js.marineMap}
            onSelectHarbour={(id) => void handleSelectHarbour(id)}
          />
          <AgentPipelineTrace
            language={js.language}
            pipeline={js.pipeline}
            isLoading={js.isLoading}
          />
        </section>

        <section
          id="voice-section"
          aria-label="Voice harbour companion"
          className="order-1 lg:order-2 lg:col-span-4 flex flex-col gap-4 min-w-0"
        >
          <VoiceCallCard
            language={js.language}
            activeSpecialist={js.activeSpecialist}
            transcript={js.transcript}
            followUps={js.followUps}
            isListening={voice.isListening}
            isSpeaking={voice.isSpeaking}
            isLoading={js.isLoading}
            callSeconds={voice.callSeconds}
            voiceNotice={voice.voiceNotice}
            errorMessage={js.errorMessage}
            onToggleMic={handleToggleMic}
            onHearAgain={handleHearAgain}
            onEndCall={handleEndCall}
            onSubmitQuery={(q) => void handleSubmitQuery(q)}
          />
        </section>

        <section
          id="notes-section"
          aria-label="Specialist live call notes"
          className="order-3 lg:col-span-3 flex flex-col gap-4 min-w-0"
        >
          <SpecialistNotesPanel
            language={js.language}
            harbourId={js.harbourId}
            activeSpecialist={js.activeSpecialist}
            onSelectSpecialist={js.setActiveSpecialist}
            forecast={js.marineMap[js.harbourId]}
            departureTime={js.departureTime}
            returnTime={js.returnTime}
            onChangeDeparture={(val) => {
              js.setDepartureTime(val);
              void js.fetchMarineForHarbour(js.harbourId, val, js.returnTime);
            }}
            onChangeReturn={(val) => {
              js.setReturnTime(val);
              void js.fetchMarineForHarbour(js.harbourId, js.departureTime, val);
            }}
            marketData={js.marketData}
            selectedFishId={js.selectedFishId}
            onSelectFish={(fishId) => {
              js.setSelectedFishId(fishId);
              void js.fetchMarket(js.harbourId, fishId);
            }}
            onCompareOffer={(offerInr) => {
              void js.fetchMarket(js.harbourId, js.selectedFishId, offerInr);
            }}
            governanceData={js.governanceData}
            checklist={js.checklist}
            ticketLoading={js.ticketLoading}
            onChangeChecklist={(next) => {
              js.setChecklist(next);
              void js.fetchGovernance(next);
            }}
            onCreateTicket={() => {
              void js.createDraftTicket("motorized");
            }}
          />
        </section>
      </main>

      <section
        aria-label="Ticket tracker and architecture safety"
        className="max-w-7xl mx-auto w-full p-3 sm:p-5 lg:p-6 pt-0 grid grid-cols-1 md:grid-cols-12 gap-5"
      >
        <TicketTracker
          language={js.language}
          activeTicket={js.activeTicket}
          ticketLoading={js.ticketLoading}
          ticketError={js.ticketError}
          onTrackTicket={(id) => void js.trackTicket(id)}
        />
        <StatsAndSafety backendStatus={js.backendStatus} />
      </section>

      <section
        aria-label="SOS emergency guidance and conversation history"
        className="max-w-7xl mx-auto w-full p-3 sm:p-5 lg:p-6 pt-0 grid grid-cols-1 lg:grid-cols-12 gap-5"
      >
        <div className="lg:col-span-6">
          <SosSection
            language={js.language}
            sectionId="sos-section"
            onSpeakSos={() => void handleSubmitQuery("SOS stuck at sea")}
          />
        </div>
        <div className="lg:col-span-6">
          <HistorySection
            history={js.history}
            onClearHistory={js.clearHistory}
            onReplayText={(text) => void voice.speakText(text)}
          />
        </div>
      </section>

      <Footer />

      <OfficerModal
        isOpen={officerOpen}
        activeHarbourId={js.harbourId}
        onClose={() => setOfficerOpen(false)}
        onAdvisoryUpdated={() => void js.refreshAllHarbours()}
        onTicketUpdated={js.syncTicketFromOfficer}
      />
    </div>
  );
}
