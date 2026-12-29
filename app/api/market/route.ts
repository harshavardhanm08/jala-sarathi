import {NextResponse} from 'next/server';
import {PRICES,compareOffer} from '../../../lib/core.mjs';
import {rateLimit} from '../../../lib/rate.mjs';
export async function GET(req:Request){
 if(!rateLimit(req)) return NextResponse.json({error:'Too many requests'},{status:429});
 const u=new URL(req.url);
 const q=(u.searchParams.get('fish')||'vanjaram').toLowerCase().trim().slice(0,200);
 const item=PRICES.find(p=>q.includes(p.id)||q.includes(p.name.toLowerCase().split(' ')[0]));
 const generic=/(fish|chepa|చేప|rate|price|dhara|ధర)/.test(q);
 if(!item&&!generic) return NextResponse.json({error:'Unknown fish. Choose vanjaram, pomfret, prawns, sardine or mackerel.'},{status:400});
 const chosen=item||PRICES[0];
 const offerRaw=u.searchParams.get('offer');
 const offer=offerRaw===null||offerRaw===''?0:Number(offerRaw);
 if(!Number.isFinite(offer)||offer<0||offer>100000) return NextResponse.json({error:'Buyer offer must be a number between 0 and 100000.'},{status:400});
 return NextResponse.json({item:chosen,prices:PRICES,comparison:compareOffer(chosen.price,offer),label:'SIMULATED DEMO DATA',source:'Prototype demo price table; verified harbour feed is roadmap',date:new Date().toISOString().slice(0,10),disclaimer:'Reference only. Actual price depends on size, freshness, grade and demand.'});
}
