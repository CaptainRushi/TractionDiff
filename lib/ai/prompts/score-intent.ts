import { LIMITS } from '@/lib/config/limits';
import type { SearchHit } from '@/lib/radar/types';
import { truncate } from '@/lib/utils/text';
import { wrapUntrusted } from './extract-features';
import { SYSTEM_PREAMBLE } from './preamble';

export const INTENT_SYSTEM = SYSTEM_PREAMBLE;

const RUBRIC = `Score each result with this fixed rubric:
+35 explicitly asks for a tool, recommendation or alternative
+25 describes the exact pain the product solves
+15 current urgency, deadline, active migration or budget
+15 mentions paying for or replacing a competing tool
+10 published within 72 hours
-20 general discussion with no personal need
-40 promotional post, job listing, tutorial or news item
-100 the product's own post or a duplicate

Clamp pain_intent_score to 0-100. Set display true only when the score is 60 or higher.
matched_pain must cite evidence from the supplied snippet only. Never invent a post.
Set signal_type to pain_point, feature_request, competitor_churn, or tool_search. Set requested_feature only when the snippet explicitly asks for one.`;

export function buildIntentPrompt(input: {
  productSummary: string;
  microIcps: { job_title: string; daily_pain_trigger: string }[];
  hits: SearchHit[];
}): string {
  const hits = input.hits
    .map((hit, index) =>
      [
        `#${index} ${hit.platform}${hit.publishedAt ? ` · ${hit.publishedAt}` : ''}`,
        `title: ${hit.title ?? '(none)'}`,
        `snippet: ${truncate(hit.snippet, LIMITS.MAX_SNIPPET_CHARS)}`,
      ].join('\n'),
    )
    .join('\n\n');

  const profile = [input.productSummary, ...input.microIcps.map((icp) => `- ${icp.job_title}: ${icp.daily_pain_trigger}`)].join('\n');
  return `${wrapUntrusted('product and buyers', profile)}

${wrapUntrusted('public search results', hits)}

Task: score buyer intent for every result above.
${RUBRIC}
Return one score per index, in index order.`;
}
