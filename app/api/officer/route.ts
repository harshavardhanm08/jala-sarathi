import {NextResponse} from 'next/server';
// @ts-ignore
import {tickets} from '../../../lib/store.mjs';
function authed(req:Request){const user=process.env.OFFICER_DEMO_USER||'officer';const pass=process.env.OFFICER_DEMO_PASSWORD||'demo1234';return req.headers.get('x-officer-user')===user&&req.headers.get('x-officer-password')===pass;}
export async function GET(req:Request){if(!authed(req))return NextResponse.json({error:'Officer login required'},{status:401});return NextResponse.json({tickets:[...tickets.values()]});}
export async function POST(req:Request){if(!authed(req))return NextResponse.json({error:'Officer login required'},{status:401});const b=await req.json().catch(()=>({}));const t=tickets.get(String(b.id||'').toUpperCase());if(!t)return NextResponse.json({error:'Ticket not found'},{status:404});t.status=String(b.status||t.status).slice(0,80);return NextResponse.json({ticket:t});}
