import { ArrowRight, Lock, MessageSquareText } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScoreRing } from '@/components/shared/score-ring';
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
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h2 className="text-xl font-semibold tracking-tight">Make the value obvious.</h2><p className="mt-1 text-sm text-muted-foreground">Same product. A message your buyer can understand.</p></div>
        {copy.psychologicalAngle && <Badge variant="outline" className="font-mono text-[11px]">{copy.psychologicalAngle.replaceAll('_', ' ')}</Badge>}
      </div>
      <div className="relative grid overflow-hidden rounded-lg border border-border md:grid-cols-2">
        <section className="flex min-h-64 flex-col bg-muted/50 p-5 sm:p-6">
          <h3 className="mb-7 flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted-foreground"><span className="size-1.5 rounded-full bg-danger" />Before</h3>
          <p className="text-xl font-medium leading-snug tracking-tight text-muted-foreground">{copy.originalHero ?? 'No hero found'}</p>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{copy.originalSubheadline ?? 'No subheadline found'}</p>
          <div className="mt-auto flex flex-wrap gap-1.5 pt-6">{copy.jargonFlags.map((flag) => <span key={flag.term} title={flag.why_it_fails} className="rounded border border-danger/20 bg-danger-tint px-2 py-1 font-mono text-[11px] text-danger-text">{flag.term}</span>)}</div>
        </section>
        <span aria-hidden="true" className="absolute left-1/2 top-1/2 z-10 hidden size-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-muted md:flex"><ArrowRight className="size-3.5" /></span>
        <section className="flex min-h-64 flex-col border-t border-border bg-card p-5 sm:p-6 md:border-l md:border-t-0">
          <div className="mb-7 flex items-center justify-between gap-2"><h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-success-text"><span className="size-1.5 rounded-full bg-success" />After</h3>{copy.rewritten && <CopyButton text={copy.rewritten.hero} label="Copy hero" />}</div>
          {copy.rewritten ? <><p className="text-xl font-medium leading-snug tracking-tight">{copy.rewritten.hero}</p><p className="mb-4 mt-4 text-sm leading-relaxed text-muted-foreground">{copy.rewritten.subheadline}</p><div className="mt-auto"><CopyButton text={copy.rewritten.subheadline} label="Copy subheadline" /></div></> : <div aria-label="Locked. Included in the Validation Pass." className="flex flex-1 flex-col items-center justify-center gap-3 rounded-md border border-dashed border-border bg-muted/30 p-5 text-center"><Lock className="size-5 text-muted-foreground" /><p className="text-sm">Included in the Validation Pass</p><p className="max-w-56 text-xs leading-relaxed text-muted-foreground">Your rewritten hero, subheadline, and benefit bullets.</p></div>}
        </section>
      </div>
      <Card><CardContent className="grid gap-6 sm:grid-cols-[150px_1fr]">
        <div className="flex items-center gap-4 sm:flex-col sm:items-start">{copy.clarityScore !== null ? <ScoreRing score={copy.clarityScore} /> : <span className="font-mono text-muted-foreground">Not scored</span>}<div><h3 className="font-medium">Clarity score</h3><p className="mt-1 text-xs text-muted-foreground">How the original reads.</p></div></div>
        {copy.breakdown ? <ul className="space-y-3">{BREAKDOWN.map((item) => <li key={item.key} className="space-y-1.5"><div className="flex justify-between gap-3 text-xs"><span className="text-muted-foreground">{item.label}</span><span className="font-mono tabular-nums">{copy.breakdown?.[item.key]}<span className="text-muted-foreground">/{item.max}</span></span></div><div className="h-1 rounded-full bg-muted"><div className="h-full rounded-full bg-foreground/60" style={{ width: `${Math.min(100, Math.max(0, (copy.breakdown?.[item.key] ?? 0) / item.max * 100))}%` }} /></div></li>)}</ul> : <p className="text-sm text-muted-foreground">Breakdown not stored for this scan.</p>}
      </CardContent></Card>
      {copy.rewritten && <Card><CardHeader><CardTitle>Benefits, in buyer language</CardTitle></CardHeader><CardContent><ul className="divide-y divide-border">{copy.rewritten.bullets.map((bullet) => <li key={bullet} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"><span className="text-sm leading-relaxed">{bullet}</span><CopyButton text={bullet} /></li>)}</ul></CardContent></Card>}
      <Card><CardHeader><CardTitle className="flex items-center gap-2"><MessageSquareText className="size-4 text-muted-foreground" />Jargon flags <span className="ml-auto font-mono text-xs tabular-nums text-muted-foreground">{copy.jargonFlags.length} found</span></CardTitle></CardHeader><CardContent>{copy.jargonFlags.length === 0 ? <p className="text-sm text-muted-foreground">No jargon flagged.</p> : <ul className="divide-y divide-border">{copy.jargonFlags.map((flag) => <li key={flag.term} className="space-y-2 py-4 first:pt-0 last:pb-0"><div className="flex flex-wrap items-center gap-2"><Badge variant="destructive" className="border-danger/20 bg-danger-tint text-danger-text">{flag.term}</Badge><ArrowRight className="size-3 text-muted-foreground" aria-hidden="true" /><span className="text-xs">{flag.replacement}</span></div><p className="text-sm leading-relaxed text-muted-foreground">{flag.why_it_fails}</p></li>)}</ul>}</CardContent></Card>
    </div>
  );
}
