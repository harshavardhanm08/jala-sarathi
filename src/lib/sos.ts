import type { SosGuidanceResponse } from "@/types/jala-sarathi";

export function getSosGuidance(): SosGuidanceResponse {
  return {
    title: {
      te: "సముద్ర అత్యవసర SOS మార్గదర్శి",
      teng: "Samudram Emergency SOS Guide",
      en: "Sea Emergency SOS Guidance",
    },
    urgentBanner: {
      te: "అత్యవసరమైతే వెంటనే 112 లేదా కోస్ట్ గార్డ్ 1554 కు కాల్ చేయండి.",
      teng: "Emergency aithe ventane 112 leda Coast Guard 1554 ku call cheyandi.",
      en: "In an emergency, call 112 or Indian Coast Guard SAR 1554 immediately.",
    },
    steps: {
      te: [
        "ప్రశాంతంగా ఉండండి, లైఫ్ జాకెట్ ధరించండి, పడవతోనే ఉండండి — సముద్రంలోకి దూకవద్దు.",
        "నెట్‌వర్క్ ఉంటే వెంటనే 112 లేదా ఇండియన్ కోస్ట్ గార్డ్ 1554 కు కాల్ చేయండి.",
        "వీలైతే ఫోన్ మ్యాప్స్ / వాట్సాప్ ద్వారా మీ లైవ్ లొకేషన్‌ను కుటుంబం లేదా తీర గస్తీకి పంపండి.",
        "ఫోన్ అత్యవసర SOS వాడండి: చాలా Android ఫోన్లలో పవర్ బటన్ 5 సార్లు వేగంగా నొక్కండి; iPhone లో సైడ్ బటన్ + వాల్యూమ్ బటన్ నొక్కి పట్టుకుని Emergency SOS స్లైడ్ చేయండి.",
        "టార్చ్, విజిల్ లేదా ప్రకాశవంతమైన గుడ్డ వాడండి; ఫోన్ బ్యాటరీ కాపాడుకోండి, ఫోన్ తడవకుండా ఉంచండి.",
      ],
      teng: [
        "Calm ga undandi, life jacket vesukondi, boat thone undandi — samudram lo dookakandi.",
        "Network unte ventane 112 leda Indian Coast Guard 1554 ku call cheyandi.",
        "Possible aithe phone Maps / WhatsApp dwara live location family or Coast Guard ku share cheyandi.",
        "Phone Emergency SOS vadandi: chaala Android phones lo power button 5 times fast ga press cheyandi; iPhone lo side + volume button hold chesi Emergency SOS slide cheyandi.",
        "Torch, whistle leda bright cloth vadandi; phone battery save cheyandi, phone tadavakunda choodandi.",
      ],
      en: [
        "Stay calm, wear your life jacket, and stay with the boat — do not jump into the sea.",
        "Call 112 Emergency or Indian Coast Guard Search & Rescue 1554 if mobile network is available.",
        "Share your live location via phone Maps or WhatsApp with family or coastal contacts if possible.",
        "Use your phone's built-in Emergency SOS: on many Android phones press the power button 5 times quickly; on iPhone hold the side button + volume button, then slide Emergency SOS.",
        "Use a torch, whistle, or bright cloth to signal; conserve phone battery and keep the phone dry.",
      ],
    },
    phoneSosNote: {
      te: "గమనిక: ఈ వెబ్‌సైట్ ఫోన్ పవర్ బటన్‌ను గుర్తించలేదు లేదా స్వయంగా SOS పంపలేదు. దయచేసి మీ ఫోన్ లోని అత్యవసర SOS ఫీచర్ వాడండి.",
      teng: "Note: Ee website phone power button detect cheyaledu leda automatic ga SOS pampaledu. Mee phone built-in Emergency SOS feature vadandi.",
      en: "Notice: This website cannot detect hardware power-button presses or send SOS automatically. Use your phone's built-in Emergency SOS feature.",
    },
    disclaimer: {
      te: "ఈ యాప్ రెస్క్యూ, లైవ్ ట్రాకింగ్ లేదా డిస్పాచ్ హామీ ఇవ్వదు. అధికారిక అత్యవసర సేవలు (112 / 1554) మాత్రమే సంప్రదించండి.",
      teng: "Ee app rescue, live tracking, or dispatch promise cheyadu. Official emergency services (112 / 1554) matrame contact cheyandi.",
      en: "This app cannot promise rescue, live tracking, or dispatch. Contact official emergency services (112 / 1554) only.",
    },
    helplines: [
      { label: "National Emergency", number: "112" },
      { label: "Coast Guard SAR", number: "1554" },
      { label: "Marine Police", number: "1093" },
    ],
    dataLabel: "STATIC OFFLINE GUIDANCE",
    updatedAtIso: new Date().toISOString(),
  };
}
