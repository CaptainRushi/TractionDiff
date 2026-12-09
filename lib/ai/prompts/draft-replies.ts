import { LIMITS } from '@/lib/config/limits';
import type { QualifiedSignal } from '@/lib/radar/score';
import { truncate } from '@/lib/utils/text';
import { wrapUntrusted } from './extract-features';
import { SYSTEM_PREAMBLE } from './preamble';

export const REPLY_SYSTEM = SYSTEM_PREAMBLE;

export function buildReplyPrompt(input: {
  productName: string;
  productUrl: string;
  featureOutcomes: string[];
  signals: QualifiedSignal[];
}): string {
  const signals = input.signals
    .map((signal, index) =>
      [
        `#${index} ${signal.hit.platform} · intent ${signal.pain_intent_score}`,
        `title: ${signal.hit.title ?? '(none)'}`,
        `url: ${signal.hit.url}`,
        `snippet: ${truncate(signal.hit.snippet, LIMITS.MAX_SNIPPET_CHARS)}`,
      ].join('\n'),
    )
    .join('\n\n');

  return `Product: ${input.productName} (${input.productUrl})
What it helps with:
${input.featureOutcomes.map((outcome) => `- ${outcome}`).join('\n') || '- (no outcomes supplied)'}

${wrapUntrusted('public posts to reply to', signals)}

Task: draft one public reply and one DM per post above.

Public reply rules:
- 60-110 words.
- Open by answering or diagnosing the person's problem.
- Give at least one useful action that works without the product.
- Mention the product only when the match is direct.
- If mentioning it, disclose the relationship: "I built..." or "I'm working on...".
- Maximum one link, never in the first sentence.
- Never say "DM me", "check it out", "game changer", "perfect for you", or claim results without supplied proof.
- Match the platform: Reddit conversational, HN technical and restrained, X shorter.

DM rules:
- Three lines, fewer than 50 words total.
- Line 1 refers to their exact stated pain.
- Line 2 offers one useful idea.
- Line 3 discloses the product and asks permission to share, with no link.

Return one draft per index. Set mention_product truthfully and list any safety concern in safety_flags.`;
}
