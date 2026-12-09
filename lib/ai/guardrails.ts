import type { Guardrails } from './schemas';

// A channel that is only a platform name is not a plan.
const GENERIC_CHANNELS = new Set([
  'reddit',
  'x',
  'twitter',
  'linkedin',
  'hacker news',
  'hn',
  'product hunt',
  'facebook',
  'instagram',
  'tiktok',
  'youtube',
  'indie hackers',
  'google',
  'seo',
  'content',
  'content marketing',
  'email',
  'email marketing',
  'cold email',
  'newsletter',
  'community',
  'social media',
  'ads',
  'paid ads',
  'influencer marketing',
]);

const CHANNEL_SPECIFIC = /(\br\/\w+|subreddit|#\w+|thread|query|keyword|search|group|forum|discord|slack|newsletter|site:)/i;
const PAID_ACQUISITION = /\b(ads?|advertis\w*|paid|ppc|sponsor\w*|boost\w*|promoted)\b/i;
const HAS_NUMBER = /\d/;
const GENERIC_ACTION =
  /^(post|share|engage|network|reach out|join|be active|create content|start posting)\b[^.]{0,20}$/i;

function isGenericChannel(channel: string): boolean {
  const normalized = channel
    .trim()
    .toLowerCase()
    .replace(/\b(marketing|community|communities|channels?)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return GENERIC_CHANNELS.has(normalized);
}

export interface GuardrailValidation {
  valid: Guardrails;
  issues: string[];
}

// Post-model business rules from docs/07 phase 4. Invalid items are dropped, never trusted.
export function validateGuardrails(input: Guardrails): GuardrailValidation {
  const issues: string[] = [];

  const highSignalChannels = input.high_signal_channels.filter((item) => {
    if (isGenericChannel(item.channel) && !CHANNEL_SPECIFIC.test(item.channel)) {
      issues.push(`Channel "${item.channel}" is too generic; name a community or query pattern.`);
      return false;
    }
    const action = item.first_action.trim();
    if (action.length < 25 || GENERIC_ACTION.test(action)) {
      issues.push(`Channel "${item.channel}" needs a concrete first action.`);
      return false;
    }
    return true;
  });

  const spendRulesWithCap = input.smart_spend_rules.filter((rule) => {
    if (rule.budget_cap_usd > 500) {
      issues.push(`Spend rule "${rule.spend}" exceeds the $500 cap.`);
      return false;
    }
    if (PAID_ACQUISITION.test(rule.spend) && !HAS_NUMBER.test(rule.prerequisite)) {
      issues.push(`Paid spend "${rule.spend}" needs a numeric prerequisite.`);
      return false;
    }
    return true;
  });

  const spendRules = spendRulesWithCap.filter((rule) => {
    if (rule.stop_condition.trim()) return true;
    issues.push(`Spend rule "${rule.spend}" needs a stop condition.`);
    return false;
  });

  return {
    valid: {
      ...input,
      high_signal_channels: highSignalChannels,
      smart_spend_rules: spendRules,
    },
    issues,
  };
}
