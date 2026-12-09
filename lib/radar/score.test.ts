import { describe, expect, it } from 'vitest';
import { LIMITS } from '@/lib/config/limits';
import { selectQualified } from './score';
import type { SearchHit } from './types';

const hits: SearchHit[] = [1, 2, 3].map((i) => ({
  platform: 'reddit',
  url: `https://reddit.com/r/SaaS/${i}`,
  title: `Thread ${i}`,
  snippet: `Snippet ${i}`,
}));

const score = (index: number, pain: number) => ({
  index,
  pain_intent_score: pain,
  matched_pain: `pain ${index}`,
  display: pain >= LIMITS.MIN_INTENT_SCORE,
});

describe('selectQualified', () => {
  it('keeps only scores at or above the threshold, highest first', () => {
    const result = selectQualified(hits, [score(0, 80), score(1, 59), score(2, 60)]);
    expect(result.map((item) => item.hit.url)).toEqual([hits[0].url, hits[2].url]);
    expect(result[0].matched_pain).toBe('pain 0');
  });

  it('ignores scores for indexes that do not exist', () => {
    expect(selectQualified(hits, [score(9, 99)])).toHaveLength(0);
  });

  it('caps the stored signals', () => {
    const many = Array.from({ length: LIMITS.MAX_RADAR_SIGNALS_STORED + 5 }, (_, i) => ({
      ...hits[0],
      url: `https://reddit.com/r/SaaS/${i}`,
    }));
    const scores = many.map((_, i) => score(i, 90));
    expect(selectQualified(many, scores)).toHaveLength(LIMITS.MAX_RADAR_SIGNALS_STORED);
  });
});
