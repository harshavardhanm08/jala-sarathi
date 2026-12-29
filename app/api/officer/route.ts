import {NextResponse} from 'next/server';
import {rateLimit} from '../../../lib/rate.mjs';
import {tickets} from '../../../lib/store.mjs';
function authed(req:Request){
 const pass=process.env.OFFICER_DEMO_PASSWORD;
 if(!pass) return false;
 const user=process.env.OFFICER_DEMO_USER||'officer';
 return req.headers.get('x-officer-user')===user&&req.headers.get('x-officer-password')===pass;
}
function denied(){
 return process.env.OFFICER_DEMO_PASSWORD
  ?NextResponse.json({error:'Officer login required'},{status:401})
  :NextResponse.json({error:'Officer dashboard is not configured. Set OFFICER_DEMO_PASSWORD in hosting environment.'},{status:503});
}
export async function GET(req:Request){
 if(!rateLimit(req,30)) return NextResponse.json({error:'Too many requests'},{status:429});
 if(!authed(req)) return denied();
 return NextResponse.json({tickets:[...tickets.values()]});
}
export async function POST(req:Request){
 if(!rateLimit(req,30)) return NextResponse.json({error:'Too many requests'},{status:429});
 if(!authed(req)) return denied();
 const b=await req.json().catch(()=>({}));
 const t=tickets.get(String(b.id||'').trim().toUpperCase());
 if(!t) return NextResponse.json({error:'Ticket not found'},{status:404});
 const allowed=['Submitted for officer review','Verified by officer','Needs documents','Rejected after review'];
 if(!allowed.includes(b.status)) return NextResponse.json({error:'Invalid ticket status'},{status:400});
 t.status=b.status;
 return NextResponse.json({ticket:t});
}
