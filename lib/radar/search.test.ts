import { describe, expect, it } from 'vitest';
import { LIMITS } from '@/lib/config/limits';
import { buildRadarQueries, dedupeHits, normalizeExternalUrl } from './search';
import type { SearchHit } from './types';

const hit = (url: string, extra: Partial<SearchHit> = {}): SearchHit => ({
  platform: 'reddit',
  url,
  title: 'A thread',
  snippet: 'We need this',
  ...extra,
});

describe('normalizeExternalUrl', () => {
  it('strips tracking params, hash, www and a trailing slash', () => {
    expect(normalizeExternalUrl('https://www.Reddit.com/r/SaaS/?utm_source=newsletter&utm_medium=email#top')).toBe(
      'https://reddit.com/r/SaaS',
    );
  });

  it('canonicalises twitter to x', () => {
    expect(normalizeExternalUrl('https://twitter.com/founder/status/123')).toBe(
      'https://x.com/founder/status/123',
    );
  });

  it('rejects non-http and credential URLs', () => {
    expect(normalizeExternalUrl('javascript:alert(1)')).toBeNull();
    expect(normalizeExternalUrl('https://user:pass@example.com/a')).toBeNull();
    expect(normalizeExternalUrl('not a url')).toBeNull();
  });
});

describe('dedupeHits', () => {
  it('keeps one hit per canonical URL', () => {
    const hits = [
      hit('https://www.reddit.com/r/SaaS/?utm_source=a'),
      hit('https://reddit.com/r/SaaS', { title: 'duplicate' }),
      hit('https://news.ycombinator.com/item?id=1', { platform: 'hn' }),
    ];
    const result = dedupeHits(hits);
    expect(result).toHaveLength(2);
    expect(result[0].title).toBe('A thread');
  });

  it('drops hits whose URL cannot be normalised', () => {
    expect(dedupeHits([hit('not-a-url'), hit('https://reddit.com/r/SaaS')])).toHaveLength(1);
  });
});

describe('buildRadarQueries', () => {
  it('caps serper and hn queries', () => {
    const keywords = Array.from({ length: 12 }, (_, i) => `pain ${i}`);
    const result = buildRadarQueries(keywords);
    expect(result.serper.length + result.hn.length).toBeLessThanOrEqual(LIMITS.MAX_SEARCH_QUERIES);
    for (const platform of ['reddit', 'x', 'indiehackers', 'threads']) {
      expect(result.serper.filter((query) => query.platform === platform)).toHaveLength(LIMITS.MAX_QUERIES_PER_PLATFORM);
    }
    expect(result.hn).toHaveLength(LIMITS.MAX_QUERIES_PER_PLATFORM);
  });

  it('uses the founder pain and varies rival searches across platforms', () => {
    const result = buildRadarQueries([], ['Competitor A', 'Competitor B'], 'slow migrations');
    expect(result.hn).toEqual(['slow migrations', 'Competitor A']);
    expect(result.serper.map(({ query }) => query)).toContain('"Competitor B" alternatives');
  });

  it('trims, drops empties and duplicates', () => {
    const result = buildRadarQueries(['  pricing page  ', 'pricing page', '', 'churn']);
    expect(result.hn).toEqual(['pricing page', 'churn']);
    expect(result.serper[0]).toMatchObject({ platform: 'reddit', site: 'reddit.com', query: 'pricing page' });
  });

  it('returns nothing for no keywords', () => {
    expect(buildRadarQueries([])).toEqual({ serper: [], hn: [] });
  });
});
