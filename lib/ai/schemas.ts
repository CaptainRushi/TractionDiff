import { z } from 'zod';
import { LIMITS } from '@/lib/config/limits';

export const MicroICPSchema = z.object({
  job_title: z.string(),
  daily_pain_trigger: z.string(),
  where_they_hang_out: z.array(z.string()).max(5),
  budget_band_usd_month: z.string(),
  search_phrase: z.string(),
});

export const JargonFlagSchema = z.object({
  term: z.string(),
  why_it_fails: z.string(),
  replacement: z.string(),
});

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
        source_ref: z.string().min(1).describe('Exact repo file path or page URL'),
        technical_description: z.string(),
        buyer_outcome: z.string(),
        confidence: z.number().int().min(0).max(100),
      }),
    )
    .min(3)
    .max(25),
  micro_icps: z.array(MicroICPSchema).length(3),
  radar_keywords: z.array(z.string()).min(8).max(LIMITS.MAX_RADAR_KEYWORDS),
});

export type FeatureInventory = z.infer<typeof FeatureInventorySchema>;

export const ScoreBreakdownSchema = z.object({
  buyer_named: z.number().int().min(0).max(20),
  pain_or_outcome: z.number().int().min(0).max(25),
  understandable_mechanism: z.number().int().min(0).max(20),
  specificity_or_proof: z.number().int().min(0).max(20),
  no_jargon: z.number().int().min(0).max(15),
});

export const CopyAuditSchema = z
  .object({
    original_hero: z.string().nullable(),
    original_subheadline: z.string().nullable(),
    jargon_flags: z.array(JargonFlagSchema).max(15),
    rewritten_hero: z.string().max(90),
    rewritten_subheadline: z.string().max(220),
    rewritten_bullets: z.array(z.string().max(180)).length(3),
    psychological_angle: z.enum([
      'loss_aversion',
      'cost_of_inaction',
      'common_enemy',
      'specificity',
    ]),
    clarity_score: z.number().int().min(0).max(100),
    score_breakdown: ScoreBreakdownSchema,
  })
  .refine(
    (audit) =>
      Object.values(audit.score_breakdown).reduce((sum, value) => sum + value, 0) ===
      audit.clarity_score,
    { message: 'clarity_score must equal the sum of score_breakdown', path: ['clarity_score'] },
  );

export type CopyAudit = z.infer<typeof CopyAuditSchema>;

export const ChannelItemSchema = z.object({
  channel: z.string(),
  why: z.string(),
  first_action: z.string(),
  success_threshold: z.string(),
});

export const DeadZoneChannelSchema = z.object({
  channel: z.string(),
  why_not_now: z.string(),
  reconsider_when: z.string(),
});

export const SpendRuleSchema = z.object({
  spend: z.string(),
  prerequisite: z.string(),
  budget_cap_usd: z.number().min(0).max(500),
  stop_condition: z.string(),
});

export const MoneyTrapSchema = z.object({
  trap: z.string(),
  likely_cost: z.string(),
  better_use_of_money: z.string(),
});

export const ToolStackItemSchema = z.object({
  job: z.string(),
  free_choice: z.string(),
  paid_upgrade_trigger: z.string(),
});

export const GuardrailSchema = z.object({
  high_signal_channels: z.array(ChannelItemSchema).min(3).max(5),
  dead_zone_channels: z.array(DeadZoneChannelSchema).min(3).max(5),
  smart_spend_rules: z.array(SpendRuleSchema).min(2).max(4),
  money_traps: z.array(MoneyTrapSchema).min(3).max(5),
  tool_stack: z.array(ToolStackItemSchema).min(4).max(8),
});

export type Guardrails = z.infer<typeof GuardrailSchema>;

export const IntentScoresSchema = z.object({
  scores: z
    .array(
      z.object({
        index: z.number().int().min(0),
        pain_intent_score: z.number().int().min(0).max(100),
        matched_pain: z.string(),
        display: z.boolean().describe('True only when score is 60 or higher'),
      }),
    )
    .max(40),
});

export type IntentScore = z.infer<typeof IntentScoresSchema>['scores'][number];

export const ReplyDraftSchema = z.object({
  public_reply: z.string().max(900),
  dm: z.string().max(400),
  mention_product: z.boolean(),
  relevance_reason: z.string(),
  safety_flags: z.array(z.string()).max(5),
});

export type ReplyDraft = z.infer<typeof ReplyDraftSchema>;

// One batched call for the top signals; index maps each draft back to its hit.
export const ReplyDraftBatchSchema = z.object({
  drafts: z.array(ReplyDraftSchema.extend({ index: z.number().int().min(0) })).max(15),
});

export type ReplyDraftBatch = z.infer<typeof ReplyDraftBatchSchema>;
