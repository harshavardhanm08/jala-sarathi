const hits=new Map();
export function rateLimit(req,limit=60){const ip=req.headers.get('x-forwarded-for')||'local';const now=Date.now();const arr=(hits.get(ip)||[]).filter(x=>now-x<60000);arr.push(now);hits.set(ip,arr);return arr.length<=limit;}
