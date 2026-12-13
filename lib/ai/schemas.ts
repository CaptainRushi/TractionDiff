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
        signal_type: z.enum(['pain_point', 'feature_request', 'competitor_churn', 'tool_search']).optional(),
        requested_feature: z.string().max(300).nullable().optional(),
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

// Modular reports share the same evidence and validation boundary as the legacy report.
const Text = z.string().min(1).max(2_000);
const Evidence = z.array(z.string().min(1).max(2_048)).min(1).max(5);
const Recommendation = z.object({ title: Text, reason: Text, action: Text, source_refs: Evidence });
const Recommendations = z.array(Recommendation).min(1).max(7);

export const Block01XRaySchema = FeatureInventorySchema.extend({
  features: FeatureInventorySchema.shape.features.min(0),
  radar_keywords: FeatureInventorySchema.shape.radar_keywords.min(0),
  detected_stack: z.array(z.object({ name: Text, category: z.enum(['framework', 'database', 'auth', 'other']), source_ref: Text })).max(20),
});

const Pillar = (max: number) => z.object({
  score: z.number().int().min(0).max(max),
  evidence: Text,
  fix: Text,
  source_refs: Evidence,
  confidence: z.enum(['observed', 'inferred', 'unknown']),
});
export const Block02Audit100Schema = z.object({
  overall_score: z.number().int().min(0).max(100),
  verdict_label: z.enum(['Fix before promoting', 'Leaky bucket', 'Launch ready', 'Strong foundations']),
  pillar_scores: z.object({
    domain_name: Pillar(10), ui_ux_design: Pillar(15), feature_strength: Pillar(15),
    security_posture: Pillar(15), terms_and_conditions: Pillar(10), privacy_policy: Pillar(10),
    positioning_clarity: Pillar(15), distribution_readiness: Pillar(10),
  }),
  root_causes: Recommendations,
});
export const Block03FeatureTriageSchema = z.object({
  required_to_win: Recommendations,
  keep_and_polish: Recommendations,
  waste_to_implement_now: z.array(Recommendation.extend({ estimated_hours_saved: z.number().int().min(1).max(1_000) })).min(1).max(7),
});
export const Block04GapsDiffSchema = z.object({
  original_hero: z.string().max(500),
  original_subheadline: z.string().max(500).nullable().optional(),
  score_breakdown: ScoreBreakdownSchema.optional(),
  psychological_angle: z.enum(['loss_aversion', 'cost_of_inaction', 'common_enemy', 'specificity']).optional(),
  rewritten_hero: z.string().min(1).max(95),
  rewritten_subheadline: z.string().min(1).max(220),
  rewritten_bullets: z.array(Text).length(3),
  clarity_before: z.number().int().min(0).max(100),
  clarity_after: z.number().int().min(0).max(100),
  jargon_flags: z.array(JargonFlagSchema).max(15),
  platform_gaps_vs_market: Recommendations,
  source_refs: Evidence,
});
export const Block05StrategySchema = z.object({
  positioning_statement: Text,
  marketing_strategy: Recommendations,
  product_upgrades: Recommendations,
  pricing_and_offer: z.object({ pricing_ladder: Text, risk_reversal: Text, lead_magnet: Text }),
  market_feedback_loop: Text,
});
export const Block06GrowthRetentionSchema = z.object({
  acquisition: z.array(z.object({ milestone: z.enum(['0 to 10', '10 to 100']), channel: Text, exact_action: Text, success_measure: Text })).min(2).max(5),
  sales_multipliers: Recommendations,
  retention: z.object({ day_1: Text, day_7: Text, day_30: Text, churn_recovery_triggers: z.array(Text).min(1).max(5) }),
});
export const Block07AdsColdDmSchema = z.object({
  free_organic_plays: Recommendations,
  paid_ads: z.array(z.object({
    network: z.enum(['Google Search', 'Reddit Ads', 'X Ads', 'Meta Retargeting']),
    prerequisite: Text, budget_cap_usd: z.number().int().min(0).max(500),
    targeting: Text, headline: Text, stop_loss_rule: Text,
  })).length(4),
  cold_dm_rules: z.array(Text).min(3).max(5),
  scripts: z.array(z.object({ platform: z.enum(['X', 'Reddit', 'LinkedIn', 'IndieHackers']), scenario: Text, opening_lines: z.array(z.string().min(1).max(180)).length(3), follow_up_day_4: Text })).length(4),
});
export const Block08SamplePostsSchema = z.object({
  x: z.object({ hook: z.string().min(1).max(280), posts: z.array(z.string().min(1).max(280)).min(3).max(6) }),
  threads: z.string().min(1).max(500),
  reddit: z.object({ subreddits: z.array(Text).min(1).max(5), title: Text, body: Text, mod_safety_note: Text }),
  hacker_news: z.object({ title: z.string().min(1).max(80), first_comment: Text }),
  product_hunt: z.object({ tagline: z.string().min(1).max(60), description: z.string().min(1).max(260), maker_comment: Text, gallery_titles: z.array(Text).length(4) }),
});
export const Block09RadarCommunitiesSchema = z.object({
  recommended_communities: z.array(z.object({ name: Text, platform: Text, why_buyers_are_there: Text, contribution_angle: Text, rules_to_check: Text })).min(5).max(10),
});
export const CreativeToolCategorySchema = z.enum(['ads_making', 'writing_platforms', 'image_generation', 'video_generation']);
export const ToolCategorySchema = z.enum(['building_dev', 'monitoring_errors', 'analytics', 'marketing', 'sales_outbound', 'crm', 'social_posting', 'image_design_video', 'email_lifecycle', 'payments_billing', 'auth_security', 'legal_compliance', 'ai_agents', 'seo_content', ...CreativeToolCategorySchema.options]);
export const ToolSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/), name: Text, domain: z.string().regex(/^[a-z0-9.-]+$/),
  icon_slug: z.string().regex(/^[a-z0-9]*$/), category: ToolCategorySchema,
  pricing_model: z.enum(['free', 'freemium', 'paid', 'open_source']),
  short_pitch: Text, website_url: z.url().startsWith('https://'),
  compatible_stacks: z.array(z.string()), solves_gaps: z.array(z.string()),
  verified_at: z.string().nullable(),
  icon_color_hex: z.string().nullable().optional(), free_tier_summary: z.string().nullable().optional(),
  starting_price_usd: z.number().nullable().optional(), popularity_rank: z.number().int().optional(),
});
const ToolMatch = ToolSchema.extend({
  why_for_this_saas: Text, priority: z.enum(['essential_now', 'recommended_next', 'scale_later']),
  icon: z.object({ primarySvgUrl: z.url().nullable(), fallbackFaviconUrl: z.url(), brandHex: z.string().nullable() }).optional(),
});
export const Block10ToolsStackSchema = z.object({
  catalog_count: z.number().int().min(0),
  matches: z.array(ToolMatch).max(LIMITS.MAX_TOOL_MATCHES),
  saasImprovementTools: z.array(ToolMatch).optional(),
  creativePlatforms: z.record(CreativeToolCategorySchema, z.array(ToolMatch)).optional(),
  budgetMode: z.enum(['free_first_bootstrap', 'within_budget', 'unknown']).optional(),
  category_counts: z.array(z.object({ category: ToolCategorySchema, count: z.number().int().min(0) })),
  matching_method: z.enum(['rules', 'vector_and_rules']),
});
export const Block11AiPlaybookSchema = z.object({
  coding_workflow: Recommendations, security_and_quality_checks: Recommendations,
  marketing_without_slop: z.array(z.object({ task: Text, wrong_way: Text, human_review: Text })).min(3).max(5),
});

export const AdaptiveQuestionsSchema = z.object({
  questions: z.array(z.object({
    question_id: z.enum(['audience', 'pricing', 'differentiation']),
    question: z.string().min(12).max(240),
  })).max(3),
});

export const CompetitorCandidatesSchema = z.object({
  competitors: z.array(z.object({ name: z.string().min(1).max(120), domain: z.string().min(1).max(253) })).max(LIMITS.MAX_COMPETITORS),
});

export const Block12CompetitorMatrixSchema = z.object({
  category_summary: Text,
  competitors: z.array(z.object({
    name: Text, website_url: z.url(), domain: Text,
    competitor_type: z.enum(['direct', 'indirect', 'open_source']), category_fit: Text, pricing_summary: Text,
    what_they_do_well: z.array(z.object({ strength: Text, how_it_works_very_well: Text })).max(4),
    what_they_do_poorly: z.array(z.object({ weakness: Text, complaint_evidence: Text, source_ref: Text })).max(4),
    features_they_have_you_dont: z.array(z.object({
      feature_name: Text, how_their_feature_works: Text,
      should_you_build_it: z.enum(['must_match', 'optional_later', 'skip_bloat']), source_ref: Text,
    })).max(5),
    side_by_side_rows: z.array(z.object({
      capability: Text, your_platform: Text, competitor_platform: Text,
      winner: z.enum(['you', 'competitor', 'tie', 'unknown']),
    })).max(7),
    evidence_urls: z.array(z.url()).min(1).max(5),
  })).max(LIMITS.MAX_COMPETITORS),
  new_differentiated_features_to_add: z.array(z.object({
    feature_title: Text, why_different_from_all_competitors: Text, exact_implementation_blueprint: Text,
    estimated_build_days: z.number().int().min(1).max(30), expected_growth_impact: Text,
  })).max(6),
});

export const BLOCK_SCHEMAS = {
  block_01_xray: Block01XRaySchema, block_02_audit_100: Block02Audit100Schema,
  block_03_feature_triage: Block03FeatureTriageSchema, block_04_gaps_diff: Block04GapsDiffSchema,
  block_05_strategy: Block05StrategySchema, block_06_growth_retention: Block06GrowthRetentionSchema,
  block_07_ads_cold_dm: Block07AdsColdDmSchema, block_08_sample_posts: Block08SamplePostsSchema,
  block_09_radar_communities: Block09RadarCommunitiesSchema, block_10_tools_stack: Block10ToolsStackSchema,
  block_11_ai_playbook: Block11AiPlaybookSchema, block_12_competitor_matrix: Block12CompetitorMatrixSchema,
} as const;
export const BlockKeySchema = z.enum(Object.keys(BLOCK_SCHEMAS) as [keyof typeof BLOCK_SCHEMAS, ...(keyof typeof BLOCK_SCHEMAS)[]]);
export type BlockKey = z.infer<typeof BlockKeySchema>;
export const AgentNameSchema = z.enum(['evaluator_agent', 'competitor_agent', 'strategist_agent', 'scraper_agent', 'copywriter_agent', 'tools_critic_agent']);
export type AgentName = z.infer<typeof AgentNameSchema>;
export const AgentToolTraceSchema = z.object({
  tool: z.string(), target_summary: z.string(), status: z.enum(['ok', 'failed', 'limited']),
  duration_ms: z.number().int().nonnegative(),
});
export const EvaluatorOutputSchema = z.object({
  block_01_xray: Block01XRaySchema, block_02_audit_100: Block02Audit100Schema,
  channel_guardrails: GuardrailSchema.nullable(),
});
export const CompetitorOutputSchema = z.object({ block_12_competitor_matrix: Block12CompetitorMatrixSchema });
export const StrategistOutputSchema = z.object({
  block_03_feature_triage: Block03FeatureTriageSchema, block_05_strategy: Block05StrategySchema,
  block_06_growth_retention: Block06GrowthRetentionSchema, block_11_ai_playbook: Block11AiPlaybookSchema,
});
export const ScraperOutputSchema = z.object({
  block_09_radar_communities: Block09RadarCommunitiesSchema, intent: IntentScoresSchema,
});
export const CopywriterOutputSchema = z.object({
  block_04_gaps_diff: Block04GapsDiffSchema, block_07_ads_cold_dm: Block07AdsColdDmSchema,
  block_08_sample_posts: Block08SamplePostsSchema,
});
export const ToolsCriticOutputSchema = z.object({
  rankings: z.array(z.object({ slug: ToolSchema.shape.slug, reason: Text })).max(LIMITS.MAX_TOOL_MATCHES),
});
export const AnimationTypeSchema = z.enum(['intake_sync', 'radar_sweep', 'code_beam', 'shield_pulse', 'competitor_diff', 'diff_morph', 'tool_orbit', 'block_unlock', 'complete', 'warning']);
export const TelemetrySchema = z.object({
  id: z.number().int(), phase_code: z.string(), animation_type: AnimationTypeSchema,
  message: z.string(), active_artifact: z.string().nullable(), progress_pct: z.number().min(0).max(100),
  unlocked_block_key: BlockKeySchema.nullable(),
  agent_name: AgentNameSchema.nullish(), tool_name: z.string().nullish(),
});
