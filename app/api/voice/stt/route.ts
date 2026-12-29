import { NextResponse } from 'next/server';
import { rateLimit } from '../../../../lib/rate';
import { sarvamFetch, sarvamKeys } from '../../../../lib/sarvam';

export async function POST(req: Request) {
  if (!rateLimit(req)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }
  if (!sarvamKeys().length) {
    return NextResponse.json(
      { error: 'Demo mode: no Sarvam key configured. Use browser speech or typed Tenglish.', demo: true },
      { status: 503 }
    );
  }
  const form = await req.formData().catch(() => null);
  const file = form?.get('audio');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Audio file required.' }, { status: 400 });
  }
  if (file.size === 0 || file.size > 8 * 1024 * 1024) {
    return NextResponse.json({ error: 'Audio file must be between 1B and 8MB.' }, { status: 413 });
  }
  if (file.type && !file.type.startsWith('audio/')) {
    return NextResponse.json({ error: 'Invalid audio MIME type.' }, { status: 400 });
  }
  const lang = form?.get('language') === 'en-IN' ? 'en-IN' : 'te-IN';
  const out = new FormData();
  out.append('file', file);
  out.append('model', 'saaras:v2');
  out.append('language_code', lang);

  const res = await sarvamFetch('/speech-to-text', { method: 'POST', body: out });
  if (!res) {
    return NextResponse.json({ error: 'Sarvam STT unavailable.', demo: true }, { status: 503 });
  }
  const data = (await res.json().catch(() => ({}))) as { transcript?: string; text?: string };
  return NextResponse.json(
    { transcript: data.transcript ?? data.text ?? '', rawStatus: res.status },
    { status: res.ok ? 200 : 502 }
  );
}
