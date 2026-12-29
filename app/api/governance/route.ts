import { NextResponse } from 'next/server';
import { HARBOURS, schemeCheck } from '../../../lib/core';
import { rateLimit } from '../../../lib/rate';
import { makeTicket } from '../../../lib/store';

export async function POST(req: Request) {
  if (!rateLimit(req)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const harbourId =
    typeof body.harbour === 'string' && HARBOURS.some((h) => h.id === body.harbour)
      ? body.harbour
      : 'visakhapatnam';
  const result = schemeCheck(body);
  const ticket = body.createTicket
    ? makeTicket({
        type: 'Matsyakarula Sevalo draft',
        harbour: harbourId,
        outcome: result.outcome,
      })
    : null;

  return NextResponse.json({
    scheme: 'Matsyakarula Sevalo',
    amount: 'Rs 20,000 per eligible family',
    ban: '61-day marine fishing ban, 15 April - 14 June',
    ...result,
    ticket,
    label: 'OFFICIAL DOCUMENT',
    source: 'AP Fisheries Department scheme information (fisheries.ap.gov.in)',
    retrievedAt: new Date().toISOString(),
    disclaimer:
      'Preliminary check only. Never an official eligibility approval. Final eligibility is decided by Fisheries Department verification and officer approval.',
  });
}
