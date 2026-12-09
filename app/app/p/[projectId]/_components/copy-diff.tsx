import { z } from 'zod';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ScoreBreakdownSchema } from '@/lib/ai/schemas';
import type { Database } from '@/lib/supabase/types';
import { CopyButton } from './copy-button';

type Audit = Database['public']['Tables']['copy_audits']['Row'];
type Flag = { term: string; why_it_fails: string; replacement: string };

const BREAKDOWN = [
  { key: 'buyer_named', label: 'Buyer named', max: 20 },
  { key: 'pain_or_outcome', label: 'Pain or outcome named', max: 25 },
  { key: 'understandable_mechanism', label: 'Mechanism understandable', max: 20 },
  { key: 'specificity_or_proof', label: 'Specificity or proof', max: 20 },
  { key: 'no_jargon', label: 'No jargon or vagueness', max: 15 },
] as const;

export function CopyDiff({ audit, flags }: { audit: Audit; flags: Flag[] }) {
  const breakdown = ScoreBreakdownSchema.safeParse(audit.score_breakdown);
  const bullets = z.array(z.string()).safeParse(audit.rewritten_bullets);
  const score = audit.clarity_score ?? 0;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <CardTitle>Clarity Score</CardTitle>
            <Badge variant="secondary" className="font-mono">
              {audit.psychological_angle ?? 'no angle'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-4xl font-semibold">{score}</span>
            <span className="text-sm text-zinc-500">/100</span>
          </div>
          <Progress value={score} />
          {breakdown.success ? (
            <ul className="divide-y divide-zinc-200 text-sm dark:divide-zinc-800">
              {BREAKDOWN.map((item) => (
                <li key={item.key} className="flex items-center justify-between gap-3 py-2">
                  <span>{item.label}</span>
                  <span className="font-mono text-zinc-600 dark:text-zinc-400">
                    {breakdown.data[item.key]}/{item.max}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-zinc-500">Breakdown not stored for this scan.</p>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Before</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-zinc-500 line-through decoration-zinc-400">
              {audit.original_hero ?? 'No hero found'}
            </p>
            <p className="text-sm text-zinc-500">
              {audit.original_subheadline ?? 'No subheadline found'}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-base">After</CardTitle>
              <CopyButton text={audit.rewritten_hero} label="Copy hero" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-base font-medium">{audit.rewritten_hero}</p>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {audit.rewritten_subheadline}
            </p>
            <CopyButton text={audit.rewritten_subheadline} label="Copy subheadline" />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Rewritten bullets</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {bullets.success ? (
              bullets.data.map((bullet) => (
                <li key={bullet} className="flex items-start justify-between gap-3">
                  <span className="text-sm">{bullet}</span>
                  <CopyButton text={bullet} />
                </li>
              ))
            ) : (
              <li className="text-sm text-zinc-500">Rewritten bullets not stored for this scan.</li>
            )}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Jargon flags</CardTitle>
        </CardHeader>
        <CardContent>
          {flags.length === 0 ? (
            <p className="text-sm text-zinc-500">No jargon flagged.</p>
          ) : (
            <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {flags.map((flag) => (
                <li key={flag.term} className="space-y-1 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="destructive">{flag.term}</Badge>
                    <span className="text-xs text-zinc-500">→ {flag.replacement}</span>
                  </div>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">{flag.why_it_fails}</p>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
