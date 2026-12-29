import { NextResponse } from "next/server";
import { isValidHarbourId } from "@/lib/harbours";
import { checkRateLimit, rateLimitResponse, sanitizeText } from "@/lib/security";
import { getMarineForecast } from "@/lib/specialists";

export async function GET(request: Request): Promise<NextResponse> {
  const rl = checkRateLimit(request, "marine", 60, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  const { searchParams } = new URL(request.url);
  const rawHarbour = searchParams.get("harbour") ?? "visakhapatnam";
  if (!isValidHarbourId(rawHarbour)) {
    return NextResponse.json(
      { error: "Unsupported harbour ID." },
      { status: 400 },
    );
  }

  const departure = sanitizeText(searchParams.get("departure") ?? "04:30", 10) || "04:30";
  const returnTime = sanitizeText(searchParams.get("returnTime") ?? "11:30", 10) || "11:30";

  const forecast = await getMarineForecast(rawHarbour, departure, returnTime);
  return NextResponse.json(forecast);
}
