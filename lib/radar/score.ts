import { LIMITS } from '@/lib/config/limits';
import type { IntentScore } from '@/lib/ai/schemas';
import type { SearchHit } from './types';

export interface QualifiedSignal {
  hit: SearchHit;
  pain_intent_score: number;
  matched_pain: string | null;
  signal_type?: IntentScore['signal_type'];
  requested_feature?: IntentScore['requested_feature'];
}

// Maps model scores back to their hits by index; unlisted or low scores are dropped.
export function selectQualified(
  hits: SearchHit[],
  scores: IntentScore[],
  min = LIMITS.MIN_INTENT_SCORE,
  cap = LIMITS.MAX_RADAR_SIGNALS_STORED,
): QualifiedSignal[] {
  const byIndex = new Map(scores.map((score) => [score.index, score]));

  return hits
    .map((hit, index) => ({ hit, score: byIndex.get(index) }))
    .filter(
      (entry): entry is { hit: SearchHit; score: IntentScore } =>
        Boolean(entry.score) && (entry.score?.pain_intent_score ?? 0) >= min,
    )
    .sort(
      (a, b) =>
        b.score.pain_intent_score - a.score.pain_intent_score ||
        (b.hit.publishedAt ?? '').localeCompare(a.hit.publishedAt ?? ''),
    )
    .slice(0, cap)
    .map((entry) => ({
      hit: entry.hit,
      pain_intent_score: entry.score.pain_intent_score,
      matched_pain: entry.score.matched_pain || null,
      ...(entry.score.signal_type ? { signal_type: entry.score.signal_type } : {}),
      ...(entry.score.requested_feature ? { requested_feature: entry.score.requested_feature } : {}),
    }));
}
