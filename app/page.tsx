'use client';
import {useEffect,useRef,useState} from 'react';
import {HARBOURS,PRICES,detectLanguage} from '../lib/core.mjs';
type Lang='Telugu'|'Tenglish'|'English';
type Answer=Record<string,any>&{type:string;label:string;voiceText:string;displayLanguage:Lang};
type Ticket={id:string;status:string};
type Activity={intent:string;specialist:string;lang:string;label:string;latency:number;at:string};

const SAMPLES:Record<Lang,string[]>={Tenglish:['Repu samudram ki vellacha?','Ee roju vanjaram rate entha?','Ban time lo dabbulu vastaya? Nenu eligible na?'],Telugu:['రేపు సముద్రంలోకి వెళ్లవచ్చా?','ఈరోజు వంజరం ధర ఎంత?','పథకం డబ్బులు వస్తాయా? నేను అర్హుడినా?'],English:['Can I go to sea tomorrow?','What is vanjaram price today?','Will I get scheme money during ban?']};
const UI:Record<Lang,{ready:string;placeholder:string}>={Tenglish:{ready:'Ready anna. Mic tap cheyandi leda Tenglish lo type cheyandi.',placeholder:'Tenglish lo type cheyandi: Repu samudram ki vellacha?'},Telugu:{ready:'సిద్ధం. మైక్ నొక్కండి లేదా తెలుగులో టైప్ చేయండి.',placeholder:'తెలుగులో టైప్ చేయండి: రేపు సముద్రంలోకి వెళ్లవచ్చా?'},English:{ready:'Ready. Tap mic or type in English.',placeholder:'Type in English: Can I go to sea tomorrow?'}};

export default function Home(){
 const [harbour,setHarbour]=useState('visakhapatnam');
 const [departure,setDeparture]=useState('');
 const [ret,setRet]=useState('');
 const [language,setLanguage]=useState<Lang>('Tenglish');
 const [query,setQuery]=useState('');
 const [answer,setAnswer]=useState<Answer|null>(null);
 const [status,setStatus]=useState(UI.Tenglish.ready);
 const [listening,setListening]=useState(false);
 const [online,setOnline]=useState(true);
 const [offer,setOffer]=useState('');
 const [fish,setFish]=useState('vanjaram');
 const [scheme,setScheme]=useState({role:'crew',verifiedList:'yes',rationCard:'yes',bankActive:'yes'});
 const [ticketId,setTicketId]=useState('');
 const [ticket,setTicket]=useState<{ticket?:Ticket;error?:string}|null>(null);
 const [activity,setActivity]=useState<Activity[]>([]);
 const [answersToday,setAnswersToday]=useState(0);
 const [officer,setOfficer]=useState({user:'officer',password:'',tickets:[] as Ticket[]});
 const recRef=useRef<{stop:()=>void}|null>(null);
 const recorderRef=useRef<MediaRecorder|null>(null);
 const [officerMsg,setOfficerMsg]=useState('');

 useEffect(()=>{try{const k='jala-answers-'+new Date().toISOString().slice(0,10);setAnswersToday(Number(localStorage.getItem(k)||0));}catch{}
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('visible')}),{threshold:.12});
  document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
  setOnline(navigator.onLine);const on=()=>setOnline(true),off=()=>setOnline(false);window.addEventListener('online',on);window.addEventListener('offline',off);return()=>{window.removeEventListener('online',on);window.removeEventListener('offline',off);}},[]);

 function chooseLanguage(l:string){const lang=(['Telugu','Tenglish','English'].includes(l)?l:'Tenglish') as Lang;setLanguage(lang);setStatus(UI[lang].ready);}
 function record(intent:string,lang:string,label:string,started:number){
  const specialist=intent==='marine'?'Marine Intelligence':intent==='market'?'Market Intelligence':'Fisheries Governance';
  const latency=Math.max(1,Math.round(performance.now()-started));
  setActivity(a=>[{intent,specialist,lang,label,latency,at:new Date().toLocaleTimeString('en-IN')},...a].slice(0,5));
  try{const k='jala-answers-'+new Date().toISOString().slice(0,10);const n=Number(localStorage.getItem(k)||0)+1;localStorage.setItem(k,String(n));setAnswersToday(n);}catch{}
 }
 async function fetchJson(url:string,init?:RequestInit){
  const r=await fetch(url,init);
  const d=await r.json().catch(()=>({}));
  if(!r.ok) throw new Error(d.error||`Request failed (${r.status})`);
  return d;
 }
 function speak(text:string,lang:Lang=language){
  fetch('/api/voice/tts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text,language:lang==='English'?'en-IN':'te-IN'})})
   .then(r=>r.json()).then(d=>{if(d.audio){new Audio('data:audio/wav;base64,'+d.audio).play();}else{browserSpeak(text,lang);}}).catch(()=>browserSpeak(text,lang));
 }
 function browserSpeak(text:string,lang:Lang=language){try{const u=new SpeechSynthesisUtterance(text);u.lang=lang==='English'?'en-IN':'te-IN';speechSynthesis.cancel();speechSynthesis.speak(u);}catch{}}
 async function ask(text:string){
  const q=text.trim(); if(!q){setStatus('Type or speak a question first.');return;}
  const lang=detectLanguage(q); setLanguage(lang); setQuery(q); setStatus('Checking…');
  try{
   const d=await fetchJson('/api/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:q})});
   if(d.intent==='market') return await market(q,lang);
   if(d.intent==='governance') return await governance(false,lang);
   return await marine(lang);
  }catch(e){setStatus(e instanceof Error?e.message:'Could not check. Try again or type your question.');}
 }
 async function marine(lang:Lang=language){
  const started=performance.now();
  if(ret&&!departure){setStatus('Choose a departure time before the return time.');return;}
  if(departure&&ret&&ret<=departure){setStatus('Return time must be after departure time.');return;}
  try{
   const p=new URLSearchParams({harbour,departure,return:ret});
   const d=await fetchJson('/api/marine?'+p);
   const voiceText=lang==='Telugu'?`${d.harbour.name}. ${d.level==='GREEN'?'మీ ప్రయాణ సమయంలో సంబంధిత హెచ్చరిక కనిపించలేదు.':d.level==='YELLOW'?'జాగ్రత్త అవసరం. అధికారిక హెచ్చరిక చూడండి.':'తీవ్ర పరిస్థితులు ఉన్నాయి. సముద్రంలోకి వెళ్లకండి.'} గాలి గంటకు ${d.departure.wind} కిలోమీటర్లు, అలలు ${d.departure.wave} మీటర్లు. IMD, INCOIS హెచ్చరికలే తుది నిర్ణయం.`:lang==='Tenglish'?`${d.harbour.name}. ${d.level==='GREEN'?'Mee trip time lo warning emi kanipinchaledu anna.':d.level==='YELLOW'?'Jagratha anna, official warning chudandi.':'Severe conditions unnayi anna, samudram loki vellakandi.'} Wind ${d.departure.wind} km/h, waves ${d.departure.wave} metres. IMD, INCOIS warning vaste adhe final.`:`${d.harbour.name}. ${d.advisoryLabel||d.label}. Wind ${d.departure.wind} kilometres per hour, waves ${d.departure.wave} metres. ${d.advice}`;
   setAnswer({type:'marine',voiceText,displayLanguage:lang,...d});
   setStatus('Marine advisory ready.'); record('marine',lang,d.label,started); speak(voiceText,lang);
  }catch(e){setStatus(e instanceof Error?e.message:'Marine check failed. Try again.');}
 }
 async function market(q='',lang:Lang=language){
  const started=performance.now();
  const offerNum=offer.trim()===''?0:Number(offer);
  if(!Number.isFinite(offerNum)||offerNum<0||offerNum>100000){setStatus('Buyer offer must be a number between 0 and 100000.');return;}
  try{
   const p=new URLSearchParams({fish:q||fish,offer:offer.trim()});
   const d=await fetchJson('/api/market?'+p);
   const voiceText=lang==='Telugu'?`${d.item.name} సూచన ధర కిలోకు ${d.item.price} రూపాయలు. ఇది నమూనా డేటా, అసలు హార్బర్ ధర నిర్ధారించుకోండి.`:lang==='Tenglish'?`${d.item.name} reference price kilo ki ${d.item.price} rupees anna. Idhi simulated demo data, real harbour price confirm chesukondi.`:`${d.item.name} reference price is ${d.item.price} rupees per kg. This is simulated demo data.`;
   setAnswer({type:'market',voiceText,displayLanguage:lang,...d});
   setStatus('Fish reference price ready. Demo data.'); record('market',lang,d.label||'SIMULATED DEMO DATA',started); speak(voiceText,lang);
  }catch(e){setStatus(e instanceof Error?e.message:'Price check failed. Try again.');}
 }
 async function governance(create:boolean,lang:Lang=language){
  const started=performance.now();
  try{
   const d=await fetchJson('/api/governance',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...scheme,harbour,createTicket:create})});
   const voiceText=lang==='Telugu'?`మత్స్యకారుల సేవలో. మీ వివరాలు ప్రాథమికంగా ${d.missing.length===0?'ప్రచురించిన షరతులకు సరిపోతున్నాయి':'ఇంకా నిర్ధారణ అవసరం'}. తుది నిర్ణయం మత్స్య శాఖదే.`:lang==='Tenglish'?`Matsyakarula Sevalo. Mee details preliminary ga ${d.missing.length===0?'published conditions ki match avutunnayi anna':'inka confirmation kavali anna'}. Final decision Fisheries Department dhe.`:`Matsyakarula Sevalo. Your information ${d.outcome}. Final decision is by the Fisheries Department.`;
   setAnswer({type:'governance',voiceText,displayLanguage:lang,...d});
   setStatus(create?'Draft ticket created for officer review.':'Preliminary scheme check ready.');
   record('governance',lang,d.label||'OFFICIAL DOCUMENT',started); speak(voiceText,lang);
  }catch(e){setStatus(e instanceof Error?e.message:'Scheme check failed. Try again.');}
 }
 function browserMic(){
  const SR=(window as unknown as {SpeechRecognition?:new()=>any;webkitSpeechRecognition?:new()=>any}).SpeechRecognition||(window as unknown as {webkitSpeechRecognition?:new()=>any}).webkitSpeechRecognition;
  if(!SR){setListening(false);setStatus('Browser voice not supported here. Type your question or tap a sample.');return;}
  const rec=new SR(); recRef.current=rec; rec.lang=language==='English'?'en-IN':'te-IN'; rec.interimResults=false;
  rec.onstart=()=>{setListening(true);setStatus('Listening… speak now. Tap mic again to stop.');};
  rec.onresult=(e:any)=>{const t=e.results[0][0].transcript;setQuery(t);ask(t);};
  rec.onerror=()=>{setListening(false);setStatus('Mic could not hear clearly. Try again or type.');};
  rec.onend=()=>setListening(false);
  try{rec.start();}catch{setListening(false);setStatus('Mic could not start. Type your question.');}
 }
 async function mic(){
  if(listening){
   if(recorderRef.current&&recorderRef.current.state!=='inactive'){recorderRef.current.stop();return;}
   try{recRef.current?.stop();}catch{}
   setListening(false); return;
  }
  if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==='undefined'){browserMic();return;}
  try{
   const stream=await navigator.mediaDevices.getUserMedia({audio:true});
   const chunks:Blob[]=[];
   const recorder=new MediaRecorder(stream);
   recorderRef.current=recorder;
   recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
   recorder.onerror=()=>{stream.getTracks().forEach(t=>t.stop());setListening(false);setStatus('Recording failed. Trying browser voice…');browserMic();};
   recorder.onstop=async()=>{
    stream.getTracks().forEach(t=>t.stop()); setListening(false);
    const blob=new Blob(chunks,{type:recorder.mimeType||'audio/webm'});
    if(!blob.size){setStatus('No audio recorded. Try again or type.');return;}
    setStatus('Transcribing…');
    try{
     const form=new FormData();
     form.append('audio',blob,'question.webm');
     form.append('language',language==='English'?'en-IN':'te-IN');
     const d=await fetchJson('/api/voice/stt',{method:'POST',body:form});
     const transcript=String(d.transcript||'').trim();
     if(!transcript) throw new Error('No transcript');
     setQuery(transcript); await ask(transcript);
    }catch{
     setStatus('Sarvam transcription unavailable. Trying browser voice…');
     browserMic();
    }
   };
   recorder.start(); setListening(true); setStatus('Listening… speak now. Tap mic again to stop.');
  }catch{
   setListening(false);
   setStatus('Mic permission unavailable. Trying browser voice or type your question.');
   browserMic();
  }
 }
 async function track(){
  const id=ticketId.trim().toUpperCase();
  if(!id){setTicket({error:'Enter a ticket ID.'});return;}
  setTicketId(id);
  try{setTicket(await fetchJson('/api/tickets?id='+encodeURIComponent(id)));}
  catch(e){setTicket({error:e instanceof Error?e.message:'Ticket lookup failed.'});}
 }
 async function officerLogin(){
  try{
   const d=await fetchJson('/api/officer',{headers:{'x-officer-user':officer.user,'x-officer-password':officer.password}});
   setOfficer(o=>({...o,tickets:d.tickets||[]}));
   setOfficerMsg(d.tickets?.length?`Logged in. ${d.tickets.length} ticket(s) found.`:'Logged in. No tickets yet.');
  }catch(e){
   setOfficer(o=>({...o,tickets:[]}));
   setOfficerMsg(e instanceof Error?e.message:'Officer login failed');
  }
 }
 async function officerStatus(id:string,statusText:string){
  try{
   await fetchJson('/api/officer',{method:'POST',headers:{'Content-Type':'application/json','x-officer-user':officer.user,'x-officer-password':officer.password},body:JSON.stringify({id,status:statusText})});
   await officerLogin();
  }catch(e){setOfficerMsg(e instanceof Error?e.message:'Could not update ticket.');}
 }

 return <main>
  <header className="hero">
   <div className="brand"><img src="/icon.svg" alt="Jala Sarathi logo"/><div><strong>Jala Sarathi</strong><span>Voice companion for fisherfolk</span></div></div>
   <div className="net">{online?'● Online':'○ Offline — cached shell'} · {new Date().toLocaleDateString('en-IN')}</div>
   <div className="sun" aria-hidden="true"></div>
   <div className="langChips" role="group" aria-label="Answer language">{['Telugu','Tenglish','English'].map(l=><button key={l} className={language===l?'chip active':'chip'} onClick={()=>chooseLanguage(l)} aria-pressed={language===l}>{l==='Telugu'?'తెలుగు':l}</button>)}</div>
   <h1>Can I go to sea today?<br/><em>Ask by voice.</em></h1>
   <p>One voice agent, three specialists — marine advisory, fish reference price and scheme guidance for Andhra Pradesh fisherfolk.</p>
   <div className="controls">
    <label>Harbour<select value={harbour} onChange={e=>setHarbour(e.target.value)}>{HARBOURS.map(h=><option key={h.id} value={h.id}>{h.name}</option>)}</select></label>
    <label>Departure<input type="datetime-local" value={departure} onChange={e=>setDeparture(e.target.value)}/></label>
    <label>Return<input type="datetime-local" value={ret} onChange={e=>setRet(e.target.value)}/></label>
    <label>Language<select value={language} onChange={e=>chooseLanguage(e.target.value)}><option>Tenglish</option><option>Telugu</option><option>English</option></select></label>
   </div>
  <svg className="waves" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true"><path className="wave wave1" d="M0 70 Q150 30 300 70 T600 70 T900 70 T1200 70 V120 H0 Z"/><path className="wave wave2" d="M0 90 Q150 55 300 90 T600 90 T900 90 T1200 90 V120 H0 Z"/></svg>
  </header>

  <section className="voice card reveal">
   <button className={listening?'mic listening':'mic'} onClick={mic} aria-label="Speak to Jala Sarathi">🎙</button>
   <p className="status" role="status">{status}</p>
   <p className="consent">Mic is used only to transcribe your question. No raw voice is stored. Demo mode works without keys.</p>
   <div className="samples">{SAMPLES[language].map((s:string)=><button key={s} onClick={()=>ask(s)}>{s}</button>)}</div>
   <form onSubmit={e=>{e.preventDefault();ask(query);}} className="ask">
    <input value={query} onChange={e=>setQuery(e.target.value)} placeholder={UI[language].placeholder} aria-label="Type your question"/>
    <button type="submit">Ask</button>
   </form>
  </section>

  <section className="card activity reveal" aria-live="polite">
   <div className="activityHead"><span className="tag">Agent activity</span><span className="routeBadge">{activity[0]?`${activity[0].intent} → ${activity[0].specialist}`:'Waiting for first question'}</span></div>
   {activity.length===0?<p className="consent">Ask by voice or text. Routing, source label and response time will appear here. No personal data is logged.</p>:
   <ol className="activityLog">{activity.map((a,i)=><li key={i}><b>{a.at}</b><span>Language: {a.lang}</span><span>Intent: {a.intent}</span><span>Specialist: {a.specialist}</span><span className="dataChip">{a.label}</span><span>{a.latency} ms</span><span>Voiceover ready</span></li>)}</ol>}
   <div className="statsStrip"><div><b>{answersToday}</b><span>Answers today (this device)</span></div><div><b>3</b><span>Specialists</span></div><div><b>3</b><span>Languages</span></div><div><b>9</b><span>Routing eval cases</span></div><div><b>{online?'Live data':'Offline'}</b><span>Marine mode</span></div></div>
  </section>

  <section className="grid reveal">
   <article className="card specialist"><span className="tag">Marine Intelligence</span><h2>Harbour advisory</h2><p>Location, departure and return windows. Cyclone and severe-weather banner logic with IMD/INCOIS links.</p><button onClick={()=>marine()}>Check advisory</button></article>
   <article className="card specialist"><span className="tag">Market Intelligence</span><h2>Fish reference price</h2>
    <label>Fish<select value={fish} onChange={e=>setFish(e.target.value)}>{PRICES.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
    <label>Buyer offer Rs/kg<input inputMode="numeric" value={offer} onChange={e=>setOffer(e.target.value)} placeholder="450"/></label>
    <button onClick={()=>market()}>Check price</button></article>
   <article className="card specialist"><span className="tag">Fisheries Governance</span><h2>Scheme sahayam</h2>
    <label>I am<select value={scheme.role} onChange={e=>setScheme({...scheme,role:e.target.value})}><option value="crew">Boat crew</option><option value="owner">Boat owner</option><option value="other">Other</option></select></label>
    <label>Verified list?<select value={scheme.verifiedList} onChange={e=>setScheme({...scheme,verifiedList:e.target.value})}><option value="yes">Yes</option><option value="no">Not sure</option></select></label>
    <label>Ration card?<select value={scheme.rationCard} onChange={e=>setScheme({...scheme,rationCard:e.target.value})}><option value="yes">Yes</option><option value="no">No</option></select></label>
    <label>Bank active?<select value={scheme.bankActive} onChange={e=>setScheme({...scheme,bankActive:e.target.value})}><option value="yes">Yes</option><option value="no">No</option></select></label>
    <div className="row"><button onClick={()=>governance(false)}>Check</button><button className="coral" onClick={()=>governance(true)}>Create draft ticket</button></div></article>
  </section>

  {answer&&<section className={'card answer '+(answer.level||'')} aria-live="polite">
   <span className="label">{answer.label} · {answer.displayLanguage||language}</span>{answer.voiceText&&<><p className="voiceText">{answer.voiceText}</p><button onClick={()=>speak(answer.voiceText,answer.displayLanguage||language)}>🔊 Hear again</button></>}
   {answer.type==='marine'&&<><h2>{answer.level}: {answer.advice}</h2>
    <div className="stats"><div><b>{answer.departure.wind} km/h</b><span>Departure wind</span></div><div><b>{answer.departure.wave} m</b><span>Waves</span></div><div><b>{answer.return.wind} km/h</b><span>Return wind</span></div><div><b>{answer.return.wave} m</b><span>Return waves</span></div></div>
    <p>{answer.harbour.name}, {answer.harbour.district}. Departure {answer.departure.time||'now'} · Return {answer.return.time||'same window'}.</p>
    {answer.level==='RED'&&<p className="alert">Severe-weather alert: follow official cyclone/coastal warnings immediately.</p>}
    <p className="source">Source: {answer.source} · Retrieved {new Date(answer.retrievedAt).toLocaleString('en-IN')} · <a href="https://mausam.imd.gov.in" target="_blank" rel="noreferrer">IMD</a> · <a href="https://incois.gov.in" target="_blank" rel="noreferrer">INCOIS</a></p></>}
   {answer.type==='market'&&<><h2>{answer.item.name}: Rs {answer.item.price}/kg</h2><p>{answer.item.centre} · {answer.date}</p>{answer.comparison&&<p>{answer.comparison.text}</p>}
    <ul>{answer.prices.map((p:{id:string;name:string;price:number})=><li key={p.id}>{p.name} — Rs {p.price}/kg</li>)}</ul><p className="source">Source: {answer.source}</p></>}
   {answer.type==='governance'&&<><h2>{answer.scheme}: {answer.amount}</h2><p>{answer.ban}. Preliminary outcome: <b>{answer.outcome}</b>.</p>
    <h3>Document checklist</h3><ul>{answer.checklist.map((c:string)=><li key={c}>{c}</li>)}</ul>
    {answer.missing.length>0&&<p>Confirm: {answer.missing.join('; ')}</p>}
    {answer.ticket&&<p className="ticket">Ticket ID: <b>{answer.ticket.id}</b> · {answer.ticket.status}</p>}
    <p className="source">Source: {answer.source} · {new Date(answer.retrievedAt).toLocaleString('en-IN')}</p></>}
   <p className="disclaimer">{answer.disclaimer}</p>
  </section>}

  <section className="grid two">
   <article className="card"><h2>Track ticket</h2><div className="ask"><input value={ticketId} onChange={e=>setTicketId(e.target.value)} placeholder="JS-XXXXXX"/><button onClick={track}>Track</button></div>
    {ticket&&<p>{ticket.ticket?`${ticket.ticket.id}: ${ticket.ticket.status}`:ticket.error}</p>}</article>
   <article className="card"><h2>Officer dashboard (demo)</h2>
    <label>User<input value={officer.user} onChange={e=>setOfficer({...officer,user:e.target.value})}/></label>
    <label>Password<input type="password" value={officer.password} onChange={e=>setOfficer({...officer,password:e.target.value})} placeholder="Set in hosting env"/></label>
    <button onClick={officerLogin}>View tickets</button>
    {officerMsg&&<p>{officerMsg}</p>}
    {officer.tickets.map(t=><div key={t.id} className="officerRow"><span>{t.id} · {t.status}</span><button onClick={()=>officerStatus(t.id,'Verified by officer')}>Verify</button></div>)}
   </article>
  </section>

  <footer>
   <p><b>Jala Sarathi</b> · Keyboard Smashers AG-116 · AGENTRON prototype, not an official government website.</p>
   <p>Advisory only. Official IMD/INCOIS warnings override every answer. In emergency, contact official services / Indian Coast Guard. No Aadhaar, bank details or raw voice stored.</p>
   <p>Contact: team Keyboard Smashers · Data labels show source and time on every answer.</p>
  </footer>
 </main>;
}
