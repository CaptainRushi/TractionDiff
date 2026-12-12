import { Block02Audit100Schema, Block04GapsDiffSchema, BLOCK_SCHEMAS, type BlockKey } from '@/lib/ai/schemas';
import { flagJargon } from '@/lib/config/jargon';

export function validateBlock(key: BlockKey, value: unknown, sourceRefs: string[], originalHero?: string) {
  let output = BLOCK_SCHEMAS[key].parse(value);
  if (key === 'block_02_audit_100') {
    const audit = Block02Audit100Schema.parse(output);
    audit.overall_score = Object.values(audit.pillar_scores).reduce((sum, pillar) => sum + pillar.score, 0);
    audit.verdict_label = audit.overall_score < 40 ? 'Fix before promoting' : audit.overall_score < 70 ? 'Leaky bucket' : audit.overall_score < 85 ? 'Launch ready' : 'Strong foundations';
    output = audit;
  }
  if (key === 'block_04_gaps_diff') {
    const copy = Block04GapsDiffSchema.parse(output);
    if (originalHero !== undefined) copy.original_hero = originalHero;
    if (copy.score_breakdown) copy.clarity_before = Object.values(copy.score_breakdown).reduce((sum, value) => sum + value, 0);
    if (flagJargon([copy.rewritten_hero, copy.rewritten_subheadline, ...copy.rewritten_bullets].join(' ')).length) throw new Error('Rewrite contains banned jargon');
    output = copy;
  }
  const known = new Set(sourceRefs);
  const walk = (value: unknown): void => {
    if (!value || typeof value !== 'object') return;
    if (Array.isArray(value)) { value.forEach(walk); return; }
    for (const [name, item] of Object.entries(value)) {
      if (name === 'source_ref' && (typeof item !== 'string' || !known.has(item))) throw new Error('Unverified source reference');
      if (name === 'source_refs' && (!Array.isArray(item) || item.some((ref) => typeof ref !== 'string' || !known.has(ref)))) throw new Error('Unverified source references');
      walk(item);
    }
  };
  walk(output);
  return output;
}
