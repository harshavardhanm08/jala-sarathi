import type { LanguageCode } from "@/types/jala-sarathi";

export interface LocalizedStrings {
  tagline: string;
  subtitleTeam: string;
  officerBtn: string;
  companionReady: string;
  companionListening: string;
  companionThinking: string;
  companionSpeaking: string;
  audioLinkConnected: string;
  userLabel: string;
  agentLabel: string;
  typedPlaceholder: string;
  askBtn: string;
  hearAgain: string;
  endCall: string;
  tapToSpeak: string;
  followUpHeading: string;
  mapStripHeading: string;
  mapStripHint: string;
  pipelineHeading: string;
  callNotesTitle: string;
  samplesHeading: string;
  samples: {
    marine: { label: string; query: string };
    market: { label: string; query: string };
    governance: { label: string; query: string };
  };
  marineLabels: {
    title: string;
    wind: string;
    wave: string;
    tide: string;
    rain: string;
    departure: string;
    returnTime: string;
    scheduleHeading: string;
  };
  marketLabels: {
    title: string;
    demoBanner: string;
    selectFish: string;
    modalPrice: string;
    offerLabel: string;
    offerPlaceholder: string;
    compareBtn: string;
  };
  govLabels: {
    title: string;
    banInfo: string;
    checklistHeading: string;
    docsHeading: string;
    zeroPii: string;
    createTicketBtn: string;
  };
  trackerLabels: {
    title: string;
    placeholder: string;
    trackBtn: string;
  };
}

export const UI_STRINGS: Record<LanguageCode, LocalizedStrings> = {
  te: {
    tagline: "ఈరోజు సముద్రానికి వెళ్లవచ్చా? మాటతో అడగండి.",
    subtitleTeam: "Track 02 Fisheries • Team Keyboard Smashers AG-116",
    officerBtn: "అధికారి పోర్టల్",
    companionReady: "సిద్ధం అన్నా! మీ ప్రశ్న అడగండి...",
    companionListening: "వింటున్నాను... స్పష్టంగా మాట్లాడండి",
    companionThinking: "సమాచారం పరిశీలిస్తున్నాను...",
    companionSpeaking: "సమాధానం వినిపిస్తున్నాను...",
    audioLinkConnected: "వాయిస్ లింక్ సిద్ధంగా ఉంది",
    userLabel: "మీరు (మత్స్యకారుడు)",
    agentLabel: "జల సారథి",
    typedPlaceholder: "లేదా మీ ప్రశ్నను ఇక్కడ టైప్ చేయండి...",
    askBtn: "అడగండి",
    hearAgain: "మళ్లీ వినండి",
    endCall: "ముగించు",
    tapToSpeak: "మైక్ నొక్కి అడగండి",
    followUpHeading: "తదుపరి చర్యలు:",
    mapStripHeading: "ఆంధ్ర తీరం • 5 హార్బర్లు",
    mapStripHint: "హార్బర్ మార్చడానికి నొక్కండి",
    pipelineHeading: "ఏజెంట్ ప్రాసెసింగ్ దశలు",
    callNotesTitle: "లైవ్ కాల్ నోట్స్",
    samplesHeading: "త్వరిత ప్రశ్నలు:",
    samples: {
      marine: {
        label: "🌊 సముద్ర వాతావరణం",
        query: "ఈరోజు విశాఖపట్నం నుండి సముద్రానికి వెళ్లవచ్చా?",
      },
      market: {
        label: "🐟 చేపల ధరలు",
        query: "ఈరోజు వంజరం చేప ధర ఎంత? వ్యాపారి 620 అడుగుతున్నాడు",
      },
      governance: {
        label: "🏛️ మత్స్యకారుల సేవలో",
        query: "మత్స్యకారుల సేవలో ₹20,000 నిషేధ కాలం సాయం అర్హత చెప్పండి",
      },
    },
    marineLabels: {
      title: "సముద్ర భద్రతా సూచన",
      wind: "గాలి వేగం",
      wave: "అలల ఎత్తు",
      tide: "ఆటుపోట్లు",
      rain: "వర్షం / దృశ్యత",
      departure: "బయలుదేరే సమయం",
      returnTime: "తిరిగి వచ్చే సమయం",
      scheduleHeading: "వేట సమయం & పరిశీలన:",
    },
    marketLabels: {
      title: "మార్కెట్ ధర సమాచారం",
      demoBanner: "SIMULATED DEMO DATA — ధర హామీ లేదు. నమూనా రేట్లు మాత్రమే.",
      selectFish: "చేప రకం ఎంచుకోండి:",
      modalPrice: "హార్బర్ నమూనా ధర:",
      offerLabel: "వ్యాపారి అడిగిన ధర పోల్చండి:",
      offerPlaceholder: "ఉదా: 640",
      compareBtn: "పోల్చండి",
    },
    govLabels: {
      title: "మత్స్యకారుల సేవలో (₹20,000)",
      banInfo: "వార్షిక సముద్ర వేట నిషేధం: ఏప్రిల్ 15 – జూన్ 14 (61 రోజులు)",
      checklistHeading: "ప్రాథమిక అర్హత పరిశీలన:",
      docsHeading: "FDO తనిఖీ కోసం అవసరమైన పత్రాలు:",
      zeroPii: "ఆధార్ లేదా బ్యాంక్ నంబర్లు సేకరించము. తుది నిర్ణయం అధికారిదే.",
      createTicketBtn: "డ్రాఫ్ట్ సాయం టికెట్ సృష్టించండి",
    },
    trackerLabels: {
      title: "డ్రాఫ్ట్ టికెట్ ట్రాకర్",
      placeholder: "టికెట్ ID నమోదు చేయండి ఉదా: JS-AP-2026-...",
      trackBtn: "వెతకండి",
    },
  },
  teng: {
    tagline: "Eeroju samudraniki vellavacha? Maatatho adagandi.",
    subtitleTeam: "Track 02 Fisheries • Team Keyboard Smashers AG-116",
    officerBtn: "Officer Portal",
    companionReady: "Siddham anna! Mee prashna adagandi...",
    companionListening: "Vintunnanu... clear ga matladandi",
    companionThinking: "Data check chestunnanu...",
    companionSpeaking: "Answer vinipistunnanu...",
    audioLinkConnected: "AUDIO LINK CONNECTED",
    userLabel: "Meeru (Fisher)",
    agentLabel: "Jala Sarathi",
    typedPlaceholder: "Leda mee prashna ikkada type cheyandi...",
    askBtn: "Adagandi",
    hearAgain: "Hear",
    endCall: "End",
    tapToSpeak: "Tap mic to speak",
    followUpHeading: "FOLLOW-UP ACTIONS:",
    mapStripHeading: "Andhra Coast • 5 Harbours",
    mapStripHint: "Harbour marchadaniki tap cheyandi",
    pipelineHeading: "Agent Processing Trace",
    callNotesTitle: "Live Call Notes",
    samplesHeading: "Quick Samples:",
    samples: {
      marine: {
        label: "🌊 Sea Weather",
        query: "Eeroju Visakhapatnam nundi samudraniki vellavacha?",
      },
      market: {
        label: "🐟 Fish Price",
        query: "Eeroju Vanjaram rate entha? Buyer 620 offer ichadu",
      },
      governance: {
        label: "🏛️ Ban Relief ₹20k",
        query: "Matsyakarula Sevalo 20000 ban relief eligibility cheppandi",
      },
    },
    marineLabels: {
      title: "Marine Safety Advisory",
      wind: "Wind",
      wave: "Wave / Swell",
      tide: "Tide",
      rain: "Rain / Vis",
      departure: "Departure Time",
      returnTime: "Planned Return",
      scheduleHeading: "Voyage Schedule & Window:",
    },
    marketLabels: {
      title: "Market Price Intelligence",
      demoBanner: "SIMULATED DEMO DATA — Price guarantee ledu. Sample rates matrame.",
      selectFish: "Fish variety select cheyandi:",
      modalPrice: "Harbour Demo Modal:",
      offerLabel: "Buyer Offer compare cheyandi:",
      offerPlaceholder: "e.g. 640",
      compareBtn: "Compare",
    },
    govLabels: {
      title: "Matsyakarula Sevalo (₹20,000)",
      banInfo: "Annual Marine Fishing Ban: 15 Apr – 14 Jun (61 days)",
      checklistHeading: "Preliminary Criteria Check:",
      docsHeading: "FDO Visit kosam Documents Checklist:",
      zeroPii: "Aadhaar or bank numbers collect cheyamu. Final decision officer de.",
      createTicketBtn: "Create Draft Relief Ticket",
    },
    trackerLabels: {
      title: "Draft Ticket Tracker",
      placeholder: "Ticket ID enter cheyandi e.g. JS-AP-2026-...",
      trackBtn: "Track",
    },
  },
  en: {
    tagline: "Can I go to sea today? Ask by voice.",
    subtitleTeam: "Track 02 Fisheries • Team Keyboard Smashers AG-116",
    officerBtn: "Officer Portal",
    companionReady: "Ready! Ask your sea, market, or scheme question...",
    companionListening: "Listening... speak clearly",
    companionThinking: "Checking live & official sources...",
    companionSpeaking: "Speaking response...",
    audioLinkConnected: "AUDIO LINK CONNECTED",
    userLabel: "You (Fisher)",
    agentLabel: "Jala Sarathi",
    typedPlaceholder: "Or type your question here...",
    askBtn: "Ask",
    hearAgain: "Hear",
    endCall: "End",
    tapToSpeak: "Tap mic to speak",
    followUpHeading: "FOLLOW-UP CALL ACTIONS:",
    mapStripHeading: "Andhra Coastline • 5 Active Harbours",
    mapStripHint: "Tap harbour to switch advisory",
    pipelineHeading: "Agent Processing Trace",
    callNotesTitle: "Live Call Notes",
    samplesHeading: "Quick Samples:",
    samples: {
      marine: {
        label: "🌊 Sea Advisory",
        query: "Can I go to sea today from Visakhapatnam?",
      },
      market: {
        label: "🐟 Fish Prices",
        query: "What is today's Vanjaram price? Buyer is offering 620",
      },
      governance: {
        label: "🏛️ Ban Relief ₹20k",
        query: "Check Matsyakarula Sevalo 20000 fishing ban relief eligibility",
      },
    },
    marineLabels: {
      title: "Marine Safety Advisory",
      wind: "Wind",
      wave: "Wave / Swell",
      tide: "Tide",
      rain: "Rain / Vis",
      departure: "Departure Time",
      returnTime: "Planned Return",
      scheduleHeading: "Voyage Schedule & Window:",
    },
    marketLabels: {
      title: "Market Price Intelligence",
      demoBanner: "SIMULATED DEMO DATA — NO PRICE GUARANTEE. Reference rates only.",
      selectFish: "Select Catch / Variety:",
      modalPrice: "Harbour Demo Benchmark:",
      offerLabel: "Check Buyer / Mediator Offer:",
      offerPlaceholder: "Enter offer e.g. 640",
      compareBtn: "Compare",
    },
    govLabels: {
      title: "Matsyakarula Sevalo (₹20,000)",
      banInfo: "Annual Marine Fishing Ban: 15 Apr – 14 Jun (61 days)",
      checklistHeading: "Preliminary Criteria Check:",
      docsHeading: "Document Checklist for FDO Field Visit:",
      zeroPii: "Zero PII collected: No Aadhaar or bank numbers stored. Officer decides.",
      createTicketBtn: "Create Draft Relief Ticket",
    },
    trackerLabels: {
      title: "Draft Ticket Tracker & Status",
      placeholder: "Enter Ticket ID e.g. JS-AP-2026-...",
      trackBtn: "Track",
    },
  },
};

export function isValidLanguage(value: string): value is LanguageCode {
  return value === "te" || value === "teng" || value === "en";
}
