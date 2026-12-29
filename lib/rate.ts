const hits = new Map<string, number[]>();

export function rateLimit(req: Request, limit = 60): boolean {
  const forwarded = req.headers.get('x-forwarded-for');
  const ip = forwarded ? forwarded.split(',')[0].trim() : 'local';
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((ts) => now - ts < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length <= limit;
}
