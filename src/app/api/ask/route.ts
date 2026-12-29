import { NextResponse } from "next/server";
import { isValidHarbourId } from "@/lib/harbours";
import { isValidLanguage } from "@/lib/i18n";
import { checkRateLimit, rateLimitResponse, sanitizeText } from "@/lib/security";
import { routeAskQuery } from "@/lib/specialists";

export async function POST(request: Request): Promise<NextResponse> {
  const rl = checkRateLimit(request, "ask", 45, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Request body must be an object." }, { status: 400 });
  }

  const raw = body as Record<string, unknown>;
  const query = sanitizeText(raw.query, 400);
  if (query.length < 2) {
    return NextResponse.json(
      { error: "Please provide a question of at least 2 characters." },
      { status: 400 },
    );
  }

  const language =
    typeof raw.language === "string" && isValidLanguage(raw.language)
      ? raw.language
      : "te";

  const harbourId =
    typeof raw.harbourId === "string" && isValidHarbourId(raw.harbourId)
      ? raw.harbourId
      : "visakhapatnam";

  const departureTime =
    typeof raw.departureTime === "string" ? sanitizeText(raw.departureTime, 10) : "04:30";
  const returnTime =
    typeof raw.returnTime === "string" ? sanitizeText(raw.returnTime, 10) : "11:30";
  const fishId = typeof raw.fishId === "string" ? sanitizeText(raw.fishId, 32) : undefined;
  const buyerOfferInr =
    typeof raw.buyerOfferInr === "number" && Number.isFinite(raw.buyerOfferInr)
      ? raw.buyerOfferInr
      : undefined;
  const pendingIntent =
    raw.pendingIntent === "create_ticket" ||
    raw.pendingIntent === "marine_time" ||
    raw.pendingIntent === "market_offer"
      ? raw.pendingIntent
      : undefined;

  const response = await routeAskQuery({
    query,
    language,
    harbourId,
    departureTime,
    returnTime,
    fishId,
    buyerOfferInr,
    pendingIntent,
  });

  return NextResponse.json(response);
}
