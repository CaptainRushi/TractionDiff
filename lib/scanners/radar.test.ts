import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { collectRadarCandidates, searchRedditPublicJson } from './radar';
import { searchHN } from '@/lib/clients/hackernews';

const recentIso = () => new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
const staleIso = () => new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString();

describe('collectRadarCandidates', () => {
  it('merges and deduplicates hits across Agent Reach X/Reddit, Serper, and HN Algolia', async () => {
    const now = recentIso();
    const result = await collectRadarCandidates(
      { keywords: ['slow onboarding'], competitorNames: ['RivalApp'] },
      {
        hasAgentReach: () => true,
        hasSerper: () => true,
        searchX: async () => [
          {
            platform: 'x',
            url: 'https://twitter.com/alice/status/10?utm_source=x',
            title: null,
            snippet: 'Slow onboarding killed my conversion',
            publishedAt: now,
          },
        ],
        searchRedditBridge: async () => [
          {
            platform: 'reddit',
            communityName: 'SaaS',
            url: 'https://www.reddit.com/r/SaaS/comments/123/help/?ref=share',
            title: 'Need better onboarding',
            snippet: 'Old thread text',
            publishedAt: now,
          },
          {
            platform: 'reddit',
            url: 'https://reddit.com/r/SaaS/comments/old/thread',
            title: 'Stale thread',
            snippet: 'Too old',
            publishedAt: staleIso(),
          },
        ],
        searchSerper: async () => [
          {
            platform: 'reddit',
            url: 'https://reddit.com/r/SaaS/comments/123/help',
            title: 'Duplicate from serper',
            snippet: 'Duplicate',
            publishedAt: now,
          },
          {
            platform: 'x',
            url: 'https://x.com/alice/status/10',
            title: null,
            snippet: 'Duplicate X hit',
            publishedAt: now,
          },
        ],
        searchHn: async () => [
          {
            platform: 'hn',
            url: 'https://news.ycombinator.com/item?id=999',
            title: 'Ask HN: onboarding tool?',
            snippet: 'Looking for lightweight analytics',
            publishedAt: now,
          },
        ],
        searchRedditFallback: vi.fn(async () => []),
      },
    );

    expect(result.backends).toEqual(['Agent Reach (X & Reddit)', 'HN Algolia', 'Serper.dev']);
    expect(result.candidates).toHaveLength(3);
    expect(result.candidates.map((hit) => hit.url).sort()).toEqual([
      'https://news.ycombinator.com/item?id=999',
      'https://reddit.com/r/SaaS/comments/123/help',
      'https://x.com/alice/status/10',
    ]);
  });

  it('uses HN Algolia + Reddit Public JSON cleanly when neither Agent Reach nor Serper is configured', async () => {
    const now = recentIso();
    const fallbackSpy = vi.fn(async () => [
      {
        platform: 'reddit' as const,
        communityName: 'microsaas',
        url: 'https://reddit.com/r/microsaas/comments/555/pain',
        title: 'Pricing page tears',
        snippet: 'Need real copy audit',
        publishedAt: now,
      },
    ]);

    const result = await collectRadarCandidates(
      { keywords: ['pricing audit'] },
      {
        hasAgentReach: () => false,
        hasSerper: () => false,
        searchX: vi.fn(async () => []),
        searchRedditBridge: vi.fn(async () => []),
        searchSerper: vi.fn(async () => []),
        searchHn: async () => [],
        searchRedditFallback: fallbackSpy,
      },
    );

    expect(fallbackSpy).toHaveBeenCalledTimes(1);
    expect(result.backends).toEqual(['HN Algolia', 'Reddit Public JSON']);
    expect(result.candidates).toHaveLength(1);
    expect(result.failures).toBe(0);
  });

  it('surfaces a Reddit Public JSON 403 as a failure and warning while keeping HN Algolia hits', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('reddit.com')) return new Response('Blocked', { status: 403 });
      if (url.includes('hn.algolia.com')) {
        return new Response(
          JSON.stringify({
            hits: [
              {
                objectID: '4242',
                title: 'Ask HN: pricing page copy audit?',
                story_text: 'Need help with positioning',
                author: 'founder',
                created_at_i: Math.floor(Date.now() / 1000) - 60,
              },
            ],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      throw new Error(`Unexpected fetch: ${url}`);
    });
    vi.stubGlobal('fetch', fetchMock);
    try {
      const result = await collectRadarCandidates(
        { keywords: ['pricing audit'] },
        {
          hasAgentReach: () => false,
          hasSerper: () => false,
          searchX: vi.fn(async () => []),
          searchRedditBridge: vi.fn(async () => []),
          searchSerper: vi.fn(async () => []),
          searchHn: searchHN,
          searchRedditFallback: searchRedditPublicJson,
        },
      );

      expect(result.candidates.length).toBeGreaterThan(0);
      expect(result.failures).toBeGreaterThanOrEqual(1);
      expect(result.warnings.some((warning) => /Reddit Public JSON unavailable.*403/.test(warning))).toBe(true);
      expect(result.backends).toContain('Reddit Public JSON');
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('throws explicit errors for Reddit Public JSON schema failures and network errors', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify({ data: { children: 'not-an-array' } }), { status: 200 })),
    );
    await expect(searchRedditPublicJson('pricing audit')).rejects.toThrow(/unexpected response/i);

    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new Error('network down');
      }),
    );
    await expect(searchRedditPublicJson('pricing audit')).rejects.toThrow(/Reddit Public JSON request failed.*network down/i);
    vi.unstubAllGlobals();
  });
});
