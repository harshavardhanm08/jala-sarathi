import type { LanguageCode } from "@/types/jala-sarathi";

export function getSarvamApiKeys(): string[] {
  const candidates = [
    process.env.SARVAM_API_KEY_1,
    process.env.SARVAM_API_KEY_2,
    process.env.SARVAM_API_KEY_3,
  ];
  return candidates
    .map((k) => k?.trim().replace(/^["']|["']$/g, ""))
    .filter((k): k is string => Boolean(k && k.length > 0));
}

function mapLanguageToSarvamBcp47(lang: LanguageCode, mode: "stt" | "tts"): string {
  if (lang === "te") return "te-IN";
  if (lang === "teng") return mode === "stt" ? "te-IN" : "en-IN";
  return "en-IN";
}

export async function transcribeWithSarvam(
  audioBlob: Blob,
  filename: string,
  language: LanguageCode,
): Promise<{
  ok: boolean;
  transcript?: string;
  provider: "sarvam" | "fallback";
  reason?: string;
}> {
  const keys = getSarvamApiKeys();
  if (keys.length === 0) {
    return {
      ok: false,
      provider: "fallback",
      reason: "Sarvam keys not configured on server; using browser speech/typed fallback.",
    };
  }

  for (const apiKey of keys) {
    try {
      const formData = new FormData();
      formData.append("file", audioBlob, filename || "voice.webm");
      formData.append("model", "saaras:v3");
      formData.append("language_code", mapLanguageToSarvamBcp47(language, "stt"));

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      const res = await fetch("https://api.sarvam.ai/speech-to-text", {
        method: "POST",
        headers: {
          "api-subscription-key": apiKey,
        },
        body: formData,
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (res.status === 401 || res.status === 403 || res.status === 429) {
        continue;
      }
      if (!res.ok) {
        continue;
      }

      const data = (await res.json()) as { transcript?: string };
      if (typeof data.transcript === "string" && data.transcript.trim().length > 0) {
        return {
          ok: true,
          transcript: data.transcript.trim(),
          provider: "sarvam",
        };
      }
    } catch {
      continue;
    }
  }

  return {
    ok: false,
    provider: "fallback",
    reason: "Sarvam STT unavailable; using browser speech/typed fallback.",
  };
}

export async function synthesizeWithSarvam(
  text: string,
  language: LanguageCode,
): Promise<{
  ok: boolean;
  audioBase64?: string;
  provider: "sarvam" | "fallback";
  reason?: string;
}> {
  const keys = getSarvamApiKeys();
  if (keys.length === 0) {
    return {
      ok: false,
      provider: "fallback",
      reason: "Sarvam keys not configured on server; using browser voice fallback.",
    };
  }

  const trimmed = text.slice(0, 500);
  const targetLang = mapLanguageToSarvamBcp47(language, "tts");

  for (const apiKey of keys) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      const res = await fetch("https://api.sarvam.ai/text-to-speech", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "api-subscription-key": apiKey,
        },
        body: JSON.stringify({
          text: trimmed,
          target_language_code: targetLang,
          model: "bulbul:v3",
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (res.status === 401 || res.status === 403 || res.status === 429) {
        continue;
      }
      if (!res.ok) {
        continue;
      }

      const data = (await res.json()) as { audios?: string[] };
      const firstAudio = data.audios?.[0];
      if (typeof firstAudio === "string" && firstAudio.length > 0) {
        return {
          ok: true,
          audioBase64: firstAudio,
          provider: "sarvam",
        };
      }
    } catch {
      continue;
    }
  }

  return {
    ok: false,
    provider: "fallback",
    reason: "Sarvam TTS unavailable; using browser voice fallback.",
  };
}
