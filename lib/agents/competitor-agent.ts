import 'server-only';
import { MODELS } from '@/lib/ai/models';
import { Block12CompetitorMatrixSchema, CompetitorOutputSchema } from '@/lib/ai/schemas';
import { LIMITS } from '@/lib/config/limits';
import { normalizeExternalUrl } from '@/lib/radar/search';
import { isPublicHttpUrl } from '@/lib/utils/url';
import { type AgentJob, runSpecializedAgent, verifyBlock } from './runtime';
import { untrusted } from './tools';
import type { SearchBudget } from './tools';
import type { z } from 'zod';

const AGGREGATORS = ['reddit.com', 'news.ycombinator.com', 'x.com', 'youtube.com', 'g2.com', 'capterra.com',
  'medium.com', 'producthunt.com', 'wikipedia.org', 'linkedin.com', 'alternativeto.net'];
const own = (host: string, domain: string) => host === domain || host.endsWith('.' + domain);
const hostname = (url: string) => (URL.parse(url)?.hostname ?? '').toLowerCase().replace(/^www\./, '');
const key = 'block_12_competitor_matrix' as const;
type CompetitorResearch = {
  matrix: z.infer<typeof Block12CompetitorMatrixSchema> | null;
  candidates: { name: string; domain: string; website_url: string; evidence: { url: string }[] }[];
  refs: string[];
  searchBudget: SearchBudget;
};

export function compareCompetitors(job: AgentJob, input: { ownUrl: string | null; known: string[]; scrapeBudget: number }) {
  const ownDomain = input.ownUrl ? hostname(input.ownUrl) : '';
  return runSpecializedAgent({
    job, name: 'competitor_agent', model: MODELS.extract, progress: 48, blocks: [key],
    schema: CompetitorOutputSchema,
    tools: ['web_search', 'scrape_web_page', 'scrape_reddit_posts', 'scrape_hn_posts'],
    maxSteps: LIMITS.MAX_AGENT_STEPS_RESEARCH, toolOptions: { scrapeBudget: input.scrapeBudget, redditLimit: 1 },
    researchTask: 'Find real direct, indirect and open-source rivals. Locate official product pages with web search first. Prioritize pricing or feature pages for scraping, then find real Reddit and HN complaints. Aim for 3 to 5 rivals when evidence supports it.\n' +
      untrusted('founder-provided competitors', JSON.stringify(input.known)),
    prepareStep: () => ({ stepNumber }) => stepNumber === 0 ? { toolChoice: { type: 'tool', toolName: 'web_search' } } : undefined,
    synthesisPrompt: ({ links }) => 'Compare only candidates with an exact official website_url in verified links. Aim for 3 to 5 rivals and 3 to 6 proposed wedge features. Describe the actual mechanism behind each strength. Cite specific complaint posts for weaknesses. Leave unsupported claims out.\n' +
      untrusted('verified competitor links', JSON.stringify([...links.values()])),
    validate: (result, { links }) => {
      const domains = new Set<string>();
      const linkUrls = [...links.keys()];
      const matrix = result[key];
      for (const rival of matrix.competitors) {
        const website = normalizeExternalUrl(rival.website_url);
        const domain = website && hostname(website);
        const domainInLinks = Boolean(domain && linkUrls.some((url) => own(hostname(url), domain)));
        if (!website || !domain || (!links.has(website) && !domainInLinks) || own(domain, ownDomain) || domains.has(domain) ||
            AGGREGATORS.some((aggregator) => own(domain, aggregator))) {
          throw new Error(`Unverified rival: ${rival.website_url}`);
        }
        const baseName = rival.name.toLowerCase().replace(/\.\w+$/, '').trim();
        const refs = [...rival.evidence_urls, ...rival.what_they_do_poorly.map((item) => item.source_ref),
          ...rival.features_they_have_you_dont.map((item) => item.source_ref)];
        for (const url of refs) {
          const hit = links.get(url);
          if (!hit || (!own(hostname(url), domain) && !(baseName && (hit.title + ' ' + hit.snippet).toLowerCase().includes(baseName)))) {
            throw new Error(`Unverified rival evidence (${rival.name}): ${url}`);
          }
        }
        rival.domain = domain;
        rival.website_url = links.has(website) ? website : (linkUrls.find((url) => own(hostname(url), domain)) ?? website);
        domains.add(domain);
      }
      return { [key]: Block12CompetitorMatrixSchema.parse(verifyBlock(key, matrix, job, linkUrls)) };
    },
    persist: async (result, { research, save, warn }): Promise<CompetitorResearch> => {
      const searchBudget = { ...research.searchBudget };
      if (!result) return { matrix: null, candidates: [], refs: [], searchBudget };
      const checks = await Promise.all(result[key].competitors.map(({ website_url }) => isPublicHttpUrl(website_url)));
      const matrix = { ...result[key], competitors: result[key].competitors.filter((_, index) => checks[index]) };
      if (matrix.competitors.length < 3) warn('Fewer than three competitors could be verified from public evidence.');
      if (!matrix.competitors.length) return { matrix: null, candidates: [], refs: [], searchBudget };
      await save(key, matrix);
      const candidates = matrix.competitors.map(({ name, domain, website_url, evidence_urls, what_they_do_poorly, features_they_have_you_dont }) => ({
        name, domain, website_url, evidence: [...new Set([...evidence_urls, ...what_they_do_poorly.map(({ source_ref }) => source_ref),
          ...features_they_have_you_dont.map(({ source_ref }) => source_ref)])].map((url) => ({ url })),
      }));
      const refs = [...new Set(candidates.flatMap(({ evidence }) => evidence.map(({ url }) => url)))];
      return { matrix, candidates, refs, searchBudget };
    },
  });
}
