import { NextResponse } from "next/server";
import { isValidLanguage } from "@/lib/i18n";
import { transcribeWithSarvam } from "@/lib/sarvam";
import { checkRateLimit, rateLimitResponse } from "@/lib/security";

const MAX_AUDIO_BYTES = 5 * 1024 * 1024;

export async function POST(request: Request): Promise<NextResponse> {
  const rl = checkRateLimit(request, "voice-stt", 25, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Expected multipart form data." }, { status: 400 });
  }

  const audio = formData.get("audio");
  if (!(audio instanceof Blob)) {
    return NextResponse.json({ error: "Missing audio blob." }, { status: 400 });
  }

  if (audio.size === 0 || audio.size > MAX_AUDIO_BYTES) {
    return NextResponse.json(
      { error: "Audio recording must be between 1 byte and 5 MB." },
      { status: 400 },
    );
  }

  const langEntry = formData.get("language");
  const language =
    typeof langEntry === "string" && isValidLanguage(langEntry) ? langEntry : "te";

  // Raw audio is processed in-memory only and never persisted to disk or database.
  const filename = audio instanceof File ? audio.name : "voice.webm";
  const result = await transcribeWithSarvam(audio, filename, language);

  if (!result.ok) {
    return NextResponse.json({
      fallback: true,
      provider: "browser-fallback",
      transcript: null,
      reason: result.reason,
    });
  }

  return NextResponse.json({
    fallback: false,
    provider: "sarvam",
    transcript: result.transcript,
  });
}
