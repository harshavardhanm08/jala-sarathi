export function sarvamKeys(){return [process.env.SARVAM_API_KEY_1,process.env.SARVAM_API_KEY_2,process.env.SARVAM_API_KEY_3,process.env.SARVAM_API_KEY].filter(Boolean);}
export async function sarvamFetch(path,init={}){
 const keys=sarvamKeys(); if(!keys.length) return null;
 let last=null,lastError=null;
 for(const key of keys){
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),15000);
  try{
   const body=typeof init.body==='function'?init.body():init.body;
   const r=await fetch('https://api.sarvam.ai'+path,{...init,body,signal:controller.signal,headers:{...(init.headers||{}),'api-subscription-key':key}});
   if(![401,403,429].includes(r.status)) return r;
   last=r;
  }catch(e){lastError=e;}
  finally{clearTimeout(timer);}
 }
 if(last) return last;
 throw lastError||new Error('Sarvam request failed');
}
