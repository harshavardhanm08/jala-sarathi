import {NextResponse} from 'next/server';
// @ts-ignore
import {schemeCheck} from '../../../lib/core.mjs';
// @ts-ignore
import {makeTicket} from '../../../lib/store.mjs';
export async function POST(req:Request){const b=await req.json().catch(()=>({}));const result=schemeCheck(b);const ticket=b.createTicket?makeTicket({type:'Matsyakarula Sevalo draft',harbour:b.harbour||'visakhapatnam',outcome:result.outcome}):null;return NextResponse.json({scheme:'Matsyakarula Sevalo',amount:'Rs 20,000 per eligible family',ban:'61-day marine fishing ban, 15 April - 14 June',...result,ticket,label:'OFFICIAL DOCUMENT',source:'AP Fisheries Department scheme information (fisheries.ap.gov.in)',retrievedAt:new Date().toISOString(),disclaimer:'Preliminary check only. Final eligibility is decided by Fisheries Department verification and officer approval.'});}
