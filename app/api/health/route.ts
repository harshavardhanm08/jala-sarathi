import { NextResponse } from 'next/server';
import { rateLimit } from '../../../lib/rate';
import { sarvamKeys } from '../../../lib/sarvam';

export async function GET(req: Request) {
  if (!rateLimit(req)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }
  const hasSarvam = sarvamKeys().length > 0;
  return NextResponse.json({
    ok: true,
    app: 'Jala Sarathi',
    version: '1.0.0',
    demoMode: !hasSarvam,
    voice: hasSarvam ? 'sarvam' : 'browser-fallback',
  });
}
