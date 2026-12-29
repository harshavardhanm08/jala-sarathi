import { NextResponse } from 'next/server';
import { rateLimit } from '../../../../lib/rate';
import { sarvamFetch, sarvamKeys } from '../../../../lib/sarvam';

export async function POST(req: Request) {
  if (!rateLimit(req)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }
  if (!sarvamKeys().length) {
    return NextResponse.json(
      { error: 'Demo mode: no Sarvam key configured. Browser voice will speak.', demo: true },
      { status: 503 }
    );
  }
  const body = (await req.json().catch(() => ({}))) as { text?: unknown; language?: unknown };
  const text = typeof body.text === 'string' ? body.text.trim().slice(0, 600) : '';
  if (!text) {
    return NextResponse.json({ error: 'Text required.' }, { status: 400 });
  }
  const language = body.language === 'en-IN' ? 'en-IN' : 'te-IN';

  const res = await sarvamFetch('/text-to-speech', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      inputs: [text],
      target_language_code: language,
      speaker: 'anushka',
      model: 'bulbul:v2',
    }),
  });
  if (!res) {
    return NextResponse.json({ error: 'Sarvam TTS unavailable.', demo: true }, { status: 503 });
  }
  const data = (await res.json().catch(() => ({}))) as { audios?: string[] };
  return NextResponse.json(
    { audio: data.audios?.[0] ?? null, rawStatus: res.status },
    { status: res.ok ? 200 : 502 }
  );
}
