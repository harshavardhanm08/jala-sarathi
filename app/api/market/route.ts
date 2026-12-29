import {NextResponse} from 'next/server';
// @ts-ignore
import {PRICES,compareOffer} from '../../../lib/core.mjs';
export async function GET(req:Request){const u=new URL(req.url);const q=(u.searchParams.get('fish')||'vanjaram').toLowerCase();const item=PRICES.find((p:any)=>q.includes(p.id))||PRICES[0];const offer=Number(u.searchParams.get('offer')||0);return NextResponse.json({item,prices:PRICES,comparison:compareOffer(item.price,offer),label:'SIMULATED DEMO DATA',source:'Prototype demo price table; verified harbour feed is roadmap',date:new Date().toISOString().slice(0,10),disclaimer:'Reference only. Actual price depends on size, freshness, grade and demand.'});}
