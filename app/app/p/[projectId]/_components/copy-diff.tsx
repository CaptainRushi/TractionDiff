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
            <span className="text-sm text-muted-foreground">/100</span>
          </div>
          <Progress value={score} />
          {copy.breakdown ? (
            <ul className="divide-y divide-border text-sm dark:divide-border">
              {BREAKDOWN.map((item) => (
                <li key={item.key} className="flex items-center justify-between gap-3 py-2">
                  <span>{item.label}</span>
                  <span className="font-mono text-muted-foreground dark:text-muted-foreground">
                    {copy.breakdown?.[item.key]}/{item.max}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">Breakdown not stored for this scan.</p>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Before</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground line-through decoration-zinc-400">
              {copy.originalHero ?? 'No hero found'}
            </p>
            <p className="text-sm text-muted-foreground">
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
              <p className="text-sm text-muted-foreground dark:text-muted-foreground">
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
              <p className="text-sm text-muted-foreground">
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
            <p className="text-sm text-muted-foreground">No jargon flagged.</p>
          ) : (
            <ul className="divide-y divide-border dark:divide-border">
              {copy.jargonFlags.map((flag) => (
                <li key={flag.term} className="space-y-1 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="destructive">{flag.term}</Badge>
                    <span className="text-xs text-muted-foreground">→ {flag.replacement}</span>
                  </div>
                  <p className="text-sm text-muted-foreground dark:text-muted-foreground">{flag.why_it_fails}</p>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
