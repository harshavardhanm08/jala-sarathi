import { NextResponse } from 'next/server';
import { HARBOURS, marineLevel, SAMPLE_MARINE } from '../../../lib/core';
import { rateLimit } from '../../../lib/rate';

function parseOptionalDate(raw: string): Date | null {
  if (!raw) return null;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d;
}

function currentIstHourPrefix(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hour12: false,
  }).formatToParts(new Date());
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '00';
  const hour = get('hour') === '24' ? '00' : get('hour');
  return `${get('year')}-${get('month')}-${get('day')}T${hour}`;
}

export async function GET(req: Request) {
  if (!rateLimit(req)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }
  const url = new URL(req.url);
  const harbourParam = url.searchParams.get('harbour');
  const harbour = harbourParam
    ? HARBOURS.find((h) => h.id === harbourParam)
    : HARBOURS[0];
  if (!harbour) {
    return NextResponse.json({ error: 'Invalid harbour selected.' }, { status: 400 });
  }

  const depRaw = (url.searchParams.get('departure') ?? '').trim();
  const retRaw = (url.searchParams.get('return') ?? '').trim();

  const depDate = parseOptionalDate(depRaw);
  const retDate = parseOptionalDate(retRaw);
  if (depRaw && !depDate) {
    return NextResponse.json({ error: 'Invalid departure date/time.' }, { status: 400 });
  }
  if (retRaw && !retDate) {
    return NextResponse.json({ error: 'Invalid return date/time.' }, { status: 400 });
  }
  if (depDate && retDate && retDate.getTime() <= depDate.getTime()) {
    return NextResponse.json(
      { error: 'Return time must be after departure time.' },
      { status: 400 }
    );
  }

  const depTarget = depRaw ? depRaw.slice(0, 13) : currentIstHourPrefix();
  const retTarget = retRaw ? retRaw.slice(0, 13) : depTarget;

  try {
    const wRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${harbour.lat}&longitude=${harbour.lon}&hourly=wind_speed_10m,wind_gusts_10m,precipitation&forecast_days=3&timezone=Asia%2FKolkata`,
      { next: { revalidate: 900 } }
    );
    const mRes = await fetch(
      `https://marine-api.open-meteo.com/v1/marine?latitude=${harbour.lat}&longitude=${harbour.lon}&hourly=wave_height&forecast_days=3&timezone=Asia%2FKolkata`,
      { next: { revalidate: 900 } }
    );
    if (!wRes.ok || !mRes.ok) throw new Error('Upstream weather/marine API error');

    const wJson = (await wRes.json()) as {
      hourly: {
        time: string[];
        wind_speed_10m: number[];
        wind_gusts_10m: number[];
        precipitation: number[];
      };
    };
    const mJson = (await mRes.json()) as {
      hourly: {
        wave_height?: number[];
      };
    };

    const pick = (target: string) => {
      const times = wJson.hourly.time;
      let idx = times.findIndex((t) => t.startsWith(target));
      if (idx < 0) idx = 0;
      return {
        time: times[idx] ?? target,
        wind: Math.round(wJson.hourly.wind_speed_10m[idx] ?? 0),
        gust: Math.round(wJson.hourly.wind_gusts_10m[idx] ?? 0),
        rain: Number(wJson.hourly.precipitation[idx] ?? 0),
        wave: Number(mJson.hourly.wave_height?.[idx] ?? 0),
      };
    };

    const departure = pick(depTarget);
    const retWin = pick(retTarget);
    const worst = {
      wind: Math.max(departure.wind, retWin.wind),
      gust: Math.max(departure.gust, retWin.gust),
      wave: Math.max(departure.wave, retWin.wave),
      rain: Math.max(departure.rain, retWin.rain),
    };

    return NextResponse.json({
      harbour,
      departure,
      return: retWin,
      ...marineLevel(worst),
      label: 'LIVE FORECAST',
      source: 'Open-Meteo marine + weather APIs',
      retrievedAt: new Date().toISOString(),
      official: 'https://mausam.imd.gov.in',
      incois: 'https://incois.gov.in',
      disclaimer:
        'Advisory only. Official IMD/INCOIS warnings override every answer. Green is not a safety guarantee.',
    });
  } catch {
    return NextResponse.json({
      harbour,
      departure: { time: depTarget, ...SAMPLE_MARINE },
      return: { time: retTarget, ...SAMPLE_MARINE },
      ...marineLevel(SAMPLE_MARINE),
      label: 'SIMULATED DEMO DATA',
      source: 'Offline sample fallback (live data unavailable)',
      retrievedAt: new Date().toISOString(),
      official: 'https://mausam.imd.gov.in',
      incois: 'https://incois.gov.in',
      disclaimer:
        'Live data unavailable. Do not use sample data for real launch decision. Official IMD/INCOIS warnings override.',
    });
  }
}
