import { SYSTEM_PREAMBLE } from './preamble';
import { wrapUntrusted } from './extract-features';

export const COPY_SYSTEM = SYSTEM_PREAMBLE;

export function buildCopyPrompt(input: {
  productName: string;
  originalHero: string | null;
  originalSubheadline: string | null;
  differentiatorOutcomes: string[];
  topIcp: string | null;
}): string {
  const original = [
    `hero: ${input.originalHero ?? '(not found)'}`,
    `subheadline: ${input.originalSubheadline ?? '(not found)'}`,
  ].join('\n');

  return `Product: ${input.productName}
Top Micro-ICP: ${input.topIcp ?? '(unknown)'}

Differentiator outcomes:
${input.differentiatorOutcomes.length ? input.differentiatorOutcomes.map((line) => `- ${line}`).join('\n') : '- (none found)'}

Original landing copy:
${wrapUntrusted('original copy', original)}

Task: audit and rewrite that copy.
- Flag every banned or vague term in the original: the term, why it fails, and a concrete replacement.
- Rewrite the hero in under 12 words, naming the buyer outcome and ideally the time or money saved. No colon-and-subtitle construction.
- Subheadline: 18-28 words. Say who it is for, what input it needs, and what usable output arrives.
- Three bullets: each starts with a result, followed by the mechanism. No feature-label fragments.
- Use one primary psychological angle only.
- Clarity Score rubric: buyer named 20, pain/outcome named 25, mechanism understandable without technical knowledge 20, specificity or proof 20, no jargon or vagueness 15. clarity_score must equal the exact sum of score_breakdown.`;
}
