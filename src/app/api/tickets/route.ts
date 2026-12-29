import { NextResponse } from "next/server";
import { isValidHarbourId } from "@/lib/harbours";
import { checkRateLimit, rateLimitResponse, sanitizeText } from "@/lib/security";
import { createReliefTicket, getTicketById } from "@/lib/store";

const FORBIDDEN_PII_KEYS = ["aadhaar", "aadhar", "bank", "account", "ifsc", "otp", "pan"];

export async function GET(request: Request): Promise<NextResponse> {
  const rl = checkRateLimit(request, "tickets-get", 60, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  const { searchParams } = new URL(request.url);
  const id = sanitizeText(searchParams.get("id") ?? "", 40);
  if (!id) {
    return NextResponse.json(
      { error: "Please provide a Ticket ID." },
      { status: 400 },
    );
  }

  const ticket = getTicketById(id);
  if (!ticket) {
    return NextResponse.json(
      { error: `Ticket ${id.toUpperCase()} was not found.` },
      { status: 404 },
    );
  }

  return NextResponse.json({ ticket });
}

export async function POST(request: Request): Promise<NextResponse> {
  const rl = checkRateLimit(request, "tickets-post", 20, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const raw = body as Record<string, unknown>;
  for (const key of Object.keys(raw)) {
    const lower = key.toLowerCase();
    if (FORBIDDEN_PII_KEYS.some((pii) => lower.includes(pii))) {
      return NextResponse.json(
        { error: "Sensitive PII (Aadhaar, bank, OTP) is never accepted or stored." },
        { status: 400 },
      );
    }
  }

  const rawHarbour = typeof raw.harbourId === "string" ? raw.harbourId : "visakhapatnam";
  if (!isValidHarbourId(rawHarbour)) {
    return NextResponse.json({ error: "Invalid harbour ID." }, { status: 400 });
  }

  const craftType =
    raw.craftType === "traditional" ||
    raw.craftType === "motorized" ||
    raw.craftType === "mechanized"
      ? raw.craftType
      : "motorized";

  const checklistRaw =
    raw.checklist && typeof raw.checklist === "object"
      ? (raw.checklist as Record<string, unknown>)
      : {};

  const ticket = createReliefTicket({
    harbourId: rawHarbour,
    craftType,
    checklist: {
      hasRegisteredCraft: checklistRaw.hasRegisteredCraft !== false,
      hasFisherIdCard: checklistRaw.hasFisherIdCard !== false,
      noConcurrentPension: checklistRaw.noConcurrentPension !== false,
    },
  });

  return NextResponse.json({ ticket }, { status: 201 });
}
