import { NextResponse } from "next/server";
import { isValidLanguage } from "@/lib/i18n";
import { synthesizeWithSarvam } from "@/lib/sarvam";
import { checkRateLimit, rateLimitResponse, sanitizeText } from "@/lib/security";

export async function POST(request: Request): Promise<NextResponse> {
  const rl = checkRateLimit(request, "voice-tts", 30, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const raw = body as Record<string, unknown>;
  const text = sanitizeText(raw.text, 500);
  if (!text) {
    return NextResponse.json({ error: "Text is required for TTS." }, { status: 400 });
  }

  const language =
    typeof raw.language === "string" && isValidLanguage(raw.language) ? raw.language : "te";

  const result = await synthesizeWithSarvam(text, language);
  if (!result.ok) {
    return NextResponse.json({
      fallback: true,
      provider: "browser-fallback",
      audioBase64: null,
      reason: result.reason,
    });
  }

  return NextResponse.json({
    fallback: false,
    provider: "sarvam",
    audioBase64: result.audioBase64,
  });
}
