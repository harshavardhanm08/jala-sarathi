export const HARBOURS=[
 {id:'visakhapatnam',name:'Visakhapatnam Harbour',district:'Visakhapatnam',lat:17.6868,lon:83.2185},
 {id:'kakinada',name:'Kakinada Harbour',district:'Kakinada',lat:16.9891,lon:82.2475},
 {id:'machilipatnam',name:'Machilipatnam',district:'Krishna',lat:16.1875,lon:81.1389},
 {id:'nellore',name:'Krishnapatnam / Nellore coast',district:'SPSR Nellore',lat:14.251,lon:80.123},
 {id:'srikakulam',name:'Kalingapatnam, Srikakulam',district:'Srikakulam',lat:18.336,lon:84.125},
];
export const PRICES=[
 {id:'vanjaram',name:'Vanjaram (Seer fish)',price:520,unit:'Rs/kg',centre:'Visakhapatnam landing centre'},
 {id:'pomfret',name:'Pomfret',price:650,unit:'Rs/kg',centre:'Visakhapatnam landing centre'},
 {id:'prawns',name:'Prawns',price:480,unit:'Rs/kg',centre:'Visakhapatnam landing centre'},
 {id:'sardine',name:'Sardine',price:120,unit:'Rs/kg',centre:'Visakhapatnam landing centre'},
 {id:'mackerel',name:'Mackerel',price:220,unit:'Rs/kg',centre:'Visakhapatnam landing centre'},
];
export function routeIntent(text=''){
 const t=text.toLowerCase();
 const score=(strong,weak)=>(strong.test(t)?3:0)+(weak.test(t)?1:0);
 const market=score(/(rate|price|dhara|ధర|buyer|offer|sell|ammali|kilo)/,/(vanjaram|pomfret|prawn|sardine|mackerel|chepa|fish|చేప|వంజరం|రొయ్య)/);
 const governance=score(/(eligible|eligibility|scheme|sevalo|ban time|dabbulu|పథకం|డబ్బులు|అర్హత)/,/(ban|support|pension|documents|application|ticket|status|దరఖాస్తు)/);
 if(market===0&&governance===0) return 'marine';
 return governance>=market?'governance':'market';
}
export function marineLevel({wind=0,gust=0,wave=0,rain=0}={}){
 if(wind>=55||gust>=75||wave>=3.5) return {level:'RED',label:'Severe conditions in retrieved data',advice:'Do not venture out until official IMD/INCOIS advisory clears.'};
 if(wind>=32||gust>=45||wave>=1.8||rain>=10) return {level:'YELLOW',label:'Caution',advice:'Conditions need care. Check the latest official warning before departure and return.'};
 return {level:'GREEN',label:'No relevant warning found in retrieved data',advice:'Green is not a safety guarantee. Recheck official IMD/INCOIS warnings before launch.'};
}
export function compareOffer(reference,offer){
 if(!reference||!Number.isFinite(offer)||offer<=0) return null;
 const diff=offer-reference; const pct=Math.round((diff/reference)*100);
 return {diff,pct,text:diff===0?'Offer equals the demo reference price.':diff>0?`Offer is Rs ${diff}/kg above the demo reference (${pct}%).`:`Offer is Rs ${Math.abs(diff)}/kg below the demo reference (${Math.abs(pct)}%). Actual price depends on size, freshness and demand.`};
}
export function schemeCheck(a={}){
 const checks=[
  ['Fisher family / boat crew or owner as notified',a.role==='crew'||a.role==='owner'],
  ['Name expected in Fisheries Department verified list',a.verifiedList==='yes'],
  ['Ration card available',a.rationCard==='yes'],
  ['Aadhaar-linked bank account active',a.bankActive==='yes'],
 ];
 const met=checks.filter(([,ok])=>ok).map(([name])=>name);
 const missing=checks.filter(([,ok])=>!ok).map(([name])=>name);
 return {met,missing,outcome:missing.length===0?'appears to match published conditions':'more information / confirmation required',
  checklist:['Aadhaar card (show at office; do not enter number in app)','Ration card','Aadhaar-linked bank passbook','Boat registration / licence where applicable','Landing centre / village or ward secretariat verification']};
}
export const SAMPLE_MARINE={wind:24,gust:36,wave:1.4,rain:0,source:'Sample fallback data',label:'SIMULATED DEMO DATA'};
export function detectLanguage(text=''){
 if(/[\u0C00-\u0C7F]/.test(text)) return 'Telugu';
 const t=' '+text.toLowerCase()+' ';
 if(/\b(anna|repu|samudram|vellacha|vellali|vastaya|entha|dhara|chepa|dabbulu|naaku|nenu|meeru|kavali|cheppandi|roju|ippudu|ekkada|enduku|avuna|kadha|lopu|nundi)\b/.test(t)) return 'Tenglish';
 return 'English';
}
