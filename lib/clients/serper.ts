import { normalizeExternalUrl } from '@/lib/radar/search';
import type { RadarPlatform, SearchHit } from '@/lib/radar/types';

export class SerperError extends Error {}

interface SerperOrganic {
  title?: string;
  link?: string;
  snippet?: string;
  date?: string;
}

function platformForSite(site: string): RadarPlatform {
  if (site.includes('reddit.com')) return 'reddit';
  if (site.includes('x.com') || site.includes('twitter.com')) return 'x';
  if (site.includes('indiehackers.com')) return 'indiehackers';
  throw new Error(`Unsupported search site: ${site}`);
}

export function normalizeSerperResults(
  payload: { organic?: SerperOrganic[] },
  site: string,
): SearchHit[] {
  const platform = platformForSite(site);
  return (payload.organic ?? []).flatMap((item) => {
    if (!item.link) return [];
    const url = normalizeExternalUrl(item.link);
    if (!url) return [];
    const date = item.date ? new Date(item.date) : null;
    return [
      {
        platform,
        url,
        title: item.title ?? null,
        snippet: item.snippet ?? '',
        publishedAt: date && !Number.isNaN(date.getTime()) ? date.toISOString() : null,
      },
    ];
  });
}

export async function searchRecent(query: string, site: string): Promise<SearchHit[]> {
  const apiKey = process.env.SERPER_API_KEY;
  if (!apiKey) throw new SerperError('Missing SERPER_API_KEY');

  const response = await fetch('https://google.serper.dev/search', {
    method: 'POST',
    headers: { 'X-API-KEY': apiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ q: `${query} site:${site}`, num: 10, tbs: 'qdr:w' }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new SerperError(`Serper request failed with ${response.status}`);

  return normalizeSerperResults(await response.json(), site);
}
