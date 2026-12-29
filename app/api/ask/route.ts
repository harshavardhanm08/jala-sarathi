import {NextResponse} from 'next/server';
// @ts-ignore
import {routeIntent} from '../../../lib/core.mjs';
// @ts-ignore
import {rateLimit} from '../../../lib/rate.mjs';
export async function POST(req:Request){if(!rateLimit(req))return NextResponse.json({error:'Too many requests'},{status:429});const b=await req.json().catch(()=>({}));const text=String(b.text||'').slice(0,500);if(!text.trim())return NextResponse.json({error:'Ask a question'},{status:400});return NextResponse.json({intent:routeIntent(text),text});}
