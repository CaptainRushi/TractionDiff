import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { CopyView } from '@/lib/entitlements/redact';
import { CopyButton } from './copy-button';

const BREAKDOWN = [
  { key: 'buyer_named', label: 'Buyer named', max: 20 },
  { key: 'pain_or_outcome', label: 'Pain or outcome named', max: 25 },
  { key: 'understandable_mechanism', label: 'Mechanism understandable', max: 20 },
  { key: 'specificity_or_proof', label: 'Specificity or proof', max: 20 },
  { key: 'no_jargon', label: 'No jargon or vagueness', max: 15 },
] as const;

export function CopyDiff({ copy }: { copy: CopyView }) {
  const score = copy.clarityScore ?? 0;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <CardTitle>Clarity Score</CardTitle>
            <Badge variant="secondary" className="font-mono">
              {copy.psychologicalAngle ?? 'no angle'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-4xl font-semibold">{score}</span>
            <span className="text-sm text-zinc-500">/100</span>
          </div>
          <Progress value={score} />
          {copy.breakdown ? (
            <ul className="divide-y divide-zinc-200 text-sm dark:divide-zinc-800">
              {BREAKDOWN.map((item) => (
                <li key={item.key} className="flex items-center justify-between gap-3 py-2">
                  <span>{item.label}</span>
                  <span className="font-mono text-zinc-600 dark:text-zinc-400">
                    {copy.breakdown?.[item.key]}/{item.max}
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
              {copy.originalHero ?? 'No hero found'}
            </p>
            <p className="text-sm text-zinc-500">
              {copy.originalSubheadline ?? 'No subheadline found'}
            </p>
          </CardContent>
        </Card>

        {copy.rewritten ? (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-base">After</CardTitle>
                <CopyButton text={copy.rewritten.hero} label="Copy hero" />
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-base font-medium">{copy.rewritten.hero}</p>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                {copy.rewritten.subheadline}
              </p>
              <CopyButton text={copy.rewritten.subheadline} label="Copy subheadline" />
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">After</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-zinc-500">
                The rewritten hero, subheadline and bullets are part of the Validation Pass.
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {copy.rewritten ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Rewritten bullets</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {copy.rewritten.bullets.map((bullet) => (
                <li key={bullet} className="flex items-start justify-between gap-3">
                  <span className="text-sm">{bullet}</span>
                  <CopyButton text={bullet} />
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Jargon flags</CardTitle>
        </CardHeader>
        <CardContent>
          {copy.jargonFlags.length === 0 ? (
            <p className="text-sm text-zinc-500">No jargon flagged.</p>
          ) : (
            <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {copy.jargonFlags.map((flag) => (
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
