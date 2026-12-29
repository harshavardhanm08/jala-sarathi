import {NextResponse} from 'next/server';
// @ts-ignore
import {sarvamFetch,sarvamKeys} from '../../../../lib/sarvam.mjs';
export async function POST(req:Request){
 if(!sarvamKeys().length)return NextResponse.json({audio:null,demo:true,message:'Demo mode: no Sarvam key configured. Browser voice will speak.'},{status:200});
 const b=await req.json().catch(()=>({}));const text=String(b.text||'').slice(0,600);if(!text)return NextResponse.json({error:'Text required'},{status:400});
 const r=await sarvamFetch('/text-to-speech',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({inputs:[text],target_language_code:b.language||'te-IN',speaker:'anushka',model:'bulbul:v2'})});
 const data=await r.json().catch(()=>({}));return NextResponse.json({audio:data.audios?.[0]||null,rawStatus:r.status},{status:r.ok?200:502});
}
