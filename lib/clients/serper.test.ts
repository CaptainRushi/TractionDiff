import { describe, expect, it } from 'vitest';
import { normalizeSerperResults } from './serper';

describe('normalizeSerperResults', () => {
  it('maps organic results to SearchHit', () => {
    const result = normalizeSerperResults(
      {
        organic: [
          {
            title: 'Pricing page teardown',
            link: 'https://www.reddit.com/r/SaaS/comments/1/?utm_source=x',
            snippet: 'We rewrote our hero and nothing changed.',
            date: '2026-12-08T10:00:00Z',
          },
        ],
      },
      'reddit.com',
    );
    expect(result[0]).toMatchObject({
      platform: 'reddit',
      url: 'https://reddit.com/r/SaaS/comments/1',
      title: 'Pricing page teardown',
      snippet: 'We rewrote our hero and nothing changed.',
    });
    expect(result[0].publishedAt).toBe('2026-12-08T10:00:00.000Z');
  });

  it('drops results with unusable links', () => {
    const result = normalizeSerperResults(
      { organic: [{ title: 'bad', link: 'javascript:alert(1)', snippet: 'x' }] },
      'reddit.com',
    );
    expect(result).toEqual([]);
  });

  it('rejects an unsupported site', () => {
    expect(() => normalizeSerperResults({ organic: [] }, 'example.com')).toThrow();
  });
});
