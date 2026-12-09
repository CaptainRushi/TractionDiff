import { z } from 'zod';
import { LIMITS } from '@/lib/config/limits';

export const FeatureInventorySchema = z.object({
  product_summary: z
    .string()
    .max(400)
    .describe('What it does, in one paragraph, for a non-technical buyer'),
  price_point: z.enum(['free', 'under_20', '20_60', '60_200', 'enterprise', 'unknown']),
  features: z
    .array(
      z.object({
        feature_name: z.string(),
        category: z.enum(['differentiator', 'table_stakes', 'missing_gap']),
        source_ref: z.string().describe('Exact repo file path or page URL'),
        technical_description: z.string(),
        buyer_outcome: z.string(),
        confidence: z.number().int().min(0).max(100),
      }),
    )
    .min(3)
    .max(25),
  micro_icps: z
    .array(
      z.object({
        job_title: z.string(),
        daily_pain_trigger: z.string(),
        where_they_hang_out: z.array(z.string()).max(5),
        budget_band_usd_month: z.string(),
        search_phrase: z.string(),
      }),
    )
    .length(3),
  radar_keywords: z.array(z.string()).min(8).max(LIMITS.MAX_RADAR_KEYWORDS),
});

export type FeatureInventory = z.infer<typeof FeatureInventorySchema>;
