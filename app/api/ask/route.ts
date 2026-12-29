import { NextResponse } from 'next/server';
import { detectLanguage, routeIntent } from '../../../lib/core';
import { rateLimit } from '../../../lib/rate';

export async function POST(req: Request) {
  if (!rateLimit(req)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }
  const body = (await req.json().catch(() => ({}))) as { text?: unknown };
  const text = typeof body.text === 'string' ? body.text.trim().slice(0, 500) : '';
  if (!text) {
    return NextResponse.json({ error: 'Please enter or speak a question.' }, { status: 400 });
  }
  return NextResponse.json({
    intent: routeIntent(text),
    language: detectLanguage(text),
    text,
  });
}
