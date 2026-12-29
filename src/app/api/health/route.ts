import { NextResponse } from "next/server";
import { isGeminiConfigured } from "@/lib/gemini";
import { getSarvamApiKeys } from "@/lib/sarvam";
import {
  checkRateLimit,
  isOfficerPasswordConfigured,
  rateLimitResponse,
} from "@/lib/security";

export async function GET(request: Request): Promise<NextResponse> {
  const rl = checkRateLimit(request, "health", 120, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  const sarvamConfigured = getSarvamApiKeys().length > 0;
  const geminiConfigured = isGeminiConfigured();
  const demoMode = !sarvamConfigured && !geminiConfigured;
  const voiceMode = sarvamConfigured
    ? "sarvam"
    : geminiConfigured
      ? "gemini-fallback"
      : "browser-fallback";

  return NextResponse.json({
    ok: true,
    service: "jala-sarathi",
    track: "Track 02 Fisheries",
    team: "Team Keyboard Smashers AG-116",
    demoMode,
    voiceMode,
    sarvamConfigured,
    geminiConfigured,
    officerPortalConfigured: isOfficerPasswordConfigured(),
    timestampIso: new Date().toISOString(),
  });
}
