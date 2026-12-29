import crypto from "node:crypto";
import { NextResponse } from "next/server";

interface RateBucket {
  count: number;
  resetAt: number;
}

const rateBuckets = new Map<string, RateBucket>();
const MAX_BUCKETS = 5000;

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "127.0.0.1";
}

export function checkRateLimit(
  request: Request,
  bucketKey: string,
  limit = 60,
  windowMs = 60_000,
): { allowed: boolean; remaining: number; retryAfterSec: number } {
  const now = Date.now();
  if (rateBuckets.size > MAX_BUCKETS) {
    for (const [key, entry] of rateBuckets.entries()) {
      if (entry.resetAt <= now) {
        rateBuckets.delete(key);
      }
    }
  }

  const key = `${bucketKey}:${getClientIp(request)}`;
  const existing = rateBuckets.get(key);

  if (!existing || existing.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, retryAfterSec: 0 };
  }

  if (existing.count >= limit) {
    const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, limit - existing.count),
    retryAfterSec: 0,
  };
}

export function rateLimitResponse(retryAfterSec: number): NextResponse {
  return NextResponse.json(
    {
      error: "Too many requests. Please wait a moment before trying again.",
      retryAfterSec,
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(retryAfterSec),
      },
    },
  );
}

export function sanitizeText(input: unknown, maxLen = 500): string {
  if (typeof input !== "string") return "";
  return input
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .trim()
    .slice(0, maxLen);
}

const EPHEMERAL_SECRET = crypto.randomBytes(32).toString("hex");

function getSessionSecret(): string {
  const configured = process.env.OFFICER_SESSION_SECRET?.trim();
  return configured && configured.length >= 16 ? configured : EPHEMERAL_SECRET;
}

export const OFFICER_COOKIE_NAME = "js_officer_session";

export function getConfiguredOfficerEmail(): string | undefined {
  const email = process.env.OFFICER_DEMO_USER?.trim();
  return email && email.length > 0 ? email.toLowerCase() : undefined;
}

export function getConfiguredOfficerPassword(): string | undefined {
  const pwd =
    process.env.OFFICER_DEMO_PASSWORD?.trim() ||
    process.env.OFFICER_PASSWORD?.trim();
  return pwd && pwd.length > 0 ? pwd : undefined;
}

export function isOfficerPasswordConfigured(): boolean {
  return Boolean(getConfiguredOfficerPassword());
}

function timingSafeEqualStr(aStr: string, bStr: string): boolean {
  const a = Buffer.from(aStr);
  const b = Buffer.from(bStr);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function verifyOfficerCredentials(
  email: string,
  password: string,
): boolean {
  const expectedPwd = getConfiguredOfficerPassword();
  if (!expectedPwd) return false;

  const expectedEmail = getConfiguredOfficerEmail();
  if (expectedEmail) {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !timingSafeEqualStr(cleanEmail, expectedEmail)) {
      return false;
    }
  }

  return timingSafeEqualStr(password, expectedPwd);
}

export function verifyOfficerPassword(candidate: string): boolean {
  return verifyOfficerCredentials(getConfiguredOfficerEmail() ?? "", candidate);
}

export function createOfficerSessionToken(ttlMs = 4 * 60 * 60 * 1000): string {
  const exp = Date.now() + ttlMs;
  const nonce = crypto.randomBytes(12).toString("hex");
  const payload = `${exp}.${nonce}`;
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export function verifyOfficerSessionToken(token: string | undefined): boolean {
  if (!token || !isOfficerPasswordConfigured()) {
    return false;
  }
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [expStr, nonce, sig] = parts;
  if (!expStr || !nonce || !sig) return false;

  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp <= Date.now()) {
    return false;
  }

  const payload = `${expStr}.${nonce}`;
  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("hex");

  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function parseCookieHeader(
  cookieHeader: string | null,
  name: string,
): string | undefined {
  if (!cookieHeader) return undefined;
  const pairs = cookieHeader.split(";");
  for (const pair of pairs) {
    const idx = pair.indexOf("=");
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    if (key === name) {
      return decodeURIComponent(pair.slice(idx + 1).trim());
    }
  }
  return undefined;
}
