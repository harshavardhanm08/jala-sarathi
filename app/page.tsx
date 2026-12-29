'use client';

import { useEffect, useRef, useState } from 'react';
import { ActivitySection } from '../components/ActivitySection';
import { AnswerCard, type AnswerPayload } from '../components/AnswerCard';
import { HeroSection } from '../components/HeroSection';
import { SpecialistsGrid } from '../components/SpecialistsGrid';
import { TicketsAndOfficer, type OfficerState } from '../components/TicketsAndOfficer';
import { VoiceSection } from '../components/VoiceSection';
import { detectLanguage } from '../lib/core';
import type {
  ActivityEntry,
  GovernanceResponse,
  Intent,
  Language,
  MarineResponse,
  MarketResponse,
  SchemeInput,
  Ticket,
} from '../lib/types';

const SAMPLES: Record<Language, string[]> = {
  Tenglish: [
    'Repu samudram ki vellacha?',
    'Ee roju vanjaram rate entha?',
    'Ban time lo dabbulu vastaya? Nenu eligible na?',
  ],
  Telugu: [
    'రేపు సముద్రంలోకి వెళ్లవచ్చా?',
    'ఈరోజు వంజరం ధర ఎంత?',
    'పథకం డబ్బులు వస్తాయా? నేను అర్హుడినా?',
  ],
  English: [
    'Can I go to sea tomorrow?',
    'What is vanjaram price today?',
    'Will I get scheme money during ban?',
  ],
};

const UI_COPY: Record<Language, { ready: string; placeholder: string }> = {
  Tenglish: {
    ready: 'Ready anna. Mic tap cheyandi leda Tenglish lo type cheyandi.',
    placeholder: 'Tenglish lo type cheyandi: Repu samudram ki vellacha?',
  },
  Telugu: {
    ready: 'సిద్ధం. మైక్ నొక్కండి లేదా తెలుగులో టైప్ చేయండి.',
    placeholder: 'తెలుగులో టైప్ చేయండి: రేపు సముద్రంలోకి వెళ్లవచ్చా?',
  },
  English: {
    ready: 'Ready. Tap mic or type in English.',
    placeholder: 'Type in English: Can I go to sea tomorrow?',
  },
};

interface BrowserSpeechRecognitionEvent {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  onstart: (() => void) | null;
  onresult: ((e: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => BrowserSpeechRecognition;

function buildMarineVoiceText(d: MarineResponse, lang: Language): string {
  if (lang === 'Telugu') {
    const levelText =
      d.level === 'GREEN'
        ? 'మీ ప్రయాణ సమయంలో సంబంధిత హెచ్చరిక కనిపించలేదు. అయినా గ్రీన్ అంటే పూర్తి భద్రత హామీ కాదు.'
        : d.level === 'YELLOW'
          ? 'జాగ్రత్త అవసరం. అధికారిక హెచ్చరిక చూడండి.'
          : 'తీవ్ర పరిస్థితులు ఉన్నాయి. సముద్రంలోకి వెళ్లకండి.';
    return `${d.harbour.name}. ${levelText} గాలి గంటకు ${d.departure.wind} కిలోమీటర్లు, అలలు ${d.departure.wave} మీటర్లు. IMD, INCOIS హెచ్చరికలే తుది నిర్ణయం.`;
  }
  if (lang === 'Tenglish') {
    const levelText =
      d.level === 'GREEN'
        ? 'Mee trip time lo warning emi kanipinchaledu anna. Kani Green ante safety guarantee kadu.'
        : d.level === 'YELLOW'
          ? 'Jagratha anna, official warning chudandi.'
          : 'Severe conditions unnayi anna, samudram loki vellakandi.';
    return `${d.harbour.name}. ${levelText} Wind ${d.departure.wind} km/h, waves ${d.departure.wave} metres. IMD, INCOIS warning vaste adhe final.`;
  }
  return `${d.harbour.name}. ${d.label}. Wind ${d.departure.wind} kilometres per hour, waves ${d.departure.wave} metres. ${d.advice}`;
}

function buildMarketVoiceText(d: MarketResponse, lang: Language): string {
  if (lang === 'Telugu') {
    return `${d.item.name} సూచన ధర కిలోకు ${d.item.price} రూపాయలు. ఇది నమూనా డేటా మాత్రమే, అసలు హార్బర్ ధర నిర్ధారించుకోండి.`;
  }
  if (lang === 'Tenglish') {
    return `${d.item.name} reference price kilo ki ${d.item.price} rupees anna. Idhi simulated demo data matrame, real harbour price confirm chesukondi.`;
  }
  return `${d.item.name} reference price is ${d.item.price} rupees per kg. This is simulated demo data only.`;
}

function buildGovernanceVoiceText(d: GovernanceResponse, lang: Language): string {
  if (lang === 'Telugu') {
    return `మత్స్యకారుల సేవలో. మీ వివరాలు ప్రాథమికంగా ${
      d.missing.length === 0 ? 'ప్రచురించిన షరతులకు సరిపోతున్నాయి' : 'ఇంకా నిర్ధారణ అవసరం'
    }. తుది నిర్ణయం మత్స్య శాఖదే.`;
  }
  if (lang === 'Tenglish') {
    return `Matsyakarula Sevalo. Mee details preliminary ga ${
      d.missing.length === 0 ? 'published conditions ki match avutunnayi anna' : 'inka confirmation kavali anna'
    }. Final decision Fisheries Department dhe.`;
  }
  return `Matsyakarula Sevalo. Your information ${d.outcome}. Final decision is by the Fisheries Department.`;
}

export default function Home() {
  const [harbour, setHarbour] = useState('visakhapatnam');
  const [departure, setDeparture] = useState('');
  const [ret, setRet] = useState('');
  const [language, setLanguage] = useState<Language>('Tenglish');
  const [query, setQuery] = useState('');
  const [answer, setAnswer] = useState<AnswerPayload | null>(null);
  const [status, setStatus] = useState(UI_COPY.Tenglish.ready);
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [online, setOnline] = useState(true);
  const [sarvamVoice, setSarvamVoice] = useState(false);
  const [dateLabel, setDateLabel] = useState('');
  const [offer, setOffer] = useState('');
  const [fish, setFish] = useState('vanjaram');
  const [scheme, setScheme] = useState<SchemeInput>({
    role: 'crew',
    verifiedList: 'yes',
    rationCard: 'yes',
    bankActive: 'yes',
  });
  const [ticketId, setTicketId] = useState('');
  const [ticketResult, setTicketResult] = useState<{ ticket?: Ticket; error?: string } | null>(
    null
  );
  const [activity, setActivity] = useState<ActivityEntry[]>([]);
  const [answersToday, setAnswersToday] = useState(0);
  const [officer, setOfficer] = useState<OfficerState>({
    user: 'officer',
    password: '',
    tickets: [],
    msg: '',
  });
  const recRef = useRef<BrowserSpeechRecognition | null>(null);
  const mediaRef = useRef<MediaRecorder | null>(null);

  useEffect(() => {
    setDateLabel(new Date().toLocaleDateString('en-IN'));
    try {
      const key = 'jala-answers-' + new Date().toISOString().slice(0, 10);
      setAnswersToday(Number(localStorage.getItem(key) || 0));
    } catch {
      // Ignore storage failures in restricted contexts
    }

    fetch('/api/health')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { demoMode?: boolean } | null) => {
        if (d && d.demoMode === false) setSarvamVoice(true);
      })
      .catch(() => {});

    setOnline(navigator.onLine);
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  function chooseLanguage(next: Language) {
    setLanguage(next);
    setStatus(UI_COPY[next].ready);
  }

  function recordActivity(
    intent: Intent,
    lang: Language,
    label: ActivityEntry['label'],
    started: number
  ) {
    const specialist =
      intent === 'marine'
        ? 'Marine Intelligence'
        : intent === 'market'
          ? 'Market Intelligence'
          : 'Fisheries Governance';
    const latency = Math.max(1, Math.round(performance.now() - started));
    setActivity((prev) =>
      [
        {
          intent,
          specialist,
          lang,
          label,
          latency,
          at: new Date().toLocaleTimeString('en-IN'),
        },
        ...prev,
      ].slice(0, 5)
    );
    try {
      const key = 'jala-answers-' + new Date().toISOString().slice(0, 10);
      const nextCount = Number(localStorage.getItem(key) || 0) + 1;
      localStorage.setItem(key, String(nextCount));
      setAnswersToday(nextCount);
    } catch {
      // Ignore storage failures
    }
  }

  function browserSpeak(text: string, lang: Language) {
    try {
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang === 'English' ? 'en-IN' : 'te-IN';
      speechSynthesis.cancel();
      speechSynthesis.speak(utter);
    } catch {
      // SpeechSynthesis unavailable
    }
  }

  function speak(text: string, lang: Language) {
    if (!sarvamVoice) {
      browserSpeak(text, lang);
      return;
    }
    fetch('/api/voice/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text,
        language: lang === 'English' ? 'en-IN' : 'te-IN',
      }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { audio?: string } | null) => {
        if (d?.audio) {
          new Audio('data:audio/wav;base64,' + d.audio)
            .play()
            .catch(() => browserSpeak(text, lang));
        } else {
          browserSpeak(text, lang);
        }
      })
      .catch(() => browserSpeak(text, lang));
  }

  async function ask(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    const lang = detectLanguage(q);
    setLanguage(lang);
    setQuery(q);
    setStatus('Checking…');
    setBusy(true);
    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: q }),
      });
      const data = (await res.json()) as { intent?: Intent; error?: string };
      if (!res.ok) throw new Error(data.error || 'Could not process question.');
      if (data.intent === 'market') return await runMarket(q, lang, true, true);
      if (data.intent === 'governance') return await runGovernance(false, lang, true);
      return await runMarine(lang, true);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Unable to check right now.');
    } finally {
      setBusy(false);
    }
  }

  async function runMarine(lang = language, fromAsk = false) {
    if (!fromAsk && busy) return;
    const started = performance.now();
    if (!fromAsk) {
      setStatus('Checking marine advisory…');
      setBusy(true);
    }
    try {
      const params = new URLSearchParams({ harbour, departure, return: ret });
      const res = await fetch('/api/marine?' + params.toString());
      const data = (await res.json()) as MarineResponse & { error?: string };
      if (!res.ok) throw new Error(data.error || 'Marine advisory unavailable.');
      const voiceText = buildMarineVoiceText(data, lang);
      setAnswer({
        type: 'marine',
        specialist: 'Marine Intelligence Specialist',
        voiceText,
        displayLanguage: lang,
        ...data,
      });
      setStatus('Marine advisory ready.');
      recordActivity('marine', lang, data.label, started);
      speak(voiceText, lang);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Marine advisory unavailable.');
    } finally {
      if (!fromAsk) setBusy(false);
    }
  }

  async function runMarket(q = '', lang = language, fromAsk = false, queryMode = false) {
    if (!fromAsk && busy) return;
    const started = performance.now();
    if (!fromAsk) {
      setStatus('Checking fish reference price…');
      setBusy(true);
    }
    try {
      const params = new URLSearchParams({
        fish: q || fish,
        offer: offer.trim(),
      });
      if (queryMode) params.set('mode', 'query');
      const res = await fetch('/api/market?' + params.toString());
      const data = (await res.json()) as MarketResponse & { error?: string };
      if (!res.ok) throw new Error(data.error || 'Price lookup unavailable.');
      const voiceText = buildMarketVoiceText(data, lang);
      setAnswer({
        type: 'market',
        specialist: 'Market Intelligence Specialist',
        voiceText,
        displayLanguage: lang,
        ...data,
      });
      setStatus('Fish reference price ready. Demo data.');
      recordActivity('market', lang, data.label, started);
      speak(voiceText, lang);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Price lookup unavailable.');
    } finally {
      if (!fromAsk) setBusy(false);
    }
  }

  async function runGovernance(createTicket: boolean, lang = language, fromAsk = false) {
    if (!fromAsk && busy) return;
    const started = performance.now();
    if (!fromAsk) {
      setStatus(createTicket ? 'Creating draft ticket…' : 'Checking scheme guidance…');
      setBusy(true);
    }
    try {
      const res = await fetch('/api/governance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...scheme, harbour, createTicket }),
      });
      const data = (await res.json()) as GovernanceResponse & { error?: string };
      if (!res.ok) throw new Error(data.error || 'Scheme check unavailable.');
      const voiceText = buildGovernanceVoiceText(data, lang);
      setAnswer({
        type: 'governance',
        specialist: 'Fisheries Governance Specialist',
        voiceText,
        displayLanguage: lang,
        ...data,
      });
      setStatus(
        createTicket ? 'Draft ticket created for officer review.' : 'Preliminary scheme check ready.'
      );
      recordActivity('governance', lang, data.label, started);
      speak(voiceText, lang);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Scheme check unavailable.');
    } finally {
      if (!fromAsk) setBusy(false);
    }
  }

  function startBrowserSpeech() {
    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const SR = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SR) {
      setStatus(
        'Demo mode: browser voice input unavailable here. Type in Telugu/Tenglish/English or tap a sample question.'
      );
      return;
    }
    const rec = new SR();
    recRef.current = rec;
    rec.lang = language === 'English' ? 'en-IN' : 'te-IN';
    rec.interimResults = false;
    rec.onstart = () => {
      setListening(true);
      setStatus('Listening… speak now. Tap mic again to stop.');
    };
    rec.onresult = (e) => {
      const transcript = e.results[0]?.[0]?.transcript ?? '';
      if (transcript) {
        setQuery(transcript);
        void ask(transcript);
      }
    };
    rec.onerror = () => {
      setListening(false);
      setStatus('Mic could not hear clearly. Try again or type your question.');
    };
    rec.onend = () => setListening(false);
    try {
      rec.start();
    } catch {
      setListening(false);
      setStatus('Mic could not start. Please type or tap a sample question.');
    }
  }

  async function handleMicClick() {
    if (listening) {
      recRef.current?.stop();
      if (mediaRef.current && mediaRef.current.state === 'recording') {
        mediaRef.current.stop();
      }
      setListening(false);
      setStatus('Stopped listening.');
      return;
    }

    if (sarvamVoice && typeof MediaRecorder !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const recorder = new MediaRecorder(stream);
        const chunks: Blob[] = [];
        mediaRef.current = recorder;
        recorder.ondataavailable = (ev) => {
          if (ev.data.size > 0) chunks.push(ev.data);
        };
        recorder.onstop = async () => {
          stream.getTracks().forEach((t) => t.stop());
          setListening(false);
          const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
          if (blob.size === 0) return;
          setStatus('Transcribing voice…');
          const form = new FormData();
          form.append('audio', new File([blob], 'voice.webm', { type: blob.type }));
          form.append('language', language === 'English' ? 'en-IN' : 'te-IN');
          try {
            const res = await fetch('/api/voice/stt', { method: 'POST', body: form });
            const d = (await res.json()) as { transcript?: string; error?: string };
            if (res.ok && d.transcript) {
              setQuery(d.transcript);
              await ask(d.transcript);
              return;
            }
          } catch {
            // Fall through to status message
          }
          setStatus('Could not transcribe audio. Please type or tap a sample question.');
        };
        setListening(true);
        setStatus('Listening (Sarvam)… tap mic again to finish.');
        recorder.start();
        return;
      } catch {
        // Fallback to browser SpeechRecognition if mic/MediaRecorder fails
      }
    }

    startBrowserSpeech();
  }

  async function trackTicket() {
    const id = ticketId.trim();
    if (!id) {
      setTicketResult({ error: 'Enter a ticket ID such as JS-XXXXXX.' });
      return;
    }
    try {
      const res = await fetch('/api/tickets?id=' + encodeURIComponent(id));
      const data = (await res.json()) as { ticket?: Ticket; error?: string };
      setTicketResult(data);
    } catch {
      setTicketResult({ error: 'Unable to reach ticket store right now.' });
    }
  }

  async function officerLogin() {
    try {
      const res = await fetch('/api/officer', {
        headers: {
          'x-officer-user': officer.user,
          'x-officer-password': officer.password,
        },
      });
      const data = (await res.json()) as { tickets?: Ticket[]; error?: string };
      if (res.ok) {
        const list = data.tickets ?? [];
        setOfficer({
          ...officer,
          tickets: list,
          msg: list.length === 0 ? 'Signed in. No draft tickets in store yet.' : `Loaded ${list.length} ticket(s).`,
        });
      } else {
        setOfficer({ ...officer, tickets: [], msg: data.error || 'Officer login failed.' });
      }
    } catch {
      setOfficer({ ...officer, msg: 'Unable to reach officer endpoint.' });
    }
  }

  async function officerVerify(id: string) {
    try {
      const res = await fetch('/api/officer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-officer-user': officer.user,
          'x-officer-password': officer.password,
        },
        body: JSON.stringify({ id, status: 'Verified by officer' }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setOfficer({ ...officer, msg: data.error || 'Failed to update ticket.' });
        return;
      }
      await officerLogin();
    } catch {
      setOfficer({ ...officer, msg: 'Unable to update ticket right now.' });
    }
  }

  return (
    <main>
      <HeroSection
        online={online}
        dateLabel={dateLabel}
        language={language}
        onSelectLanguage={chooseLanguage}
        harbour={harbour}
        onHarbourChange={setHarbour}
        departure={departure}
        onDepartureChange={setDeparture}
        ret={ret}
        onReturnChange={setRet}
      />

      <VoiceSection
        listening={listening}
        busy={busy}
        status={status}
        language={language}
        samples={SAMPLES[language]}
        placeholder={UI_COPY[language].placeholder}
        query={query}
        onQueryChange={setQuery}
        onMicClick={handleMicClick}
        onAsk={ask}
      />

      {answer && <AnswerCard answer={answer} onHearAgain={speak} />}

      <ActivitySection activity={activity} answersToday={answersToday} online={online} />

      <SpecialistsGrid
        busy={busy}
        fish={fish}
        onFishChange={setFish}
        offer={offer}
        onOfferChange={setOffer}
        scheme={scheme}
        onSchemeChange={setScheme}
        onCheckMarine={() => void runMarine()}
        onCheckMarket={() => void runMarket()}
        onCheckGovernance={(create) => void runGovernance(create)}
      />

      <TicketsAndOfficer
        ticketId={ticketId}
        onTicketIdChange={setTicketId}
        ticketResult={ticketResult}
        onTrackTicket={() => void trackTicket()}
        officer={officer}
        onOfficerChange={setOfficer}
        onOfficerLogin={() => void officerLogin()}
        onOfficerVerify={(id) => void officerVerify(id)}
      />

      <footer>
        <p>
          <b>Jala Sarathi</b> · Keyboard Smashers AG-116 · AGENTRON Hackathon 2K26 prototype, not an
          official government website.
        </p>
        <p>
          Advisory only. Official IMD/INCOIS warnings override every answer. In emergency, contact
          official services / Indian Coast Guard. No Aadhaar, bank details or raw voice stored.
        </p>
        <p>Data labels show source and retrieval time on every answer.</p>
      </footer>
    </main>
  );
}
