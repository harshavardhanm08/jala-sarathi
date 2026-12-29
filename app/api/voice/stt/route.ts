import {NextResponse} from 'next/server';
import {rateLimit} from '../../../../lib/rate.mjs';
import {sarvamFetch,sarvamKeys} from '../../../../lib/sarvam.mjs';
export async function POST(req:Request){
 if(!rateLimit(req,30)) return NextResponse.json({error:'Too many requests'},{status:429});
 if(!sarvamKeys().length) return NextResponse.json({error:'Demo mode: no Sarvam key configured. Use browser speech or typed Tenglish.',demo:true},{status:503});
 const form=await req.formData().catch(()=>null);
 const file=form?.get('audio');
 if(!(file instanceof File)) return NextResponse.json({error:'Audio file required'},{status:400});
 if(file.size===0||file.size>8*1024*1024) return NextResponse.json({error:'Audio must be between 1 byte and 8 MB'},{status:413});
 if(file.type&&!file.type.startsWith('audio/')&&file.type!=='application/octet-stream')
  return NextResponse.json({error:'Audio file type not supported'},{status:400});
 const lang=String(form?.get('language')||'te-IN');
 const language=['te-IN','en-IN','hi-IN'].includes(lang)?lang:'te-IN';
 const makeBody=()=>{const out=new FormData();out.append('file',file,file.name||'audio.webm');out.append('model','saaras:v2');out.append('language_code',language);return out;};
 try{
  const r=await sarvamFetch('/speech-to-text',{method:'POST',body:makeBody});
  if(!r) return NextResponse.json({error:'Demo mode: no Sarvam key configured.',demo:true},{status:503});
  const data=await r.json().catch(()=>({}));
  return NextResponse.json({transcript:data.transcript||data.text||'',rawStatus:r.status},{status:r.ok?200:502});
 }catch{
  return NextResponse.json({error:'Voice transcription timed out or failed. Use browser speech or type.'},{status:502});
 }
}
