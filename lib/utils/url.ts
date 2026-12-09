import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';

const BLOCKED_HOST = /^(localhost|.*\.localhost|.*\.local)$/i;

// Fail closed: anything that is not a clearly public IP counts as private.
export function isPrivateAddress(address: string): boolean {
  const version = isIP(address);
  if (version === 4) {
    const [a, b] = address.split('.').map(Number);
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 192 && b === 0) ||
      (a === 198 && (b === 18 || b === 19 || b === 51)) ||
      (a === 203 && b === 0) ||
      (a === 100 && b >= 64 && b <= 127) ||
      a >= 224
    );
  }
  if (version === 6) {
    const lower = address.toLowerCase();
    if (lower === '::' || lower === '::1') return true;
    if (/^fe[89ab]/.test(lower)) return true; // link-local
    if (/^f[cd]/.test(lower)) return true; // unique local
    if (/^ff/.test(lower)) return true; // multicast
    if (/^2001:db8:/.test(lower)) return true; // documentation

    const embedded = lower.match(/(\d+\.\d+\.\d+\.\d+)$/);
    if (embedded) return isPrivateAddress(embedded[1]);

    if (lower.startsWith('2002:')) {
      // 6to4 embeds the IPv4 address in the next two hextets.
      const [, first = '', second = ''] = lower.split(':');
      if (/^[0-9a-f]{1,4}$/.test(first) && /^[0-9a-f]{1,4}$/.test(second)) {
        const a = parseInt(first, 16);
        const b = parseInt(second, 16);
        return isPrivateAddress(`${a >> 8}.${a & 255}.${b >> 8}.${b & 255}`);
      }
      return true;
    }
    return false;
  }
  return true;
}

export async function isPublicHttpUrl(raw: string): Promise<boolean> {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return false;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;
  if (url.username || url.password) return false;

  const host = url.hostname.replace(/^\[|\]$/g, '').toLowerCase();
  if (!host || BLOCKED_HOST.test(host)) return false;
  if (isIP(host)) return false; // raw IP literals rejected

  try {
    const addresses = await lookup(host, { all: true });
    if (addresses.length === 0) return false;
    return addresses.every(({ address }) => !isPrivateAddress(address));
  } catch {
    return false;
  }
}

const PAGE_SCORES: [RegExp, number][] = [
  [/pricing|plans?|price/i, 90],
  [/features?|product/i, 80],
  [/docs?|documentation|api/i, 60],
  [/about|company|team/i, 50],
  [/blog|changelog|careers|legal|privacy|terms|login|sign-?in|sign-?up/i, 10],
];

export function rankPages(urls: string[], baseUrl: string, limit = 5): string[] {
  let base: URL;
  try {
    base = new URL(baseUrl);
  } catch {
    return [];
  }

  const seen = new Set<string>();
  const scored: { url: string; score: number }[] = [];

  for (const raw of urls) {
    let url: URL;
    try {
      url = new URL(raw);
    } catch {
      continue;
    }
    if (url.protocol !== 'http:' && url.protocol !== 'https:') continue;
    if (url.username || url.password) continue;
    if (url.hostname !== base.hostname) continue;
    if (/\.(pdf|png|jpe?g|gif|svg|webp|zip|mp4|xml|json|txt|ico)$/i.test(url.pathname)) continue;

    url.hash = '';
    const key = url.href.replace(/\/$/, '');
    if (seen.has(key)) continue;
    seen.add(key);

    const path = url.pathname.toLowerCase();
    let score = path === '' || path === '/' ? 100 : 40;
    for (const [pattern, value] of PAGE_SCORES) {
      if (pattern.test(path)) score = Math.max(score, value);
    }
    score -= Math.min(20, Math.max(0, path.split('/').filter(Boolean).length - 1) * 5);
    if (url.search) score -= 5;
    scored.push({ url: url.href, score });
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.url);
}
