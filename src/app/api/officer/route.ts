import { NextResponse } from "next/server";
import { isValidHarbourId } from "@/lib/harbours";
import {
  OFFICER_COOKIE_NAME,
  checkRateLimit,
  createOfficerSessionToken,
  getConfiguredOfficerEmail,
  isOfficerPasswordConfigured,
  parseCookieHeader,
  rateLimitResponse,
  sanitizeText,
  verifyOfficerCredentials,
  verifyOfficerSessionToken,
} from "@/lib/security";
import {
  getAllHarbourOverrides,
  listAllTickets,
  setHarbourOverride,
  updateTicketStage,
} from "@/lib/store";
import type { AdvisoryLevel, TicketStage } from "@/types/jala-sarathi";

function isAuthenticatedRequest(request: Request): boolean {
  const token = parseCookieHeader(
    request.headers.get("cookie"),
    OFFICER_COOKIE_NAME,
  );
  return verifyOfficerSessionToken(token);
}

export async function GET(request: Request): Promise<NextResponse> {
  const rl = checkRateLimit(request, "officer-get", 40, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  const configured = isOfficerPasswordConfigured();
  const authenticated = isAuthenticatedRequest(request);

  if (!authenticated) {
    return NextResponse.json({
      authenticated: false,
      configured,
      overrides: {},
      tickets: [],
    });
  }

  return NextResponse.json({
    authenticated: true,
    configured,
    officerEmail: getConfiguredOfficerEmail(),
    overrides: getAllHarbourOverrides(),
    tickets: listAllTickets(),
  });
}

export async function POST(request: Request): Promise<NextResponse> {
  const rl = checkRateLimit(request, "officer-login", 12, 60_000);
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
  if (raw.action === "logout") {
    const res = NextResponse.json({ authenticated: false });
    res.cookies.set(OFFICER_COOKIE_NAME, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 0,
    });
    return res;
  }

  if (!isOfficerPasswordConfigured()) {
    return NextResponse.json(
      {
        error:
          "Officer portal is locked: OFFICER_DEMO_PASSWORD is not configured on the server.",
        configured: false,
      },
      { status: 503 },
    );
  }

  const email = typeof raw.email === "string" ? raw.email : "";
  const password = typeof raw.password === "string" ? raw.password : "";
  if (!password || !verifyOfficerCredentials(email, password)) {
    return NextResponse.json(
      { error: "Invalid officer credentials.", configured: true },
      { status: 401 },
    );
  }

  const token = createOfficerSessionToken();
  const res = NextResponse.json({
    authenticated: true,
    configured: true,
    officerEmail: getConfiguredOfficerEmail(),
    overrides: getAllHarbourOverrides(),
    tickets: listAllTickets(),
  });

  res.cookies.set(OFFICER_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 4 * 60 * 60,
  });

  return res;
}

const VALID_STAGES: TicketStage[] = [
  "DRAFTED",
  "FIELD_VISIT",
  "FDO_REVIEW",
  "DBT_CREDIT",
];

const VALID_ADVISORIES: AdvisoryLevel[] = ["GREEN", "YELLOW", "RED"];

export async function PATCH(request: Request): Promise<NextResponse> {
  const rl = checkRateLimit(request, "officer-patch", 30, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  if (!isAuthenticatedRequest(request)) {
    return NextResponse.json({ error: "Officer authentication required." }, { status: 401 });
  }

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

  if (raw.type === "advisory") {
    const harbourId = typeof raw.harbourId === "string" ? raw.harbourId : "";
    if (!isValidHarbourId(harbourId)) {
      return NextResponse.json({ error: "Invalid harbour ID." }, { status: 400 });
    }
    const level = raw.level;
    if (level === null) {
      setHarbourOverride(harbourId, null);
    } else if (typeof level === "string" && VALID_ADVISORIES.includes(level as AdvisoryLevel)) {
      setHarbourOverride(harbourId, level as AdvisoryLevel);
    } else {
      return NextResponse.json({ error: "Invalid advisory level." }, { status: 400 });
    }

    return NextResponse.json({
      ok: true,
      overrides: getAllHarbourOverrides(),
    });
  }

  if (raw.type === "ticket") {
    const ticketId = sanitizeText(raw.ticketId, 40);
    const stage = raw.stage;
    if (
      !ticketId ||
      typeof stage !== "string" ||
      !VALID_STAGES.includes(stage as TicketStage)
    ) {
      return NextResponse.json({ error: "Invalid ticket update parameters." }, { status: 400 });
    }

    const note =
      typeof raw.officerNote === "string" ? sanitizeText(raw.officerNote, 200) : undefined;
    const updated = updateTicketStage(ticketId, stage as TicketStage, note);
    if (!updated) {
      return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
    }

    return NextResponse.json({ ok: true, ticket: updated, tickets: listAllTickets() });
  }

  return NextResponse.json({ error: "Unsupported officer action." }, { status: 400 });
}
