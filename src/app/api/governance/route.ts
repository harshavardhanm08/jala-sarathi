import { NextResponse } from "next/server";
import { checkRateLimit, rateLimitResponse } from "@/lib/security";
import { getGovernanceAdvisory } from "@/lib/specialists";

export async function POST(request: Request): Promise<NextResponse> {
  const rl = checkRateLimit(request, "governance", 60, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  let body: Record<string, unknown> = {};
  try {
    const parsed = await request.json();
    if (parsed && typeof parsed === "object") {
      body = parsed as Record<string, unknown>;
    }
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const result = getGovernanceAdvisory({
    hasRegisteredCraft: body.hasRegisteredCraft !== false,
    hasFisherIdCard: body.hasFisherIdCard !== false,
    noConcurrentPension: body.noConcurrentPension !== false,
  });

  return NextResponse.json(result);
}
