import {NextResponse} from 'next/server';
import {HARBOURS,marineLevel,SAMPLE_MARINE} from '../../../lib/core.mjs';
import {rateLimit} from '../../../lib/rate.mjs';

function validLocalTime(v:string){
 if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(v)) return false;
 const d=new Date(v+':00+05:30');
 return !Number.isNaN(d.getTime());
}
function currentIstHourPrefix(){
 const ist=new Date(Date.now()+5.5*60*60*1000);
 const pad=(n:number)=>String(n).padStart(2,'0');
 return `${ist.getUTCFullYear()}-${pad(ist.getUTCMonth()+1)}-${pad(ist.getUTCDate())}T${pad(ist.getUTCHours())}`;
}
export async function GET(req:Request){
 if(!rateLimit(req)) return NextResponse.json({error:'Too many requests'},{status:429});
 const u=new URL(req.url);
 const h=HARBOURS.find(x=>x.id===u.searchParams.get('harbour'))||HARBOURS[0];
 const dep=(u.searchParams.get('departure')||'').trim();
 const ret=(u.searchParams.get('return')||'').trim();
 if((dep&&!validLocalTime(dep))||(ret&&!validLocalTime(ret)))
  return NextResponse.json({error:'Departure and return must be valid date-times.'},{status:400});
 if(ret&&!dep)
  return NextResponse.json({error:'Choose a departure time before the return time.'},{status:400});
 if(dep&&ret&&ret<=dep)
  return NextResponse.json({error:'Return time must be after departure time.'},{status:400});
 try{
  const w=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${h.lat}&longitude=${h.lon}&hourly=wind_speed_10m,wind_gusts_10m,precipitation&forecast_days=3&timezone=Asia%2FKolkata`,{next:{revalidate:900}});
  const m=await fetch(`https://marine-api.open-meteo.com/v1/marine?latitude=${h.lat}&longitude=${h.lon}&hourly=wave_height&forecast_days=3&timezone=Asia%2FKolkata`,{next:{revalidate:900}});
  if(!w.ok||!m.ok) throw new Error('upstream');
  const wj=await w.json(), mj=await m.json();
  const times:string[]=wj.hourly?.time||[];
  if(!times.length) throw new Error('upstream');
  const pick=(time:string)=>{
   const prefix=time?time.slice(0,13):currentIstHourPrefix();
   let i=times.findIndex(t=>t.startsWith(prefix));
   if(i<0) i=times.findIndex(t=>t>prefix);
   if(i<0) i=times.length-1;
   return {time:times[i],wind:Math.round(wj.hourly.wind_speed_10m?.[i]||0),gust:Math.round(wj.hourly.wind_gusts_10m?.[i]||0),rain:wj.hourly.precipitation?.[i]||0,wave:mj.hourly?.wave_height?.[i]??0};
  };
  const departure=pick(dep), retWin=pick(ret||dep);
  const worst={wind:Math.max(departure.wind,retWin.wind),gust:Math.max(departure.gust,retWin.gust),wave:Math.max(departure.wave,retWin.wave),rain:Math.max(departure.rain,retWin.rain)};
  const level=marineLevel(worst);
  return NextResponse.json({harbour:h,departure,return:retWin,...level,advisoryLabel:level.label,label:'LIVE FORECAST',source:'Open-Meteo marine + weather forecast APIs',retrievedAt:new Date().toISOString(),official:'https://mausam.imd.gov.in',incois:'https://incois.gov.in',disclaimer:'Advisory only. Official IMD/INCOIS warnings override. Green means no relevant warning found in retrieved data, never safe to go.'});
 }catch{
  const level=marineLevel(SAMPLE_MARINE);
  return NextResponse.json({harbour:h,departure:{time:dep,...SAMPLE_MARINE},return:{time:ret,...SAMPLE_MARINE},...level,advisoryLabel:level.label,label:'SIMULATED DEMO DATA',source:'Offline sample fallback (live data unavailable)',retrievedAt:new Date().toISOString(),disclaimer:'Live data unavailable. Do not use sample data for a real launch decision.'});
 }
}
