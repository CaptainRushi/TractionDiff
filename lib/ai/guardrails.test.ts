import { describe, expect, it } from 'vitest';
import { validateGuardrails } from './guardrails';
import { GuardrailSchema } from './schemas';

const base = GuardrailSchema.parse({
  high_signal_channels: [
    {
      channel: 'Reddit r/SaaS launch-feedback threads',
      why: 'Founders ask for pricing-page feedback there.',
      first_action:
        'Search r/SaaS for "pricing page" posts from this week and reply with one concrete rewrite.',
      success_threshold: 'Three replies and one click to the site.',
    },
    {
      channel: 'Hacker News "Show HN" comments on developer tools',
      why: 'Technical buyers compare tools in the comments.',
      first_action:
        'Find this week\'s Show HN developer-tool threads and answer one deployment question without pitching.',
      success_threshold: 'One useful answer with a reply.',
    },
    {
      channel: 'GitHub issues matching "deploy stuck"',
      why: 'People with the exact pain already describe it in public.',
      first_action:
        'Search GitHub issues for "deploy stuck" and post a diagnosis that works without our product.',
      success_threshold: 'Two issue authors reply.',
    },
  ],
  dead_zone_channels: [
    {
      channel: 'Cold outbound at scale',
      why_not_now: 'No proof of the offer yet.',
      reconsider_when: 'Ten paying customers from organic.',
    },
    {
      channel: 'Conference booths',
      why_not_now: 'Expensive for an unproven pitch.',
      reconsider_when: 'Budget above $10k.',
    },
    {
      channel: 'Paid influencer posts',
      why_not_now: 'Attribution is unproven.',
      reconsider_when: 'A repeatable organic format wins.',
    },
  ],
  smart_spend_rules: [
    {
      spend: 'Landing-page tooling',
      prerequisite: 'Shipping two pricing-page variants a week',
      budget_cap_usd: 40,
      stop_condition: 'No conversion lift after 30 days.',
    },
    {
      spend: 'Google Ads on competitor-alternative queries',
      prerequisite: 'Organic landing-page conversion at 10%',
      budget_cap_usd: 200,
      stop_condition: 'Cost per signup above $20.',
    },
  ],
  money_traps: [
    { trap: 'Logo designer', likely_cost: '$2,000', better_use_of_money: '10 customer calls' },
    { trap: 'Paid newsletter ads', likely_cost: '$500', better_use_of_money: 'One founder-written teardown' },
    { trap: 'SEO agency retainer', likely_cost: '$1,500/mo', better_use_of_money: 'Answer 20 buyer threads' },
  ],
  tool_stack: [
    { job: 'Analytics', free_choice: 'PostHog free tier', paid_upgrade_trigger: '100k events/month' },
    { job: 'Email', free_choice: 'Resend free tier', paid_upgrade_trigger: '1,000 subscribers' },
    { job: 'Payments', free_choice: 'Hosted checkout', paid_upgrade_trigger: 'First $1,000 MRR' },
    { job: 'Support', free_choice: 'A shared inbox', paid_upgrade_trigger: 'Two support hours a day' },
  ],
});

describe('validateGuardrails', () => {
  it('keeps a fully valid answer', () => {
    const result = validateGuardrails(base);
    expect(result.issues).toEqual([]);
    expect(result.valid.high_signal_channels).toHaveLength(3);
    expect(result.valid.smart_spend_rules).toHaveLength(2);
  });

  it('drops a bare platform channel but keeps a specific one', () => {
    const result = validateGuardrails({
      ...base,
      high_signal_channels: [
        { ...base.high_signal_channels[0], channel: 'Reddit' },
        base.high_signal_channels[1],
      ],
    });
    expect(result.valid.high_signal_channels.map((item) => item.channel)).toEqual([
      base.high_signal_channels[1].channel,
    ]);
    expect(result.issues[0]).toMatch(/too generic/);
  });

  it('drops a channel with no concrete first action', () => {
    const result = validateGuardrails({
      ...base,
      high_signal_channels: [
        { ...base.high_signal_channels[0], first_action: 'Post about it' },
        base.high_signal_channels[1],
      ],
    });
    expect(result.valid.high_signal_channels).toHaveLength(1);
    expect(result.issues[0]).toMatch(/concrete first action/);
  });

  it('drops paid spend without a numeric prerequisite', () => {
    const result = validateGuardrails({
      ...base,
      smart_spend_rules: [
        {
          ...base.smart_spend_rules[1],
          prerequisite: 'A good landing page',
        },
      ],
    });
    expect(result.valid.smart_spend_rules).toHaveLength(0);
    expect(result.issues[0]).toMatch(/numeric prerequisite/);
  });

  it('keeps non-paid spend without a number', () => {
    const result = validateGuardrails({
      ...base,
      smart_spend_rules: [
        {
          spend: 'Landing-page tooling',
          prerequisite: 'Shipping variants weekly',
          budget_cap_usd: 40,
          stop_condition: 'No lift after 30 days.',
        },
      ],
    });
    expect(result.valid.smart_spend_rules).toHaveLength(1);
    expect(result.issues).toEqual([]);
  });

  it('drops a budget cap over $500', () => {
    const result = validateGuardrails({
      ...base,
      smart_spend_rules: [{ ...base.smart_spend_rules[0], budget_cap_usd: 501 }],
    });
    expect(result.valid.smart_spend_rules).toHaveLength(0);
    expect(result.issues[0]).toMatch(/\$500 cap/);
  });

  it('drops a spend rule without a stop condition', () => {
    const result = validateGuardrails({
      ...base,
      smart_spend_rules: [{ ...base.smart_spend_rules[0], stop_condition: ' ' }],
    });
    expect(result.valid.smart_spend_rules).toHaveLength(0);
    expect(result.issues[0]).toMatch(/stop condition/);
  });
});
