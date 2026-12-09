import type { SearchHit } from '@/lib/radar/types';

const ALGOLIA_URL = 'https://hn.algolia.com/api/v1/search_by_date';

interface HnHit {
  objectID?: string;
  title?: string | null;
  story_text?: string | null;
  author?: string | null;
  created_at_i?: number;
  url?: string | null;
}

export function stripHtml(text: string): string {
  return text
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeHnHits(payload: { hits?: HnHit[] }): SearchHit[] {
  return (payload.hits ?? []).flatMap((hit) => {
    if (!hit.objectID) return [];
    return [
      {
        platform: 'hn' as const,
        // The discussion thread is where replies are written.
        url: `https://news.ycombinator.com/item?id=${hit.objectID}`,
        title: hit.title ?? null,
        snippet: stripHtml(hit.story_text ?? hit.title ?? ''),
        author: hit.author ?? null,
        publishedAt: hit.created_at_i
          ? new Date(hit.created_at_i * 1000).toISOString()
          : null,
      },
    ];
  });
}

export async function searchHN(query: string, sinceDays: number): Promise<SearchHit[]> {
  const since = Math.floor(Date.now() / 1000) - sinceDays * 24 * 60 * 60;
  const url = `${ALGOLIA_URL}?query=${encodeURIComponent(query)}&tags=story&numericFilters=${encodeURIComponent(`created_at_i>${since}`)}&hitsPerPage=10`;

  const response = await fetch(url, { signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`HN search failed with ${response.status}`);

  return normalizeHnHits(await response.json());
}
