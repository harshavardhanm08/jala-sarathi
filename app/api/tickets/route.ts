import {NextResponse} from 'next/server';
// @ts-ignore
import {tickets} from '../../../lib/store.mjs';
export async function GET(req:Request){const id=new URL(req.url).searchParams.get('id')||'';const t=tickets.get(id.toUpperCase());return t?NextResponse.json({ticket:t,label:'USER SUBMITTED',source:'Prototype ticket store'}):NextResponse.json({error:'Ticket not found in prototype store. Demo tickets reset when server restarts.'},{status:404});}
