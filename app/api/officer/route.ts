import { NextResponse } from 'next/server';
import { rateLimit } from '../../../lib/rate';
import { ALLOWED_OFFICER_STATUSES, tickets } from '../../../lib/store';

function checkOfficerAuth(req: Request): { ok: boolean; status: number; error?: string } {
  const user = process.env.OFFICER_DEMO_USER?.trim();
  const pass = process.env.OFFICER_DEMO_PASSWORD?.trim();
  if (!user || !pass) {
    return {
      ok: false,
      status: 503,
      error: 'Officer dashboard disabled: set OFFICER_DEMO_USER and OFFICER_DEMO_PASSWORD in hosting env.',
    };
  }
  const reqUser = req.headers.get('x-officer-user')?.trim() ?? '';
  const reqPass = req.headers.get('x-officer-password') ?? '';
  if (reqUser !== user || reqPass !== pass) {
    return { ok: false, status: 401, error: 'Invalid officer credentials.' };
  }
  return { ok: true, status: 200 };
}

export async function GET(req: Request) {
  if (!rateLimit(req)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }
  const auth = checkOfficerAuth(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  return NextResponse.json({ tickets: [...tickets.values()] });
}

export async function POST(req: Request) {
  if (!rateLimit(req)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }
  const auth = checkOfficerAuth(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const body = (await req.json().catch(() => ({}))) as { id?: unknown; status?: unknown };
  const id = typeof body.id === 'string' ? body.id.trim().toUpperCase() : '';
  const status = typeof body.status === 'string' ? body.status.trim() : '';

  const ticket = tickets.get(id);
  if (!ticket) {
    return NextResponse.json({ error: 'Ticket not found.' }, { status: 404 });
  }
  if (!ALLOWED_OFFICER_STATUSES.includes(status as (typeof ALLOWED_OFFICER_STATUSES)[number])) {
    return NextResponse.json({ error: 'Invalid status value.' }, { status: 400 });
  }
  ticket.status = status;
  return NextResponse.json({ ticket });
}
