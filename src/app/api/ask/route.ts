import { NextResponse } from "next/server";
import { isValidHarbourId } from "@/lib/harbours";
import { isValidLanguage } from "@/lib/i18n";
import { checkRateLimit, rateLimitResponse, sanitizeText } from "@/lib/security";
import { routeAskQuery } from "@/lib/specialists";

import type { AskRequest, SpecialistId } from "@/types/jala-sarathi";

export async function POST(request: Request): Promise<NextResponse> {
  const rl = checkRateLimit(request, "ask", 45, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  try {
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
      typeof raw.departureTime === "string"
        ? sanitizeText(raw.departureTime, 10)
        : undefined;
    const returnTime =
      typeof raw.returnTime === "string"
        ? sanitizeText(raw.returnTime, 10)
        : undefined;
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

    const history: AskRequest["history"] = Array.isArray(raw.history)
      ? raw.history
          .slice(-10)
          .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
          .map((item) => ({
            role: item.role === "agent" ? ("agent" as const) : ("user" as const),
            text: sanitizeText(item.text, 400),
            specialist:
              item.specialist === "marine" ||
              item.specialist === "market" ||
              item.specialist === "governance" ||
              item.specialist === "sos"
                ? (item.specialist as SpecialistId)
                : undefined,
            harbourId:
              typeof item.harbourId === "string" && isValidHarbourId(item.harbourId)
                ? item.harbourId
                : undefined,
          }))
          .filter((item) => item.text.length > 0)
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
      history,
    });

    return NextResponse.json(response);
  } catch {
    return NextResponse.json(
      { error: "Unable to process your question right now. Please try again." },
      { status: 500 },
    );
  }
}
