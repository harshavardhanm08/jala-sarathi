import {NextResponse} from 'next/server';
// @ts-ignore
import {sarvamFetch,sarvamKeys} from '../../../../lib/sarvam.mjs';
export async function POST(req:Request){
 if(!sarvamKeys().length)return NextResponse.json({error:'Demo mode: no Sarvam key configured. Use browser speech or typed Tenglish.',demo:true},{status:503});
 const form=await req.formData();const file=form.get('audio');if(!(file instanceof File))return NextResponse.json({error:'Audio file required'},{status:400});
 if(file.size>8*1024*1024)return NextResponse.json({error:'Audio too large'},{status:413});
 const out=new FormData();out.append('file',file);out.append('model','saaras:v2');out.append('language_code',String(form.get('language')||'te-IN'));
 const r=await sarvamFetch('/speech-to-text',{method:'POST',body:out});const data=await r.json().catch(()=>({}));
 return NextResponse.json({transcript:data.transcript||data.text||'',rawStatus:r.status},{status:r.ok?200:502});
}
