import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import {
  checkHealth,
  isAgentReachConfigured,
  readRedditThread,
  readWebPage,
  searchRedditPosts,
  searchXPosts,
} from './agent-reach';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('agent-reach client', () => {
  it('returns empty results cleanly when AGENT_REACH_BRIDGE_URL is unset', async () => {
    vi.stubEnv('AGENT_REACH_BRIDGE_URL', '');
    expect(isAgentReachConfigured()).toBe(false);
    expect(await searchXPosts('saas onboarding pain')).toEqual([]);
    expect(await searchRedditPosts('saas onboarding pain', ['SaaS'])).toEqual([]);
    expect(await readRedditThread('https://reddit.com/r/SaaS/comments/abc/title')).toBeNull();
    expect(await readWebPage('https://example.com')).toBeNull();
    expect(await checkHealth()).toEqual({ ok: false, channels: {} });
  });

  it('normalizes valid X & Reddit bridge payloads into canonical SearchHit items', async () => {
    vi.stubEnv('AGENT_REACH_BRIDGE_URL', 'https://bridge.example.com/');
    vi.stubEnv('AGENT_REACH_BRIDGE_SECRET', 'bridge-secret-123');

    const fetchMock = vi.fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            posts: [
              {
                url: 'https://twitter.com/founder/status/123?utm_source=feed',
                text: 'Struggling to track onboarding dropoff',
                author: '@founder',
                publishedAt: '2026-12-12T10:00:00Z',
              },
            ],
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            posts: [
              {
                url: 'https://old.reddit.com/r/SaaS/comments/xyz/help/',
                title: 'Need analytics tool',
                snippet: 'Any simple alternative?',
                author: 'builder1',
                published_at: '2026-12-12T09:00:00Z',
              },
            ],
          }),
          { status: 200 },
        ),
      );
    vi.stubGlobal('fetch', fetchMock);

    const xHits = await searchXPosts('onboarding dropoff', 5);
    expect(xHits).toEqual([
      {
        platform: 'x',
        communityName: null,
        url: 'https://x.com/founder/status/123',
        title: null,
        snippet: 'Struggling to track onboarding dropoff',
        author: '@founder',
        publishedAt: '2026-12-12T10:00:00.000Z',
      },
    ]);

    const redditHits = await searchRedditPosts('analytics tool', ['r/SaaS'], 5);
    expect(redditHits).toEqual([
      {
        platform: 'reddit',
        communityName: 'SaaS',
        url: 'https://reddit.com/r/SaaS/comments/xyz/help',
        title: 'Need analytics tool',
        snippet: 'Any simple alternative?',
        author: 'builder1',
        publishedAt: '2026-12-12T09:00:00.000Z',
      },
    ]);

    const [, init] = fetchMock.mock.calls[0];
    expect((init?.headers as Record<string, string>)?.Authorization).toBe(
      'Bearer bridge-secret-123',
    );
  });

  it('rejects malformed bridge responses and survives fetch timeouts cleanly', async () => {
    vi.stubEnv('AGENT_REACH_BRIDGE_URL', 'http://127.0.0.1:8080');
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(new Response(JSON.stringify({ bad: 'shape' }), { status: 200 }))
        .mockRejectedValueOnce(new DOMException('The operation timed out', 'TimeoutError')),
    );

    expect(await readRedditThread('https://reddit.com/r/SaaS/comments/1/post')).toBeNull();
    expect(await searchXPosts('slow crm')).toEqual([]);
  });

  it('blocks private URLs before calling the bridge web scraper', async () => {
    vi.stubEnv('AGENT_REACH_BRIDGE_URL', 'https://bridge.example.com');
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    expect(await readWebPage('http://127.0.0.1:3000/secret')).toBeNull();
    expect(await readWebPage('http://169.254.169.254/latest/meta-data')).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
