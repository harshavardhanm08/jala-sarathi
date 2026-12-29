import {NextResponse} from 'next/server';
import {rateLimit} from '../../../lib/rate.mjs';
import {tickets} from '../../../lib/store.mjs';
export async function GET(req:Request){
 if(!rateLimit(req)) return NextResponse.json({error:'Too many requests'},{status:429});
 const id=(new URL(req.url).searchParams.get('id')||'').trim().toUpperCase();
 if(!id) return NextResponse.json({error:'Enter a ticket ID.'},{status:400});
 const t=tickets.get(id);
 return t?NextResponse.json({ticket:t,label:'USER SUBMITTED',source:'Prototype ticket store'})
  :NextResponse.json({error:'Ticket not found in prototype store. Demo tickets reset when server restarts.'},{status:404});
}
