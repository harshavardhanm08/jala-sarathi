import type { LanguageCode } from "@/types/jala-sarathi";

export function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key.length > 0);
}

export async function transcribeAudioWithGemini(
  audioBlob: Blob,
  language: LanguageCode,
): Promise<{ ok: boolean; transcript?: string }> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return { ok: false };

  try {
    const buffer = Buffer.from(await audioBlob.arrayBuffer());
    const base64Audio = buffer.toString("base64");
    const mimeType = audioBlob.type || "audio/webm";
    const langHint =
      language === "te"
        ? "Telugu (or Telugu-English)"
        : language === "teng"
          ? "Tenglish (Telugu words in Latin script)"
          : "English";

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Transcribe the spoken fisheries/harbour question accurately in ${langHint}. Return only the plain transcript text, nothing else.`,
                },
                {
                  inlineData: {
                    mimeType,
                    data: base64Audio,
                  },
                },
              ],
            },
          ],
        }),
        signal: controller.signal,
      },
    );
    clearTimeout(timer);

    if (!res.ok) return { ok: false };
    const data = (await res.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };
    const transcript = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!transcript) return { ok: false };
    return { ok: true, transcript };
  } catch {
    return { ok: false };
  }
}

export async function polishAnswerWithGemini(params: {
  factualDraft: string;
  userQuery: string;
  language: LanguageCode;
  previousContext?: string;
}): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return params.factualDraft;

  const langName =
    params.language === "te"
      ? "Telugu script"
      : params.language === "teng"
        ? "Tenglish (Telugu in Latin script)"
        : "English";

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: [
                    `You are Jala Sarathi, a respectful dawn harbour voice companion for Andhra Pradesh fishers.`,
                    `Rewrite the factual answer below in natural ${langName} (2-3 short spoken sentences).`,
                    `STRICT RULES: Do NOT change or invent any numbers, wind speeds, wave heights, prices, ticket IDs, safety levels (GREEN/YELLOW/RED), or disclaimers. Keep all safety/demo notices intact.`,
                    params.previousContext
                      ? `Previous context: ${params.previousContext}`
                      : "",
                    `User question: ${params.userQuery}`,
                    `Factual draft: ${params.factualDraft}`,
                  ]
                    .filter(Boolean)
                    .join("\n"),
                },
              ],
            },
          ],
        }),
        signal: controller.signal,
      },
    );
    clearTimeout(timer);

    if (!res.ok) return params.factualDraft;
    const data = (await res.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };
    const polished = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return polished && polished.length > 10 ? polished : params.factualDraft;
  } catch {
    return params.factualDraft;
  }
}
