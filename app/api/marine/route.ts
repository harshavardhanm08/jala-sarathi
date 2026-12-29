import {NextResponse} from 'next/server';
// @ts-ignore
import {HARBOURS,marineLevel,SAMPLE_MARINE} from '../../../lib/core.mjs';
// @ts-ignore
import {rateLimit} from '../../../lib/rate.mjs';
export async function GET(req:Request){
 if(!rateLimit(req)) return NextResponse.json({error:'Too many requests'},{status:429});
 const u=new URL(req.url); const h=HARBOURS.find((x:any)=>x.id===u.searchParams.get('harbour'))||HARBOURS[0];
 const dep=u.searchParams.get('departure')||''; const ret=u.searchParams.get('return')||'';
 try{
  const w=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${h.lat}&longitude=${h.lon}&hourly=wind_speed_10m,wind_gusts_10m,precipitation&forecast_days=3&timezone=Asia%2FKolkata`,{next:{revalidate:900}});
  const m=await fetch(`https://marine-api.open-meteo.com/v1/marine?latitude=${h.lat}&longitude=${h.lon}&hourly=wave_height&forecast_days=3&timezone=Asia%2FKolkata`,{next:{revalidate:900}});
  if(!w.ok||!m.ok) throw new Error('upstream');
  const wj=await w.json(), mj=await m.json();
  const nowIst=new Date(Date.now()+330*60*1000).toISOString().slice(0,13);
  const pick=(time:string)=>{const times=wj.hourly.time as string[];const target=(time||nowIst).slice(0,13);let i=times.findIndex(t=>t.startsWith(target));if(i<0)i=0;return {time:times[i],wind:Math.round(wj.hourly.wind_speed_10m[i]||0),gust:Math.round(wj.hourly.wind_gusts_10m[i]||0),rain:wj.hourly.precipitation[i]||0,wave:mj.hourly.wave_height?.[i]??0};};
  const departure=pick(dep), retWin=pick(ret||dep);
  const worst={wind:Math.max(departure.wind,retWin.wind),gust:Math.max(departure.gust,retWin.gust),wave:Math.max(departure.wave,retWin.wave),rain:Math.max(departure.rain,retWin.rain)};
  return NextResponse.json({harbour:h,departure,return:retWin,...marineLevel(worst),label:'LIVE VERIFIED',source:'Open-Meteo marine + weather APIs',retrievedAt:new Date().toISOString(),official:'https://mausam.imd.gov.in',incois:'https://incois.gov.in',disclaimer:'Advisory only. Official IMD/INCOIS warnings override. Green means no relevant warning found in retrieved data, never safe to go.'});
 }catch{
  return NextResponse.json({harbour:h,departure:{time:dep,...SAMPLE_MARINE},return:{time:ret,...SAMPLE_MARINE},...marineLevel(SAMPLE_MARINE),label:'SIMULATED DEMO DATA',source:'Offline sample fallback (live data unavailable)',retrievedAt:new Date().toISOString(),disclaimer:'Live data unavailable. Do not use sample data for a real launch decision.'});
 }
}
