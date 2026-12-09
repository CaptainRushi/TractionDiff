import { describe, expect, it } from 'vitest';
import { FeatureInventorySchema } from './schemas';

const feature = (index: number) => ({
  feature_name: `Feature ${index}`,
  category: 'differentiator' as const,
  source_ref: `src/file-${index}.ts`,
  technical_description: 'Does a thing.',
  buyer_outcome: 'You spend less time on it.',
  confidence: 80,
});

const valid = {
  product_summary: 'Helps founders fix their message.',
  price_point: '60_200' as const,
  features: [feature(1), feature(2), feature(3)],
  micro_icps: [1, 2, 3].map((i) => ({
    job_title: `Role ${i}`,
    daily_pain_trigger: 'Trigger',
    where_they_hang_out: ['A place'],
    budget_band_usd_month: '$100–500',
    search_phrase: 'how to fix positioning',
  })),
  radar_keywords: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'],
};

describe('FeatureInventorySchema', () => {
  it('parses a valid inventory', () => {
    expect(FeatureInventorySchema.parse(valid).features).toHaveLength(3);
  });

  it('rejects fewer than three features', () => {
    expect(FeatureInventorySchema.safeParse({ ...valid, features: [feature(1)] }).success).toBe(false);
  });

  it('rejects an unknown category', () => {
    const bad = { ...valid, features: [feature(1), feature(2), { ...feature(3), category: 'invented' }] };
    expect(FeatureInventorySchema.safeParse(bad).success).toBe(false);
  });

  it('rejects fewer than eight radar keywords', () => {
    expect(FeatureInventorySchema.safeParse({ ...valid, radar_keywords: ['a', 'b'] }).success).toBe(false);
  });
});
