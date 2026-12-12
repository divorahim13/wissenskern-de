import { createHash } from 'node:crypto';

export function computeEtag(payload: unknown): string {
  const serialized = typeof payload === 'string' ? payload : JSON.stringify(payload);
  const digest = createHash('sha256').update(serialized).digest('hex').slice(0, 20);
  return `"wk-${digest}"`;
}

export function matchesIfNoneMatch(headerValue: string | null, currentEtag: string): boolean {
  if (!headerValue) return false;
  const candidates = headerValue
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  return candidates.includes('*') || candidates.includes(currentEtag);
}

export function buildCacheHeaders(etag: string, status: 'HIT' | 'MISS' | 'REVALIDATED'): Record<string, string> {
  return {
    ETag: etag,
    'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=300',
    'X-WissensKern-Cache': status,
    Vary: 'Accept-Encoding',
  };
}
