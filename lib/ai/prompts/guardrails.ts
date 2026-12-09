import { wrapUntrusted } from './extract-features';
import { SYSTEM_PREAMBLE } from './preamble';

export const GUARDRAILS_SYSTEM = SYSTEM_PREAMBLE;

export function buildGuardrailsPrompt(input: {
  productSummary: string;
  pricePoint: string | null;
  microIcps: { job_title: string; where_they_hang_out: string[]; search_phrase: string }[];
  radarKeywords: string[];
}): string {
  const profile = [
    `summary: ${input.productSummary}`,
    `price point: ${input.pricePoint ?? 'unknown'}`,
    ...input.microIcps.map(
      (icp) =>
        `ICP: ${icp.job_title} | hangs out: ${icp.where_they_hang_out.join(', ') || 'unknown'} | searches: "${icp.search_phrase}"`,
    ),
    `radar keywords: ${input.radarKeywords.join(', ')}`,
  ].join('\n');

  return `Product profile:
${wrapUntrusted('product profile', profile)}

Task: return channel and money guardrails.

- high_signal_channels: 3-5 specific channels. "Reddit" alone is invalid; name a subreddit and the thread pattern to watch. Each item needs why, a concrete first action, and a success threshold.
- dead_zone_channels: 3-5 channels that are poor at this stage, why not now, and what would make you reconsider.
- smart_spend_rules: 2-4 rules. Each needs a spend, a numeric prerequisite, a budget cap of at most $500, and a stop condition.
- Do not recommend paid acquisition unless organic landing-page conversion is at least 10% or the spend targets a tightly matched competitor-alternative search query.
- Recommend free tools first. A paid tool needs an upgrade trigger such as "$1,000 MRR" or "500 leads/month".
- Do not recommend automated posting, scraping private groups, bought lists or mass DMs.
- money_traps: 3-5 traps, each with its likely cost and a better use of the money.
- tool_stack: 4-8 jobs, each with a free choice and the paid upgrade trigger.

Channel names must name a community, a query pattern or a concrete venue, never a bare platform name.`;
}

export function buildGuardrailRepairPrompt(input: {
  prompt: string;
  previous: unknown;
  issues: string[];
}): string {
  return `${input.prompt}

Your previous answer broke these rules:
${input.issues.map((issue) => `- ${issue}`).join('\n')}

Previous answer:
${JSON.stringify(input.previous, null, 2)}

Return the full corrected object only. Keep every part that already passed.`;
}
