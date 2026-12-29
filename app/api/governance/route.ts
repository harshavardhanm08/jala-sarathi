import {NextResponse} from 'next/server';
import {HARBOURS,schemeCheck} from '../../../lib/core.mjs';
import {rateLimit} from '../../../lib/rate.mjs';
import {makeTicket} from '../../../lib/store.mjs';
export async function POST(req:Request){
 if(!rateLimit(req)) return NextResponse.json({error:'Too many requests'},{status:429});
 const b=await req.json().catch(()=>({}));
 const role=['crew','owner','other'].includes(b.role)?b.role:'other';
 const yesNo=(v:unknown)=>v==='yes'?'yes':'no';
 const harbour=HARBOURS.some(h=>h.id===b.harbour)?b.harbour:'visakhapatnam';
 const clean={role,verifiedList:yesNo(b.verifiedList),rationCard:yesNo(b.rationCard),bankActive:yesNo(b.bankActive)};
 const result=schemeCheck(clean);
 const ticket=b.createTicket===true?makeTicket({type:'Matsyakarula Sevalo draft',harbour,outcome:result.outcome}):null;
 return NextResponse.json({scheme:'Matsyakarula Sevalo',amount:'Rs 20,000 per eligible family',ban:'61-day marine fishing ban, 15 April - 14 June',...result,ticket,label:'OFFICIAL DOCUMENT',source:'AP Fisheries Department scheme information (fisheries.ap.gov.in)',retrievedAt:new Date().toISOString(),disclaimer:'Preliminary check only. Final eligibility is decided by Fisheries Department verification and officer approval.'});
}
