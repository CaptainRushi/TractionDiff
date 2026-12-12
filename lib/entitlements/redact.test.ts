import { describe, expect, it } from 'vitest';
import { redactCopy, redactGuardrails, redactRadar } from './redact';
import type { Database } from '@/lib/supabase/types';

type CopyRow = Database['public']['Tables']['copy_audits']['Row'];
type GuardrailRow = Database['public']['Tables']['channel_guardrails']['Row'];
type SignalRow = Database['public']['Tables']['radar_signals']['Row'];

const audit: CopyRow = {
  id: 'audit-1',
  project_id: 'project-1',
  source_type: 'landing_page',
  original_hero: 'Original hero',
  original_subheadline: 'Original sub',
  jargon_flags: [{ term: 'seamless', why_it_fails: 'says nothing', replacement: 'one-click export' }],
  rewritten_hero: 'SECRET HERO',
  rewritten_subheadline: 'SECRET SUBHEADLINE',
  rewritten_bullets: ['SECRET BULLET'],
  psychological_angle: 'specificity',
  clarity_score: 80,
  score_breakdown: { buyer_named: 20, pain_or_outcome: 20, understandable_mechanism: 15, specificity_or_proof: 15, no_jargon: 10 },
  created_at: '2026-12-09T00:00:00Z',
};

const guardrails: GuardrailRow = {
  id: 'guard-1',
  project_id: 'project-1',
  high_signal_channels: [
    { channel: 'SECRET CHANNEL', why: 'SECRET WHY', first_action: 'SECRET ACTION', success_threshold: 'SECRET THRESHOLD' },
  ],
  dead_zone_channels: [{ channel: 'SECRET DEAD', why_not_now: 'SECRET', reconsider_when: 'SECRET' }],
  smart_spend_rules: [
    { spend: 'SECRET SPEND', prerequisite: 'SECRET', budget_cap_usd: 40, stop_condition: 'SECRET' },
  ],
  money_traps: [{ trap: 'SECRET TRAP', likely_cost: 'SECRET', better_use_of_money: 'SECRET' }],
  tool_stack: [{ job: 'SECRET JOB', free_choice: 'SECRET', paid_upgrade_trigger: 'SECRET' }],
  created_at: '2026-12-09T00:00:00Z',
};

const signal = (index: number): SignalRow => ({
  id: `signal-${index}`,
  project_id: 'project-1',
  platform: 'reddit',
  community_name: 'SaaS', signal_type: 'pain_point', requested_feature: null, community_rule_warning: null,
  external_url: `https://SECRET.example/thread/${index}`,
  author_handle: 'SECRET AUTHOR',
  post_title: `Thread ${index}`,
  post_snippet: 'SECRET SNIPPET',
  pain_intent_score: 90 - index,
  matched_pain: 'SECRET PAIN',
  drafted_public_reply: 'SECRET REPLY',
  drafted_dm: 'SECRET DM',
  status: 'new',
  published_at: '2026-12-09T00:00:00Z',
  created_at: '2026-12-09T00:00:00Z',
});

describe('redactCopy', () => {
  it('keeps the score and original copy but hides the rewrite when unpaid', () => {
    const view = redactCopy(audit, false);
    expect(view?.clarityScore).toBe(80);
    expect(view?.originalHero).toBe('Original hero');
    expect(view?.rewritten).toBeNull();
    expect(JSON.stringify(view)).not.toContain('SECRET');
  });

  it('includes the rewrite when paid', () => {
    const view = redactCopy(audit, true);
    expect(view?.rewritten?.hero).toBe('SECRET HERO');
    expect(view?.rewritten?.bullets).toEqual(['SECRET BULLET']);
  });

  it('returns null without an audit', () => {
    expect(redactCopy(null, true)).toBeNull();
  });
});

describe('redactGuardrails', () => {
  it('exposes counts only when unpaid', () => {
    const view = redactGuardrails(guardrails, false);
    expect(view?.counts).toEqual({ go: 1, noGo: 1, spend: 1, traps: 1, tools: 1 });
    expect(view?.data).toBeNull();
    expect(JSON.stringify(view)).not.toContain('SECRET');
  });

  it('includes the full matrix when paid', () => {
    const view = redactGuardrails(guardrails, true);
    expect(view?.data?.go[0].channel).toBe('SECRET CHANNEL');
  });
});

describe('redactRadar', () => {
  const signals = [0, 1, 2, 3].map(signal);

  it('shows one full buyer thread and two redacted teasers when unpaid', () => {
    const { cards, hiddenCount } = redactRadar(signals, false);
    expect(cards).toHaveLength(3);
    expect(hiddenCount).toBe(1);
    expect(cards[0].title).toBe('Thread 0');
    expect(cards[0].score).toBe(90);
    expect(cards[0]).toMatchObject({ locked: false, snippet: 'SECRET SNIPPET' });
    expect(cards.slice(1).every((card) => card.locked && card.title === null)).toBe(true);
    expect(JSON.stringify(cards.slice(1))).not.toContain('SECRET');
  });

  it('keeps everything when paid', () => {
    const { cards, hiddenCount } = redactRadar(signals, true);
    expect(cards).toHaveLength(4);
    expect(hiddenCount).toBe(0);
    expect(cards[0].snippet).toBe('SECRET SNIPPET');
    expect(cards[0].publicReply).toBe('SECRET REPLY');
    expect(cards[0].externalUrl).toContain('SECRET.example');
  });
});
