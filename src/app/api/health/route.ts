import { NextResponse } from "next/server";
import { getSarvamApiKeys } from "@/lib/sarvam";
import {
  checkRateLimit,
  isOfficerPasswordConfigured,
  rateLimitResponse,
} from "@/lib/security";

export async function GET(request: Request): Promise<NextResponse> {
  const rl = checkRateLimit(request, "health", 120, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  return NextResponse.json({
    ok: true,
    service: "jala-sarathi",
    track: "Track 02 Fisheries",
    team: "Team Keyboard Smashers AG-116",
    sarvamConfigured: getSarvamApiKeys().length > 0,
    officerPortalConfigured: isOfficerPasswordConfigured(),
    timestampIso: new Date().toISOString(),
  });
}
