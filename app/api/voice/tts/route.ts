import {NextResponse} from 'next/server';
import {rateLimit} from '../../../../lib/rate.mjs';
import {sarvamFetch,sarvamKeys} from '../../../../lib/sarvam.mjs';
export async function POST(req:Request){
 if(!rateLimit(req,60)) return NextResponse.json({error:'Too many requests'},{status:429});
 if(!sarvamKeys().length) return NextResponse.json({error:'Demo mode: no Sarvam key configured. Browser voice will speak.',demo:true},{status:503});
 const b=await req.json().catch(()=>({}));
 const text=String(b.text||'').trim().slice(0,600);
 if(!text) return NextResponse.json({error:'Text required'},{status:400});
 const language=['te-IN','en-IN','hi-IN'].includes(b.language)?b.language:'te-IN';
 try{
  const r=await sarvamFetch('/text-to-speech',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({inputs:[text],target_language_code:language,speaker:'anushka',model:'bulbul:v2'})});
  if(!r) return NextResponse.json({error:'Demo mode: no Sarvam key configured.',demo:true},{status:503});
  const data=await r.json().catch(()=>({}));
  return NextResponse.json({audio:data.audios?.[0]||null,rawStatus:r.status},{status:r.ok?200:502});
 }catch{
  return NextResponse.json({error:'Voiceover timed out or failed.'},{status:502});
 }
}
