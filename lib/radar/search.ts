import { LIMITS } from '@/lib/config/limits';
import type { RadarPlatform, SearchHit } from './types';

const PLATFORMS: { platform: RadarPlatform; site: string }[] = [
  { platform: 'reddit', site: 'reddit.com' },
  { platform: 'x', site: 'x.com' },
  { platform: 'indiehackers', site: 'indiehackers.com' },
  { platform: 'threads', site: 'threads.com' },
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
  if (host === 'threads.net') host = 'threads.com';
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
export function buildRadarQueries(keywords: string[], competitorNames: string[] = [], pain?: string): {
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

  const rivals = competitorNames.map((name) => name.replace(/[^\p{L}\p{N} .-]/gu, '').trim().slice(0, 50)).filter(Boolean);
  const first = clean[0] ?? pain?.trim().slice(0, 120);
  const second = rivals[0] ? `"${rivals[0]}" alternatives` : pain?.trim().slice(0, 120) || clean[1];
  const terms = [...new Set([first, second].filter((item): item is string => Boolean(item)))].slice(0, LIMITS.MAX_QUERIES_PER_PLATFORM);
  return {
    serper: terms.flatMap((query, index) => PLATFORMS.map((platform, i) => ({
      ...platform, query: index === 1 && rivals.length > 1 ? `"${rivals[i % rivals.length]}" alternatives` : query,
    }))).slice(0, LIMITS.MAX_SEARCH_QUERIES),
    hn: terms.map((query, i) => i === 1 && rivals[0] ? rivals[0] : query),
  };
}
