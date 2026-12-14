import { z } from 'zod';
import { normalizeExternalUrl } from '@/lib/radar/search';
import type { RadarPlatform, SearchHit } from '@/lib/radar/types';

export class SerperError extends Error {}

const SerperResponse = z.object({ organic: z.array(z.object({
  title: z.string().optional(), link: z.string().optional(), snippet: z.string().optional(), date: z.string().optional(),
})).optional() });

function publishedAt(value: string | undefined): string | null {
  if (!value) return null;
  const relative = value.match(/^(\d+)\s+(minute|hour|day|week)s?\s+ago$/i);
  const minutes = { minute: 1, hour: 60, day: 1440, week: 10_080 };
  const unit = relative?.[2].toLowerCase() as keyof typeof minutes | undefined;
  const date = relative && unit ? new Date(Date.now() - Number(relative[1]) * minutes[unit] * 60_000) : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function platformForSite(site: string): RadarPlatform {
  if (site.includes('reddit.com')) return 'reddit';
  if (site.includes('x.com') || site.includes('twitter.com')) return 'x';
  if (site.includes('indiehackers.com')) return 'indiehackers';
  if (site === 'threads.com') return 'threads';
  throw new Error(`Unsupported search site: ${site}`);
}

export function normalizeSerperResults(
  payload: z.infer<typeof SerperResponse>,
  site: string,
): SearchHit[] {
  const platform = platformForSite(site);
  return (payload.organic ?? []).flatMap((item) => {
    if (!item.link) return [];
    const url = normalizeExternalUrl(item.link);
    if (!url) return [];
    const host = new URL(url).hostname;
    if (host !== site && !host.endsWith(`.${site}`)) return [];
    return [
      {
        platform,
        url,
        title: item.title ?? null,
        snippet: item.snippet ?? '',
        publishedAt: publishedAt(item.date),
      },
    ];
  });
}

export async function searchRecent(query: string, site: string): Promise<SearchHit[]> {
  return normalizeSerperResults(await requestSearch(`${query} site:${site}`, 'qdr:w'), site);
}

export async function searchWeb(query: string, recency?: 'qdr:w' | 'qdr:m' | 'qdr:y') {
  const data = await requestSearch(query, recency);
  return (data.organic ?? []).flatMap((item) => item.link ? [{ url: item.link, title: item.title ?? '', snippet: item.snippet ?? '' }] : []);
}

async function requestSearch(query: string, timeFilter?: string) {
  const apiKey = process.env.SERPER_API_KEY;
  if (!apiKey) throw new SerperError('Missing SERPER_API_KEY');

  const response = await fetch('https://google.serper.dev/search', {
    method: 'POST',
    headers: { 'X-API-KEY': apiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ q: query, num: 10, tbs: timeFilter }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new SerperError(`Serper request failed with ${response.status}`);

  return SerperResponse.parse(await response.json());
}
