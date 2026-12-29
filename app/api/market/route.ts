import { NextResponse } from 'next/server';
import { compareOffer, PRICES } from '../../../lib/core';
import { rateLimit } from '../../../lib/rate';

export async function GET(req: Request) {
  if (!rateLimit(req)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }
  const url = new URL(req.url);
  const rawFish = (url.searchParams.get('fish') ?? '').trim().toLowerCase();
  const isQuery = url.searchParams.get('mode') === 'query';

  let item = PRICES[0];
  if (rawFish) {
    const matched = PRICES.find(
      (p) => rawFish === p.id || rawFish.includes(p.id) || (p.id === 'prawns' && rawFish.includes('prawn'))
    );
    if (!matched && !isQuery) {
      return NextResponse.json(
        { error: 'Unknown fish species. Choose Vanjaram, Pomfret, Prawns, Sardine, or Mackerel.' },
        { status: 400 }
      );
    }
    if (matched) item = matched;
  }

  const offerRaw = (url.searchParams.get('offer') ?? '').trim();
  let offerNum = 0;
  if (offerRaw) {
    offerNum = Number(offerRaw);
    if (!Number.isFinite(offerNum) || offerNum <= 0) {
      return NextResponse.json(
        { error: 'Buyer offer must be a positive number in Rs/kg.' },
        { status: 400 }
      );
    }
  }

  return NextResponse.json({
    item,
    prices: PRICES,
    comparison: offerNum > 0 ? compareOffer(item.price, offerNum) : null,
    label: 'SIMULATED DEMO DATA',
    source: 'Prototype demo price table; verified harbour feed is roadmap',
    date: new Date().toISOString().slice(0, 10),
    disclaimer:
      'SIMULATED DEMO DATA — reference only, not a live price or guarantee. Actual price depends on size, freshness, grade and demand.',
  });
}
