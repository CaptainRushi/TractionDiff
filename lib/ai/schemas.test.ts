import { describe, expect, it } from 'vitest';
import { CopyAuditSchema, FeatureInventorySchema } from './schemas';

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

  it('rejects a feature with an empty source_ref', () => {
    const bad = { ...valid, features: [feature(1), feature(2), { ...feature(3), source_ref: '' }] };
    expect(FeatureInventorySchema.safeParse(bad).success).toBe(false);
  });

  it('rejects fewer than eight radar keywords', () => {
    expect(FeatureInventorySchema.safeParse({ ...valid, radar_keywords: ['a', 'b'] }).success).toBe(false);
  });
});

const copyAudit = {
  original_hero: 'Seamless AI platform',
  original_subheadline: null,
  jargon_flags: [
    { term: 'seamless', why_it_fails: 'says nothing', replacement: 'one-click export' },
  ],
  rewritten_hero: 'Export your report in one click',
  rewritten_subheadline:
    'Built for founders who need the exact words their buyers use, from a repo or a URL, in one pass.',
  rewritten_bullets: ['One', 'Two', 'Three'],
  psychological_angle: 'specificity' as const,
  clarity_score: 80,
  score_breakdown: {
    buyer_named: 20,
    pain_or_outcome: 20,
    understandable_mechanism: 15,
    specificity_or_proof: 15,
    no_jargon: 10,
  },
};

describe('CopyAuditSchema', () => {
  it('accepts a score that equals the breakdown sum', () => {
    expect(CopyAuditSchema.safeParse(copyAudit).success).toBe(true);
  });

  it('rejects a score that does not equal the breakdown sum', () => {
    expect(CopyAuditSchema.safeParse({ ...copyAudit, clarity_score: 81 }).success).toBe(false);
  });

  it('rejects a hero over 90 characters', () => {
    expect(CopyAuditSchema.safeParse({ ...copyAudit, rewritten_hero: 'x'.repeat(91) }).success).toBe(
      false,
    );
  });
});
