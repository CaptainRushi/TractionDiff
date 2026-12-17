import { isAgentReachConfigured, readWebPage } from '@/lib/clients/agent-reach';
import { fetchJinaReader } from '@/lib/clients/agent-web';
import { mapSite, scrapePages } from '@/lib/clients/firecrawl';
import { probeUrlExists, probeWebsite } from '@/lib/clients/website-probe';
import { LIMITS } from '@/lib/config/limits';
import { redactSecrets, truncate } from '@/lib/utils/text';
import { isPublicHttpUrl, rankPages } from '@/lib/utils/url';

export interface ScrapedWebPage {
  url: string;
  markdown: string;
  source: 'firecrawl' | 'agent-reach' | 'jina';
}

export interface WebReaderDeps {
  hasFirecrawl: () => boolean;
  mapSite: (url: string) => Promise<string[]>;
  scrapeFirecrawl: (urls: string[]) => Promise<{ url: string; markdown: string }[]>;
  hasBridge: () => boolean;
  readBridge: (url: string) => Promise<string | null>;
  readJina: (url: string) => Promise<string | null>;
  checkPublicUrl: (url: string) => Promise<boolean>;
}

export { fetchJinaReader } from '@/lib/clients/agent-web';

const DEFAULT_READER_DEPS: WebReaderDeps = {
  hasFirecrawl: () => Boolean(process.env.FIRECRAWL_API_KEY?.trim()),
  mapSite,
  scrapeFirecrawl: scrapePages,
  hasBridge: isAgentReachConfigured,
  readBridge: readWebPage,
  readJina: fetchJinaReader,
  checkPublicUrl: isPublicHttpUrl,
};

export async function readWebsiteMultiTier(
  candidateUrls: string[],
  pageBudget: number = LIMITS.MAX_WEB_PAGES,
  deps: WebReaderDeps = DEFAULT_READER_DEPS,
): Promise<{ pages: ScrapedWebPage[]; warnings: string[]; attempted: number }> {
  const capped = candidateUrls.slice(0, Math.min(pageBudget, LIMITS.MAX_WEB_PAGES));
  const allowedChecks = await Promise.all(capped.map((candidate) => deps.checkPublicUrl(candidate)));
  const candidates = capped.filter((_, index) => allowedChecks[index]);
  if (!candidates.length) {
    return { pages: [], warnings: [], attempted: 0 };
  }

  const byUrl = new Map<string, ScrapedWebPage>();
  const warnings: string[] = [];

  // Tier 1: Firecrawl when configured
  if (deps.hasFirecrawl()) {
    try {
      const firecrawlPages = await deps.scrapeFirecrawl(candidates);
      for (const page of firecrawlPages) {
        if (page.markdown.trim()) {
          byUrl.set(page.url, {
            url: page.url,
            markdown: truncate(redactSecrets(page.markdown), LIMITS.MAX_WEB_PAGE_CHARS),
            source: 'firecrawl',
          });
        }
      }
    } catch {
      warnings.push('Firecrawl unavailable; fell back to Agent Reach / Jina Reader.');
    }
  }

  // Tier 2: Agent Reach Bridge for any unscraped URLs
  const missingAfterFirecrawl = candidates.filter((url) => !byUrl.has(url));
  if (missingAfterFirecrawl.length && deps.hasBridge()) {
    const bridgeResults = await Promise.allSettled(
      missingAfterFirecrawl.map(async (url) => ({
        url,
        markdown: await deps.readBridge(url),
      })),
    );
    for (const result of bridgeResults) {
      if (result.status === 'fulfilled' && result.value.markdown?.trim()) {
        byUrl.set(result.value.url, {
          url: result.value.url,
          markdown: truncate(redactSecrets(result.value.markdown), LIMITS.MAX_WEB_PAGE_CHARS),
          source: 'agent-reach',
        });
      }
    }
  }

  // Tier 3: Direct Jina Reader HTTP fallback so URL-only scans always get markdown cleanly
  const missingAfterBridge = candidates.filter((url) => !byUrl.has(url));
  if (missingAfterBridge.length) {
    const jinaResults = await Promise.allSettled(
      missingAfterBridge.map(async (url) => ({
        url,
        markdown: await deps.readJina(url),
      })),
    );
    for (const result of jinaResults) {
      if (result.status === 'fulfilled' && result.value.markdown?.trim()) {
        byUrl.set(result.value.url, {
          url: result.value.url,
          markdown: truncate(redactSecrets(result.value.markdown), LIMITS.MAX_WEB_PAGE_CHARS),
          source: 'jina',
        });
      }
    }
  }

  if (byUrl.size < candidates.length) {
    warnings.push('Some website pages could not be scraped.');
  }

  return {
    pages: candidates.flatMap((url) => {
      const found = byUrl.get(url);
      return found ? [found] : [];
    }),
    warnings,
    attempted: candidates.length,
  };
}

function extractMarkdownLinks(markdown: string, baseUrl: string): string[] {
  let origin: string;
  try {
    origin = new URL(baseUrl).origin;
  } catch {
    return [];
  }
  const found: string[] = [];
  for (const match of markdown.matchAll(/\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
    try {
      const target = new URL(match[1], baseUrl);
      if (target.origin === origin) found.push(`${target.origin}${target.pathname}`);
    } catch {
      // Ignore malformed markdown link targets.
    }
  }
  return [...new Set(found)];
}

export async function scanWebsite(
  url: string | null,
  pageBudget: number = LIMITS.MAX_WEB_PAGES,
) {
  const empty = {
    text: '',
    refs: [] as string[],
    warnings: [] as string[],
    gaps: [] as string[],
    probe: null as Awaited<ReturnType<typeof probeWebsite>> | null,
    attempted: 0,
  };
  if (!url) return empty;
  if (!(await isPublicHttpUrl(url))) {
    return { ...empty, warnings: ['Website address could not be verified as public.'] };
  }

  const probePromise = probeWebsite(url).catch(() => null);
  const warnings: string[] = [];

  let mapped: string[] = [];
  if (process.env.FIRECRAWL_API_KEY?.trim()) {
    try {
      mapped = await mapSite(url);
    } catch {
      warnings.push('Website mapping failed; tried the supplied page directly.');
    }
  }

  const probe = await probePromise;
  const usable = probe && probe.status >= 200 && probe.status < 300 ? probe : null;
  if (!usable) warnings.push('Live website headers could not be verified.');

  const discovered = [url, ...mapped, ...(usable?.linked_pages ?? [])];
  const ranked = rankPages(discovered, url, discovered.length + 1);
  const legalUrls = ranked.filter((page) =>
    /\/(terms|privacy)(?:[/?-]|$)/i.test(new URL(page).pathname),
  );
  const candidates = [...new Set([url, ...legalUrls.slice(0, 2), ...ranked])].slice(
    0,
    Math.min(Math.max(pageBudget, 1), LIMITS.MAX_WEB_PAGES),
  );

  const scraped = await readWebsiteMultiTier(candidates, candidates.length);
  warnings.push(...scraped.warnings);

  const refs = [...new Set([...scraped.pages.map((page) => page.url), ...(usable ? [usable.url] : [])])];
  const text = scraped.pages
    .map(
      ({ url: pageUrl, markdown }) =>
        '### ' + pageUrl + '\n' + truncate(redactSecrets(markdown), 3_500),
    )
    .join('\n\n');
  const gaps =
    usable &&
    (!usable.headers['content-security-policy'] ||
      (usable.https && !usable.headers['strict-transport-security']))
      ? ['security_headers']
      : [];
  // Only assert missing legal pages when the site actually produced evidence.
  if (usable || scraped.pages.length > 0) {
    const markdownLinks = scraped.pages.flatMap(({ url: pageUrl, markdown }) =>
      extractMarkdownLinks(markdown, pageUrl),
    );
    const legal = [...refs, ...(usable?.linked_pages ?? []), ...markdownLinks];
    const legalPath = (link: string) => {
      try {
        return new URL(link).pathname;
      } catch {
        return '';
      }
    };
    const origin = new URL(usable?.url ?? url).origin;
    const probeFirst = async (paths: string[]) => {
      const hits = await Promise.all(
        paths.map(async (path) => {
          const candidate = `${origin}${path}`;
          return (await probeUrlExists(candidate)) ? candidate : null;
        }),
      );
      const found = hits.find((item): item is string => Boolean(item));
      if (found) {
        refs.push(found);
        return true;
      }
      return false;
    };
    const [probedTerms, probedPrivacy] = await Promise.all([
      legal.some((link) => /terms/i.test(legalPath(link)))
        ? Promise.resolve(true)
        : probeFirst(['/terms', '/terms-of-service']),
      legal.some((link) => /privacy/i.test(legalPath(link)))
        ? Promise.resolve(true)
        : probeFirst(['/privacy', '/privacy-policy']),
    ]);
    if (!probedTerms) gaps.push('terms_missing');
    if (!probedPrivacy) gaps.push('privacy_missing');
  }

  return {
    text,
    refs: [...new Set(refs)],
    warnings: [...new Set(warnings)],
    gaps,
    probe,
    attempted: scraped.attempted,
  };
}
