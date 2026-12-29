import { NextResponse } from 'next/server';
import { rateLimit } from '../../../lib/rate';
import { tickets } from '../../../lib/store';

export async function GET(req: Request) {
  if (!rateLimit(req)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }
  const rawId = new URL(req.url).searchParams.get('id') ?? '';
  const id = rawId.trim().toUpperCase();
  if (!id) {
    return NextResponse.json({ error: 'Enter a ticket ID such as JS-XXXXXX.' }, { status: 400 });
  }
  const ticket = tickets.get(id);
  if (!ticket) {
    return NextResponse.json(
      { error: 'Ticket not found in prototype store. Demo tickets reset when server restarts.' },
      { status: 404 }
    );
  }
  return NextResponse.json({
    ticket,
    label: 'USER SUBMITTED',
    source: 'Prototype in-memory ticket store (resets on server restart)',
  });
}
