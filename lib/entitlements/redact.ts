import { z } from 'zod';
import {
  ChannelItemSchema,
  DeadZoneChannelSchema,
  JargonFlagSchema,
  MoneyTrapSchema,
  ScoreBreakdownSchema,
  SpendRuleSchema,
  ToolStackItemSchema,
} from '@/lib/ai/schemas';
import type { Database } from '@/lib/supabase/types';

type CopyRow = Database['public']['Tables']['copy_audits']['Row'];
type GuardrailRow = Database['public']['Tables']['channel_guardrails']['Row'];
type SignalRow = Database['public']['Tables']['radar_signals']['Row'];

type JargonFlag = z.infer<typeof JargonFlagSchema>;
type ScoreBreakdown = z.infer<typeof ScoreBreakdownSchema>;
type ChannelItem = z.infer<typeof ChannelItemSchema>;
type DeadZoneChannel = z.infer<typeof DeadZoneChannelSchema>;
type SpendRule = z.infer<typeof SpendRuleSchema>;
type MoneyTrap = z.infer<typeof MoneyTrapSchema>;
type ToolStackItem = z.infer<typeof ToolStackItemSchema>;

const list = <T extends z.ZodType>(schema: T, value: unknown): z.infer<T>[] => {
  const parsed = z.array(schema).safeParse(value);
  return parsed.success ? parsed.data : [];
};

export interface CopyView {
  clarityScore: number | null;
  psychologicalAngle: string | null;
  originalHero: string | null;
  originalSubheadline: string | null;
  jargonFlags: JargonFlag[];
  breakdown: ScoreBreakdown | null;
  rewritten: { hero: string; subheadline: string; bullets: string[] } | null;
}

export function redactCopy(audit: CopyRow | null, paid: boolean): CopyView | null {
  if (!audit) return null;
  const breakdown = ScoreBreakdownSchema.safeParse(audit.score_breakdown);
  const bullets = z.array(z.string()).safeParse(audit.rewritten_bullets);

  return {
    clarityScore: audit.clarity_score,
    psychologicalAngle: audit.psychological_angle,
    originalHero: audit.original_hero,
    originalSubheadline: audit.original_subheadline,
    jargonFlags: list(JargonFlagSchema, audit.jargon_flags),
    breakdown: breakdown.success ? breakdown.data : null,
    rewritten: paid
      ? {
          hero: audit.rewritten_hero,
          subheadline: audit.rewritten_subheadline,
          bullets: bullets.success ? bullets.data : [],
        }
      : null,
  };
}

export interface GuardrailsData {
  go: ChannelItem[];
  noGo: DeadZoneChannel[];
  spend: SpendRule[];
  traps: MoneyTrap[];
  tools: ToolStackItem[];
}

export interface GuardrailsView {
  counts: { go: number; noGo: number; spend: number; traps: number; tools: number };
  data: GuardrailsData | null;
}

export function redactGuardrails(row: GuardrailRow | null, paid: boolean): GuardrailsView | null {
  if (!row) return null;
  const data: GuardrailsData = {
    go: list(ChannelItemSchema, row.high_signal_channels),
    noGo: list(DeadZoneChannelSchema, row.dead_zone_channels),
    spend: list(SpendRuleSchema, row.smart_spend_rules),
    traps: list(MoneyTrapSchema, row.money_traps),
    tools: list(ToolStackItemSchema, row.tool_stack),
  };

  return {
    counts: {
      go: data.go.length,
      noGo: data.noGo.length,
      spend: data.spend.length,
      traps: data.traps.length,
      tools: data.tools.length,
    },
    data: paid ? data : null,
  };
}

export interface RadarCard {
  id: string;
  platform: string;
  score: number;
  status: string;
  title: string | null;
  createdAt: string;
  publishedAt: string | null;
  snippet: string | null;
  matchedPain: string | null;
  externalUrl: string | null;
  publicReply: string | null;
  dm: string | null;
  locked?: boolean;
  communityName?: string | null;
  signalType?: string;
  requestedFeature?: string | null;
  communityRuleWarning?: string | null;
}

export function redactRadar(
  signals: SignalRow[],
  paid: boolean,
): { cards: RadarCard[]; hiddenCount: number } {
  const toCard = (signal: SignalRow, full: boolean): RadarCard => ({
    id: signal.id,
    platform: signal.platform,
    score: signal.pain_intent_score,
    status: signal.status,
    title: full ? signal.post_title : null,
    createdAt: signal.created_at,
    publishedAt: signal.published_at,
    snippet: full ? signal.post_snippet : null,
    matchedPain: full ? signal.matched_pain : null,
    externalUrl: full ? signal.external_url : null,
    publicReply: full ? signal.drafted_public_reply : null,
    dm: full ? signal.drafted_dm : null,
    locked: !full,
    communityName: signal.community_name,
    signalType: signal.signal_type,
    requestedFeature: full ? signal.requested_feature : null,
    communityRuleWarning: full ? signal.community_rule_warning : null,
  });

  if (paid) return { cards: signals.map((signal) => toCard(signal, true)), hiddenCount: 0 };

  return {
    cards: signals.slice(0, 3).map((signal, i) => toCard(signal, i === 0)),
    hiddenCount: Math.max(0, signals.length - 3),
  };
}
