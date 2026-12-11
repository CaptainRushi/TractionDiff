import { LIMITS } from '@/lib/config/limits';
import type { RadarPlatform, SearchHit } from './types';

const PLATFORMS: { platform: RadarPlatform; site: string }[] = [
  { platform: 'reddit', site: 'reddit.com' },
  { platform: 'x', site: 'x.com' },
  { platform: 'indiehackers', site: 'indiehackers.com' },
];

const TRACKING_PARAM = /^(utm_|fbclid$|gclid$|ref$|source$|si$|igshid$)/;

// Canonical URL for dedupe and storage. Returns null when the URL is not safe to show or link.
export function normalizeExternalUrl(raw: string): string | null {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
  if (url.username || url.password) return null;

  url.hash = '';
  let host = url.hostname.toLowerCase().replace(/^www\./, '');
  if (['twitter.com', 'mobile.twitter.com', 'm.twitter.com'].includes(host)) host = 'x.com';
  if (['old.reddit.com', 'm.reddit.com', 'mobile.reddit.com'].includes(host)) host = 'reddit.com';
  url.hostname = host;

  for (const key of [...url.searchParams.keys()]) {
    if (TRACKING_PARAM.test(key)) url.searchParams.delete(key);
  }
  url.pathname = url.pathname.replace(/\/+$/, '');

  return `${url.protocol}//${url.host}${url.pathname}${url.search}`;
}

export function dedupeHits(hits: SearchHit[]): SearchHit[] {
  const seen = new Set<string>();
  const result: SearchHit[] = [];
  for (const hit of hits) {
    const url = normalizeExternalUrl(hit.url);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    result.push({ ...hit, url });
  }
  return result;
}

// Fixed templates from stored keywords: balanced across platforms, hard-capped by docs/15.
export function buildRadarQueries(keywords: string[]): {
  serper: { platform: RadarPlatform; site: string; query: string }[];
  hn: string[];
} {
  const clean = [
    ...new Set(
      keywords
        .map((keyword) => keyword.trim().replace(/\s+/g, ' ').slice(0, 120))
        .filter(Boolean),
    ),
  ].slice(0, LIMITS.MAX_RADAR_KEYWORDS);

  const serper: { platform: RadarPlatform; site: string; query: string }[] = [];
  for (const keyword of clean) {
    for (const platform of PLATFORMS) {
      if (serper.length >= LIMITS.MAX_SEARCH_QUERIES) break;
      if (serper.filter((query) => query.platform === platform.platform).length >= LIMITS.MAX_QUERIES_PER_PLATFORM) continue;
      serper.push({ ...platform, query: keyword });
    }
    if (serper.length >= LIMITS.MAX_SEARCH_QUERIES) break;
  }

  return { serper, hn: clean.slice(0, LIMITS.MAX_QUERIES_PER_PLATFORM) };
}
