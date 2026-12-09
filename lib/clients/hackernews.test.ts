import { describe, expect, it } from 'vitest';
import { normalizeHnHits } from './hackernews';

describe('normalizeHnHits', () => {
  it('maps Algolia stories to the discussion thread', () => {
    const result = normalizeHnHits({
      hits: [
        {
          objectID: '123',
          title: 'Show HN: my deploy tool',
          story_text: '<p>Deploys keep getting stuck at the same step.</p>',
          author: 'founder',
          created_at_i: 1_766_000_000,
          url: 'https://example.com',
        },
      ],
    });
    expect(result[0]).toMatchObject({
      platform: 'hn',
      url: 'https://news.ycombinator.com/item?id=123',
      title: 'Show HN: my deploy tool',
      author: 'founder',
    });
    expect(result[0].snippet).toBe('Deploys keep getting stuck at the same step.');
    expect(result[0].publishedAt).toBe(new Date(1_766_000_000 * 1000).toISOString());
  });

  it('falls back to the title when there is no body', () => {
    const result = normalizeHnHits({
      hits: [{ objectID: '1', title: 'Ask HN: what do you use?', author: 'a', created_at_i: 1 }],
    });
    expect(result[0].snippet).toBe('Ask HN: what do you use?');
  });

  it('handles a missing hits array', () => {
    expect(normalizeHnHits({})).toEqual([]);
  });
});
