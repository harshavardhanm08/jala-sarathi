import { NextResponse } from "next/server";
import { isValidHarbourId } from "@/lib/harbours";
import { checkRateLimit, rateLimitResponse, sanitizeText } from "@/lib/security";
import { getMarketIntelligence } from "@/lib/specialists";

export async function GET(request: Request): Promise<NextResponse> {
  const rl = checkRateLimit(request, "market", 60, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  const { searchParams } = new URL(request.url);
  const rawHarbour = searchParams.get("harbour") ?? "visakhapatnam";
  if (!isValidHarbourId(rawHarbour)) {
    return NextResponse.json({ error: "Unsupported harbour ID." }, { status: 400 });
  }

  const fishId = sanitizeText(searchParams.get("fish") ?? "vanjaram", 32) || "vanjaram";
  const offerStr = searchParams.get("offer");
  let offerInr: number | undefined;
  if (offerStr !== null && offerStr.trim() !== "") {
    const parsed = Number(offerStr);
    if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 100000) {
      return NextResponse.json(
        { error: "Buyer offer must be a positive number up to 100000." },
        { status: 400 },
      );
    }
    offerInr = parsed;
  }

  const data = getMarketIntelligence(rawHarbour, fishId, offerInr);
  return NextResponse.json(data);
}
