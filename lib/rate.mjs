const hits=new Map();
export function rateLimit(req,limit=60){
 const ip=(req.headers.get('x-forwarded-for')||'local').split(',')[0].trim()||'local';
 const now=Date.now();
 if(hits.size>500){for(const [k,v] of hits){const fresh=v.filter(x=>now-x<60000);if(fresh.length)hits.set(k,fresh);else hits.delete(k);}}
 const arr=(hits.get(ip)||[]).filter(x=>now-x<60000);
 arr.push(now); hits.set(ip,arr);
 return arr.length<=limit;
}
