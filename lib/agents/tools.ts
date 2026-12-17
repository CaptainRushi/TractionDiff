import 'server-only';
import { tool } from 'ai';
import { z } from 'zod';
import { ToolCategorySchema, ToolSchema } from '@/lib/ai/schemas';
import { wrapUntrusted } from '@/lib/ai/prompts/extract-features';
import { readPublicRedditThread, searchRedditPosts, searchXPosts } from '@/lib/clients/agent-reach';
import { isSafeRepoArtifact } from '@/lib/clients/github';
import { searchHN } from '@/lib/clients/hackernews';
import { searchRecent, searchWeb } from '@/lib/clients/serper';
import { searchTavily } from '@/lib/clients/tavily';
import { resolveToolIcon } from '@/lib/config/icon-resolver';
import { flagJargon } from '@/lib/config/jargon';
import { LIMITS } from '@/lib/config/limits';
import { dedupeHits, normalizeExternalUrl } from '@/lib/radar/search';
import type { RadarPlatform, SearchHit } from '@/lib/radar/types';
import { readWebsiteMultiTier } from '@/lib/scanners/website';
import { searchRedditPublicJson } from '@/lib/scanners/radar';
import type { createAdminClient } from '@/lib/supabase/admin';
import { TOOL_FIELDS } from '@/lib/tools/catalog-engine';
import { redactSecrets, truncate } from '@/lib/utils/text';

export class ToolLimit extends Error {}
export const checkJargonAndSlop = (text: string) => ({ offending_terms: flagJargon(text) });
export const untrusted = (label: string, data: string) => wrapUntrusted(label, redactSecrets(data));

type SearchPlatform = RadarPlatform | 'web';
export type SearchBudget = Partial<Record<SearchPlatform, number>>;
type ResearchLink = { url: string; title: string; snippet: string };
type TraceTool = <T>(name: string, target: string, work: () => Promise<T>) => Promise<T | { unavailable: true }>;
type RepoArtifact = { path: string; content: string };

const queryInput = z.object({ query: z.string().trim().min(1).max(180) });
const urlInput = z.object({ url: z.url().max(2_048) });
const postSites = {
  x: 'x.com', reddit: 'reddit.com', threads: 'threads.com', indiehackers: 'indiehackers.com',
} as const;
const postPaths: Record<RadarPlatform, RegExp> = {
  x: /^\/[^/]+\/status\/\d+/i, reddit: /^\/r\/[^/]+\/comments\/[a-z0-9]+/i,
  hn: /^\/item\?id=\d+$/i, threads: /^\/@[^/]+\/post\/[^/]+/i,
  indiehackers: /^\/(?:post|product)\//i,
};

export function createAgentTools(config: {
  trace: TraceTool; db: ReturnType<typeof createAdminClient>;
  searchBudget?: SearchBudget; scrapeBudget?: number; redditLimit?: number;
  repoManifest?: string[]; repoArtifacts?: RepoArtifact[]; readRepo?: (path: string) => Promise<RepoArtifact | null>;
}) {
  const links = new Map<string, ResearchLink>();
  const posts: SearchHit[] = [];
  const artifacts = new Map<string, RepoArtifact>();
  const used: SearchBudget = { ...config.searchBudget };
  const manifest = new Set(config.repoManifest);
  const cached = new Map((config.repoArtifacts ?? []).map((artifact) => [artifact.path, artifact]));
  const attemptedRepo = new Set<string>();
  let pages = 0;
  const spend = (platform: SearchPlatform) => {
    const limit = platform === 'reddit' ? config.redditLimit ?? LIMITS.MAX_QUERIES_PER_PLATFORM
      : platform === 'web' ? LIMITS.MAX_COMPETITOR_SEARCHES : LIMITS.MAX_QUERIES_PER_PLATFORM;
    if ((used[platform] ?? 0) >= limit) throw new ToolLimit();
    used[platform] = (used[platform] ?? 0) + 1;
  };
  const cleanQuery = (query: string) => redactSecrets(query).replace(/\b(?:site|inurl):\S+/gi, '').trim();
  const collectPosts = (hits: SearchHit[]) => {
    const clean = dedupeHits(hits).filter(({ platform, url }) => {
      const parsed = new URL(url);
      const host = platform === 'hn' ? 'news.ycombinator.com' : postSites[platform];
      return parsed.hostname === host && postPaths[platform].test(parsed.pathname + parsed.search);
    }).map((hit) => ({
      ...hit, title: hit.title ? truncate(redactSecrets(hit.title), 200) : null,
      snippet: truncate(redactSecrets(hit.snippet), LIMITS.MAX_SNIPPET_CHARS),
    }));
    posts.push(...clean);
    for (const hit of clean) links.set(hit.url, { url: hit.url, title: hit.title ?? '', snippet: hit.snippet });
    return untrusted('public search results', JSON.stringify(clean));
  };
  const searchPosts = async (platform: keyof typeof postSites, query: string) => {
    spend(platform);
    const cleaned = cleanQuery(query);
    const search = platform === 'x' ? searchXPosts : platform === 'reddit' ? searchRedditPosts : null;
    if (search) {
      const found = await search(cleaned).catch(() => []);
      if (found.length) return collectPosts(found);
    }
    if (process.env.SERPER_API_KEY?.trim()) {
      const serperHits = await searchRecent(cleaned, postSites[platform]).catch(() => []);
      if (serperHits.length || platform !== 'reddit') return collectPosts(serperHits);
    }
    if (platform === 'reddit') {
      return collectPosts(await searchRedditPublicJson(cleaned));
    }
    return collectPosts([]);
  };
  const postTool = (name: string, platform: keyof typeof postSites) => tool({
    description: 'Search recent public ' + platform + ' posts for buyer complaints or feature requests.',
    inputSchema: queryInput,
    execute: ({ query }) => config.trace(name, postSites[platform], () => searchPosts(platform, query)),
  });

  const registry = {
    read_repo_artifact: tool({
      description: 'Read a safe, exact path from the collected repository manifest.',
      inputSchema: z.object({ path: z.string().max(500) }),
      execute: ({ path }) => config.trace('read_repo_artifact', 'Repository artifact', async () => {
        if (!isSafeRepoArtifact(path) || !manifest.has(path)) throw new Error('Artifact is outside the manifest');
        let item = cached.get(path);
        if (!item) {
          if (attemptedRepo.has(path) || attemptedRepo.size >= LIMITS.MAX_AGENT_REPO_READS) throw new ToolLimit();
          attemptedRepo.add(path);
          item = await config.readRepo?.(path) ?? undefined;
          if (!item) throw new Error('Artifact unavailable');
          item = { path, content: truncate(redactSecrets(item.content), 2_000) };
          cached.set(path, item);
          artifacts.set(path, item);
        }
        return untrusted('repository artifact', JSON.stringify(item));
      }),
    }),
    web_search: tool({
      description: 'Find public competitor websites and credible market evidence. Recency filters are optional.',
      inputSchema: queryInput.extend({ recency: z.enum(['qdr:w', 'qdr:m', 'qdr:y']).nullable() }),
      execute: ({ query, recency }) => config.trace('web_search', 'Public web search', async () => {
        spend('web');
        const q = cleanQuery(query);
        const hits = await searchWeb(q, recency ?? undefined).catch(() => searchTavily(q));
        const clean = hits.flatMap((hit) => {
          const url = normalizeExternalUrl(hit.url);
          if (!url) return [];
          const entry = { url, title: truncate(redactSecrets(hit.title), 200), snippet: truncate(redactSecrets(hit.snippet), LIMITS.MAX_SNIPPET_CHARS) };
          links.set(url, entry);
          return [entry];
        });
        return untrusted('public web search results', JSON.stringify(clean));
      }),
    }),
    scrape_web_page: tool({
      description: 'Read a public competitor product, features or pricing page.',
      inputSchema: urlInput,
      execute: ({ url }) => {
        const normalized = normalizeExternalUrl(url);
        const host = normalized && links.has(normalized) ? new URL(normalized).hostname : 'Public web page';
        return config.trace('scrape_web_page', host, async () => {
          if (pages >= Math.min(config.scrapeBudget ?? 0, LIMITS.MAX_COMPETITOR_SCRAPES)) throw new ToolLimit();
          pages++;
          const target = new URL(url);
          if (target.port) throw new Error('Public HTTP(S) page required');
          target.hash = '';
          target.search = '';
          const { pages: [page] } = await readWebsiteMultiTier([target.href], 1);
          if (!page) throw new Error('Public page reader unavailable');
          const ref = normalizeExternalUrl(page.url) ?? page.url;
          const excerpt = truncate(redactSecrets(page.markdown), LIMITS.MAX_AGENT_PAGE_CHARS);
          links.set(ref, { url: ref, title: links.get(ref)?.title ?? '', snippet: truncate(excerpt, LIMITS.MAX_SNIPPET_CHARS) });
          return untrusted('public web page', JSON.stringify({ url: ref, text: excerpt }));
        });
      },
    }),
    scrape_x_posts: postTool('scrape_x_posts', 'x'),
    scrape_reddit_posts: postTool('scrape_reddit_posts', 'reddit'),
    scrape_threads_posts: postTool('scrape_threads_posts', 'threads'),
    scrape_indiehackers_posts: postTool('scrape_indiehackers_posts', 'indiehackers'),
    scrape_hn_posts: tool({
      description: 'Find recent Hacker News discussions through Algolia.',
      inputSchema: queryInput,
      execute: ({ query }) => config.trace('scrape_hn_posts', 'news.ycombinator.com', async () => {
        spend('hn');
        return collectPosts(await searchHN(cleanQuery(query), LIMITS.RADAR_WINDOW_DAYS));
      }),
    }),
    read_reddit_thread: tool({
      description: 'Read the post and top comments for a Reddit thread found by search.',
      inputSchema: urlInput,
      execute: ({ url }) => config.trace('read_reddit_thread', 'reddit.com', async () => {
        const normalized = normalizeExternalUrl(url);
        if (!normalized || !posts.some((post) => post.platform === 'reddit' && post.url === normalized)) throw new Error('Search for the thread first');
        return untrusted('Reddit post and comments', await readPublicRedditThread(normalized));
      }),
    }),
    query_tools_catalog: tool({
      description: 'Find real catalog tools by category, pricing model and any matching gap tag. Use null to omit a filter.',
      inputSchema: z.object({ category: ToolCategorySchema.nullable(), pricing_model: ToolSchema.shape.pricing_model.nullable(),
        gap_tags: z.array(z.string().max(50)).max(10) }),
      execute: (filters) => config.trace('query_tools_catalog', 'Tools catalog', async () => {
        let query = config.db.from('tools_catalog').select(TOOL_FIELDS).order('popularity_rank').order('slug');
        if (filters.category) query = query.eq('category', filters.category);
        if (filters.pricing_model) query = query.eq('pricing_model', filters.pricing_model);
        if (filters.gap_tags.length) query = query.overlaps('solves_gaps', filters.gap_tags);
        const { data, error } = await query.limit(12);
        if (error) throw error;
        return untrusted('verified catalog entries', JSON.stringify(ToolSchema.array().parse(data ?? []).map((entry) => ({
          ...entry, icon: resolveToolIcon(entry.icon_slug, entry.domain, entry.icon_color_hex),
        }))));
      }),
    }),
    check_jargon_and_slop: tool({
      description: 'Returns the exact banned terms found in drafted copy. Revise and check again until none remain.',
      inputSchema: z.object({ text: z.string().max(16_000) }),
      execute: ({ text }) => config.trace('check_jargon_and_slop', 'Draft copy', async () => checkJargonAndSlop(text)),
    }),
  };
  return { registry, links, posts, artifacts, searchBudget: used };
}

export type AgentToolName = keyof ReturnType<typeof createAgentTools>['registry'];
