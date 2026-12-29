import { NextResponse } from "next/server";
import { checkRateLimit, rateLimitResponse } from "@/lib/security";
import { getSosGuidance } from "@/lib/sos";

export async function GET(request: Request): Promise<NextResponse> {
  const rl = checkRateLimit(request, "sos", 120, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  return NextResponse.json(getSosGuidance());
}
