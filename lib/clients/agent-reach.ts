import 'server-only';

import { z } from 'zod';
import { LIMITS } from '@/lib/config/limits';
import { normalizeExternalUrl } from '@/lib/radar/search';
import type { RadarPlatform, SearchHit } from '@/lib/radar/types';
import { redactSecrets, truncate } from '@/lib/utils/text';
import { isPublicHttpUrl } from '@/lib/utils/url';

const BRIDGE_TIMEOUT_MS = 12_000;

const BridgePostSchema = z.object({
  url: z.string().min(1),
  title: z.string().nullable().optional(),
  snippet: z.string().optional(),
  text: z.string().optional(),
  author: z.string().nullable().optional(),
  community: z.string().nullable().optional(),
  subreddit: z.string().nullable().optional(),
  publishedAt: z.string().nullable().optional(),
  published_at: z.string().nullable().optional(),
});

const BridgeSearchResponseSchema = z.object({
  posts: z.array(BridgePostSchema).default([]),
});

const BridgeThreadResponseSchema = z.object({
  title: z.string(),
  body: z.string(),
  topComments: z.array(z.string()).default([]),
});

const BridgeWebResponseSchema = z.object({
  markdown: z.string().min(1),
});

const BridgeHealthSchema = z.object({
  ok: z.boolean(),
  channels: z.record(z.string(), z.string()).default({}),
});

export function isAgentReachConfigured(): boolean {
  const raw = process.env.AGENT_REACH_BRIDGE_URL?.trim();
  if (!raw) return false;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function getBridgeConfig(): { baseUrl: string; secret: string | null } | null {
  const raw = process.env.AGENT_REACH_BRIDGE_URL?.trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return {
      baseUrl: `${parsed.origin}${parsed.pathname.replace(/\/+$/, '')}`,
      secret: process.env.AGENT_REACH_BRIDGE_SECRET?.trim() || null,
    };
  } catch {
    return null;
  }
}

async function callBridge<SCHEMA extends z.ZodType>(args: {
  path: string;
  method?: 'GET' | 'POST';
  body?: Record<string, unknown>;
  schema: SCHEMA;
}): Promise<z.infer<SCHEMA> | null> {
  const config = getBridgeConfig();
  if (!config) return null;

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (config.secret) headers.Authorization = `Bearer ${config.secret}`;
  if (args.body) headers['Content-Type'] = 'application/json';

  try {
    const response = await fetch(`${config.baseUrl}${args.path}`, {
      method: args.method ?? 'POST',
      headers,
      body: args.body ? JSON.stringify(args.body) : undefined,
      redirect: 'error',
      signal: AbortSignal.timeout(BRIDGE_TIMEOUT_MS),
    });
    if (!response.ok) return null;
    const json: unknown = await response.json();
    const parsed = args.schema.safeParse(json);
    return parsed.success ? (parsed.data as z.infer<SCHEMA>) : null;
  } catch {
    return null;
  }
}

function normalizeIsoDate(value: string | null | undefined): string | null {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

function normalizeBridgeHits(
  posts: z.infer<typeof BridgePostSchema>[],
  platform: RadarPlatform,
): SearchHit[] {
  return posts.flatMap((post) => {
    const url = normalizeExternalUrl(post.url);
    if (!url) return [];
    const rawSnippet = post.snippet ?? post.text ?? post.title ?? '';
    const communityName =
      post.community ??
      post.subreddit ??
      (platform === 'reddit' ? url.match(/\/r\/([^/]+)/i)?.[1] ?? null : null);

    return [
      {
        platform,
        communityName,
        url,
        title: post.title ? truncate(redactSecrets(post.title), 240) : null,
        snippet: truncate(redactSecrets(rawSnippet), LIMITS.MAX_SNIPPET_CHARS),
        author: post.author ?? null,
        publishedAt: normalizeIsoDate(post.publishedAt ?? post.published_at),
      },
    ];
  });
}

export async function searchXPosts(query: string, limit = 10): Promise<SearchHit[]> {
  const clean = query.trim().slice(0, 140);
  if (!clean || !isAgentReachConfigured()) return [];
  const data = await callBridge({
    path: '/scrape/x',
    body: { query: clean, limit: Math.min(Math.max(limit, 1), 25) },
    schema: BridgeSearchResponseSchema,
  });
  return data ? normalizeBridgeHits(data.posts, 'x') : [];
}

export async function searchRedditPosts(
  query: string,
  subreddits: string[] = [],
  limit = 10,
): Promise<SearchHit[]> {
  const clean = query.trim().slice(0, 140);
  if (!clean || !isAgentReachConfigured()) return [];
  const data = await callBridge({
    path: '/scrape/reddit',
    body: {
      query: clean,
      subreddits: subreddits.map((s) => s.replace(/^r\//i, '').trim()).filter(Boolean).slice(0, 8),
      limit: Math.min(Math.max(limit, 1), 25),
    },
    schema: BridgeSearchResponseSchema,
  });
  return data ? normalizeBridgeHits(data.posts, 'reddit') : [];
}

export async function readRedditThread(
  url: string,
): Promise<{ title: string; body: string; topComments: string[] } | null> {
  const normalized = normalizeExternalUrl(url);
  if (!normalized || !isAgentReachConfigured()) return null;
  if (!/(?:^|\.)reddit\.com$/i.test(new URL(normalized).hostname)) return null;
  const data = await callBridge({
    path: '/scrape/reddit/thread',
    body: { url: normalized },
    schema: BridgeThreadResponseSchema,
  });
  if (!data) return null;
  return {
    title: truncate(redactSecrets(data.title), 300),
    body: truncate(redactSecrets(data.body), LIMITS.MAX_WEB_PAGE_CHARS),
    topComments: data.topComments.slice(0, 10).map((comment) => truncate(redactSecrets(comment), 1_000)),
  };
}

export async function readWebPage(url: string): Promise<string | null> {
  if (!isAgentReachConfigured()) return null;
  if (!(await isPublicHttpUrl(url))) return null;
  const data = await callBridge({
    path: '/scrape/web',
    body: { url },
    schema: BridgeWebResponseSchema,
  });
  return data ? truncate(redactSecrets(data.markdown), LIMITS.MAX_WEB_PAGE_CHARS) : null;
}

const RedditListing = z.object({ data: z.object({ children: z.array(z.object({
  data: z.object({ title: z.string().optional(), selftext: z.string().optional(), body: z.string().optional() }),
})) }) });

export async function readPublicRedditThread(raw: string) {
  const url = new URL(raw);
  const thread = url.pathname.match(/^\/r\/([A-Za-z0-9_]+)\/comments\/([a-z0-9]+)(?:\/|$)/i);
  if (!['reddit.com', 'www.reddit.com'].includes(url.hostname) || !thread) throw new Error('Reddit thread required');
  const canonical = `https://www.reddit.com/r/${thread[1]}/comments/${thread[2]}`;
  const bridge = await readRedditThread(canonical);
  if (bridge) return truncate([bridge.title, bridge.body, ...bridge.topComments].join('\n\n'), LIMITS.MAX_AGENT_PAGE_CHARS);
  const response = await fetch(canonical + '.json?limit=5&sort=top&raw_json=1', {
    redirect: 'error', signal: AbortSignal.timeout(8_000), headers: { 'User-Agent': 'TractionDiff/1.0 public thread reader' },
  });
  if (!response.ok) throw new Error('Public Reddit thread unavailable');
  const body = z.tuple([RedditListing, RedditListing]).parse(await response.json());
  const lines = [...body[0].data.children.slice(0, 1), ...body[1].data.children.slice(0, 5)]
    .flatMap(({ data }) => [data.title, data.selftext, data.body].filter(Boolean));
  return truncate(redactSecrets(lines.join('\n\n')), LIMITS.MAX_AGENT_PAGE_CHARS);
}

export async function checkHealth(): Promise<{ ok: boolean; channels: Record<string, string> }> {
  if (!isAgentReachConfigured()) {
    return { ok: false, channels: {} };
  }
  const data = await callBridge({
    path: '/health',
    method: 'GET',
    schema: BridgeHealthSchema,
  });
  return data ?? { ok: false, channels: {} };
}
