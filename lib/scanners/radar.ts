import { z } from 'zod';
import {
  isAgentReachConfigured,
  searchRedditPosts,
  searchXPosts,
} from '@/lib/clients/agent-reach';
import { searchHN } from '@/lib/clients/hackernews';
import { searchRecent } from '@/lib/clients/serper';
import { LIMITS } from '@/lib/config/limits';
import { radarWindowStart } from '@/lib/radar/recency';
import { buildRadarQueries, dedupeHits, normalizeExternalUrl } from '@/lib/radar/search';
import type { SearchHit } from '@/lib/radar/types';
import { redactSecrets, truncate } from '@/lib/utils/text';

const RedditListingSchema = z.object({
  data: z
    .object({
      children: z
        .array(
          z.object({
            data: z
              .object({
                permalink: z.string().optional(),
                title: z.string().optional(),
                selftext: z.string().optional(),
                author: z.string().optional(),
                subreddit: z.string().optional(),
                created_utc: z.number().optional(),
              })
              .passthrough(),
          }),
        )
        .default([]),
    })
    .optional(),
});

export async function searchRedditPublicJson(query: string): Promise<SearchHit[]> {
  const clean = query.trim().slice(0, 120);
  if (!clean) return [];
  try {
    const url = `https://www.reddit.com/search.json?q=${encodeURIComponent(clean)}&sort=new&t=week&limit=10`;
    const response = await fetch(url, {
      headers: { 'User-Agent': 'TractionDiff/1.0 (+https://tractiondiff.dev)' },
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) return [];
    const parsed = RedditListingSchema.safeParse(await response.json());
    if (!parsed.success) return [];

    return (parsed.data.data?.children ?? []).flatMap(({ data }) => {
      if (!data.permalink) return [];
      const canonical = normalizeExternalUrl(`https://www.reddit.com${data.permalink}`);
      if (!canonical) return [];
      return [
        {
          platform: 'reddit' as const,
          communityName: data.subreddit ?? null,
          url: canonical,
          title: data.title ? truncate(redactSecrets(data.title), 240) : null,
          snippet: truncate(
            redactSecrets(data.selftext?.trim() || data.title || ''),
            LIMITS.MAX_SNIPPET_CHARS,
          ),
          author: data.author ?? null,
          publishedAt:
            typeof data.created_utc === 'number'
              ? new Date(data.created_utc * 1000).toISOString()
              : null,
        },
      ];
    });
  } catch {
    return [];
  }
}

export interface RadarCollectorDeps {
  hasAgentReach: () => boolean;
  hasSerper: () => boolean;
  searchX: (query: string, limit?: number) => Promise<SearchHit[]>;
  searchRedditBridge: (query: string, subreddits?: string[], limit?: number) => Promise<SearchHit[]>;
  searchSerper: (query: string, site: string) => Promise<SearchHit[]>;
  searchHn: (query: string, sinceDays: number) => Promise<SearchHit[]>;
  searchRedditFallback: (query: string) => Promise<SearchHit[]>;
}

const DEFAULT_RADAR_DEPS: RadarCollectorDeps = {
  hasAgentReach: isAgentReachConfigured,
  hasSerper: () => Boolean(process.env.SERPER_API_KEY?.trim()),
  searchX: searchXPosts,
  searchRedditBridge: searchRedditPosts,
  searchSerper: searchRecent,
  searchHn: searchHN,
  searchRedditFallback: searchRedditPublicJson,
};

export async function collectRadarCandidates(
  input: {
    keywords: string[];
    competitorNames?: string[];
    pain?: string;
    subreddits?: string[];
  },
  deps: RadarCollectorDeps = DEFAULT_RADAR_DEPS,
) {
  const queries = buildRadarQueries(
    input.keywords,
    input.competitorNames ?? [],
    input.pain,
  );
  const terms = [...new Set(queries.hn)].slice(0, LIMITS.MAX_QUERIES_PER_PLATFORM);
  const useBridge = deps.hasAgentReach();
  const useSerper = deps.hasSerper();

  const backends: string[] = [];
  const rawHits: SearchHit[] = [];
  let failures = 0;
  const warnings: string[] = [];

  const tasks: Promise<void>[] = [];

  // Always run HN Algolia
  backends.push('HN Algolia');
  tasks.push(
    Promise.allSettled(
      queries.hn.map((query) => deps.searchHn(query, LIMITS.RADAR_WINDOW_DAYS)),
    ).then((results) => {
      for (const result of results) {
        if (result.status === 'fulfilled') rawHits.push(...result.value);
        else failures += 1;
      }
    }),
  );

  // Agent Reach X & Reddit scraping when bridge is configured
  if (useBridge && terms.length) {
    backends.unshift('Agent Reach (X & Reddit)');
    tasks.push(
      Promise.allSettled(
        terms.flatMap((term) => [
          deps.searchX(term, 12),
          deps.searchRedditBridge(term, input.subreddits ?? [], 12),
        ]),
      ).then((results) => {
        let bridgeHits = 0;
        for (const result of results) {
          if (result.status === 'fulfilled') {
            rawHits.push(...result.value);
            bridgeHits += result.value.length;
          } else {
            failures += 1;
          }
        }
        if (bridgeHits === 0) {
          warnings.push('Agent Reach returned no X/Reddit hits; used other configured feeds.');
        }
      }),
    );
  }

  // Serper.dev search when configured (merges & dedupes alongside Agent Reach)
  if (useSerper && queries.serper.length) {
    backends.push('Serper.dev');
    tasks.push(
      Promise.allSettled(
        queries.serper.map((q) => deps.searchSerper(q.query, q.site)),
      ).then((results) => {
        for (const result of results) {
          if (result.status === 'fulfilled') rawHits.push(...result.value);
          else failures += 1;
        }
      }),
    );
  }

  await Promise.all(tasks);

  // Public Reddit fallback when no configured backend returned a Reddit hit:
  // a bridge or Serper key that is down must not suppress the working fallback.
  if (terms.length && !rawHits.some((hit) => hit.platform === 'reddit')) {
    backends.push('Reddit Public JSON');
    const results = await Promise.allSettled(terms.map((term) => deps.searchRedditFallback(term)));
    for (const result of results) {
      if (result.status === 'fulfilled') rawHits.push(...result.value);
      else failures += 1;
    }
  }

  const cutoff = radarWindowStart();
  const candidates = dedupeHits(rawHits)
    .filter((hit) => hit.publishedAt && hit.publishedAt >= cutoff)
    .slice(0, LIMITS.MAX_SEARCH_HITS_FOR_SCORING);

  return {
    candidates,
    rawCount: rawHits.length,
    backends,
    failures,
    warnings,
  };
}
