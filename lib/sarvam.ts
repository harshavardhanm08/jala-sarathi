export function sarvamKeys(): string[] {
  return [
    process.env.SARVAM_API_KEY_1,
    process.env.SARVAM_API_KEY_2,
    process.env.SARVAM_API_KEY_3,
    process.env.SARVAM_API_KEY,
  ].filter((k): k is string => Boolean(k && k.trim()));
}

export async function sarvamFetch(
  path: string,
  init: RequestInit,
  timeoutMs = 10_000
): Promise<Response | null> {
  const keys = sarvamKeys();
  if (keys.length === 0) return null;

  let last: Response | null = null;
  for (const key of keys) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const headers = new Headers(init.headers);
      headers.set('api-subscription-key', key);
      const res = await fetch(`https://api.sarvam.ai${path}`, {
        ...init,
        headers,
        signal: controller.signal,
      });
      if (![401, 403, 429].includes(res.status)) {
        return res;
      }
      last = res;
    } finally {
      clearTimeout(timer);
    }
  }
  return last;
}
