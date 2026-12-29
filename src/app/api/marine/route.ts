import { NextResponse } from "next/server";
import { isValidHarbourId } from "@/lib/harbours";
import { checkRateLimit, rateLimitResponse, sanitizeText } from "@/lib/security";
import { getCurrentIstWindow, getMarineForecast } from "@/lib/specialists";

export async function GET(request: Request): Promise<NextResponse> {
  const rl = checkRateLimit(request, "marine", 60, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  try {
    const { searchParams } = new URL(request.url);
    const rawHarbour = searchParams.get("harbour") ?? "visakhapatnam";
    if (!isValidHarbourId(rawHarbour)) {
      return NextResponse.json(
        { error: "Unsupported harbour ID." },
        { status: 400 },
      );
    }

    const istDefault = getCurrentIstWindow();
    const departureParam = sanitizeText(searchParams.get("departure") ?? "", 10);
    const returnParam = sanitizeText(searchParams.get("returnTime") ?? "", 10);

    const departure = departureParam || istDefault.departureTime;
    const returnTime = returnParam || istDefault.returnTime;

    const forecast = await getMarineForecast(rawHarbour, departure, returnTime);
    return NextResponse.json(forecast);
  } catch {
    return NextResponse.json(
      { error: "Unable to fetch marine forecast right now." },
      { status: 500 },
    );
  }
}
