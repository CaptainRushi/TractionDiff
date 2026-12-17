import { LIMITS } from '@/lib/config/limits';
import { truncate } from '@/lib/utils/text';
import Firecrawl from 'firecrawl';

export class FirecrawlQuotaError extends Error {}

function client() {
  const apiKey = process.env.FIRECRAWL_API_KEY;
  if (!apiKey) throw new FirecrawlQuotaError('Missing FIRECRAWL_API_KEY');
  return new Firecrawl({ apiKey });
}

function isQuotaError(error: unknown): boolean {
  if (error instanceof FirecrawlQuotaError) return true;
  const status =
    typeof error === 'object' && error !== null && 'status' in error
      ? (error as { status?: unknown }).status
      : undefined;
  return status === 402 || status === 429;
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error(`${label} timed out`)), ms)),
  ]);
}

export async function mapSite(url: string): Promise<string[]> {
  try {
    const data = await withTimeout(client().map(url), 6_000, 'Firecrawl map');
    return data.links.map((link) => link.url);
  } catch (error) {
    if (isQuotaError(error)) throw new FirecrawlQuotaError('Firecrawl quota or rate limit');
    throw error;
  }
}

// One page failing never fails the batch; quota errors do surface to the caller.
export async function scrapePages(
  urls: string[],
): Promise<{ url: string; markdown: string }[]> {
  const results = await Promise.allSettled(
    urls.slice(0, LIMITS.MAX_WEB_PAGES).map(async (url) => {
      const document = await withTimeout(
        client().scrape(url, { formats: ['markdown'], onlyMainContent: true }),
        12_000,
        'Firecrawl scrape',
      );
      return { url, markdown: truncate(document.markdown ?? '', LIMITS.MAX_WEB_PAGE_CHARS) };
    }),
  );

  const pages: { url: string; markdown: string }[] = [];
  for (const result of results) {
    if (result.status === 'fulfilled' && result.value.markdown) pages.push(result.value);
  }
  if (!pages.length && results.some((result) => result.status === 'rejected' && isQuotaError(result.reason))) {
    throw new FirecrawlQuotaError('Firecrawl quota or rate limit');
  }
  return pages;
}
