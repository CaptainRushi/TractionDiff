'use client';

import { ArrowRight, ArrowUpRight, Check, FileCode2, GitBranch, Radio } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CopyDiff } from '@/app/app/p/[projectId]/_components/copy-diff';
import { CopyButton } from '@/app/app/p/[projectId]/_components/copy-button';
import type { CopyView } from '@/lib/entitlements/redact';
import { IntentMeter } from './intent-meter';
import { ScoreRing } from './score-ring';

const sampleCopy: CopyView = {
  clarityScore: 54, psychologicalAngle: 'Cost of inaction',
  originalHero: 'The AI-powered all-in-one platform for seamless product insights.',
  originalSubheadline: 'Empower your team with powerful analytics to take growth to the next level.',
  jargonFlags: [
    { term: 'AI-powered', replacement: 'Name what it does', why_it_fails: 'The technology does not explain the outcome for the buyer.' },
    { term: 'all-in-one', replacement: 'Name the specific job', why_it_fails: 'A broad promise hides the problem this product solves.' },
    { term: 'seamless', replacement: 'Describe the saved work', why_it_fails: 'An adjective provides no evidence of value.' },
  ],
  breakdown: { buyer_named: 8, pain_or_outcome: 15, understandable_mechanism: 12, specificity_or_proof: 10, no_jargon: 9 },
  rewritten: { hero: 'Find out why trials don’t convert—before next month’s churn report.', subheadline: 'See where trial users drop off, find what blocked them, and give your team a clear place to start.', bullets: ['See the steps where trial users stop.', 'Connect each drop-off to the feature behind it.', 'Choose the first fix from evidence.'] },
};

export function HeroReport() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xl shadow-background/30">
      <div className="flex items-center justify-between border-b border-border px-5 py-4"><span className="flex items-center gap-2 text-xs font-medium"><GitBranch className="size-3.5 text-muted-foreground" />trialmetrics / report</span><span className="rounded border border-warning/20 bg-warning-tint px-1.5 py-0.5 font-mono text-[10px] text-warning-text">SAMPLE</span></div>
      <div className="flex gap-6 border-b border-border px-5 text-xs text-muted-foreground"><span className="py-3">Product</span><span className="border-b-2 border-foreground py-3 text-foreground">Copy</span><span className="py-3">Channels</span><span className="py-3">Buyer Radar</span></div>
      <div className="grid sm:grid-cols-2"><div className="bg-muted/40 p-5"><p className="mb-5 font-mono text-[10px] tracking-wider text-muted-foreground">BEFORE</p><p className="text-lg font-medium leading-snug text-muted-foreground">The <span className="bg-danger-tint text-danger-text">AI-powered</span> all-in-one platform for <span className="bg-danger-tint text-danger-text">seamless</span> product insights.</p><p className="mt-6 font-mono text-[10px] text-danger-text">3 jargon flags</p></div><div className="border-t border-border p-5 sm:border-l sm:border-t-0"><p className="mb-5 flex items-center gap-1.5 font-mono text-[10px] tracking-wider text-success-text"><Check className="size-3" />AFTER</p><p className="text-lg font-medium leading-snug">Find out why trials don’t convert—before next month’s churn report.</p><p className="mt-6 text-[11px] text-muted-foreground">Angle: cost of inaction</p></div></div>
      <div className="flex items-center gap-3 border-y border-border px-5 py-4"><ScoreRing score={54} small /><div><p className="text-xs font-medium">Clarity score <span className="ml-1 text-warning-text">Mixed</span></p><p className="mt-1 text-[11px] text-muted-foreground">Good product. Unclear message.</p></div><ArrowRight className="ml-auto size-4 text-muted-foreground" /></div>
      <div className="space-y-3 p-5"><div className="flex justify-between"><span className="flex items-center gap-2 text-xs font-medium"><Radio className="size-3.5 text-success" />Buyer Radar</span><span className="font-mono text-[10px] text-muted-foreground">SAMPLE THREAD</span></div><p className="text-sm">“Why do my trials never convert to paid?”</p><div className="flex items-center justify-between"><span className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-foreground">RD · r/SaaS</span><IntentMeter score={82} /></div></div>
    </div>
  );
}

export function SampleReport() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4 sm:px-7"><div><p className="font-medium">Trialmetrics</p><p className="mt-1 flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground"><FileCode2 className="size-3" />Illustrative product · not a live scan</p></div><span className="rounded border border-warning/25 bg-warning-tint px-2 py-1 font-mono text-[10px] text-warning-text">SAMPLE REPORT</span></div>
      <Tabs defaultValue="copy" className="gap-0">
        <TabsList variant="line" className="w-full justify-start gap-4 overflow-x-auto rounded-none border-b border-border px-5 group-data-horizontal/tabs:h-12 sm:gap-7 sm:px-7"><TabsTrigger value="product" className="min-h-11">Product</TabsTrigger><TabsTrigger value="copy" className="min-h-11">Copy</TabsTrigger><TabsTrigger value="channels" className="min-h-11">Channels</TabsTrigger><TabsTrigger value="radar" className="min-h-11">Buyer Radar</TabsTrigger></TabsList>
        <div className="p-5 sm:p-7">
          <TabsContent value="copy"><CopyDiff copy={sampleCopy} /></TabsContent>
          <TabsContent value="product" className="space-y-5"><h3 className="text-xl font-semibold">What the product actually does.</h3><p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">Trialmetrics helps SaaS teams understand where trial users stop and which product behavior affects conversion.</p><div className="rounded-md border border-border p-5"><p className="text-sm font-medium">Trial drop-off analysis</p><p className="my-2 text-sm text-muted-foreground">Find the first point where a trial user loses momentum.</p><span className="break-all font-mono text-xs text-muted-foreground">Illustrative source: app/analytics/funnel.ts</span></div></TabsContent>
          <TabsContent value="channels" className="space-y-5"><h3 className="text-xl font-semibold">Choose where to spend your attention.</h3><div className="grid gap-5 sm:grid-cols-2"><div className="space-y-3 rounded-md border border-border p-5"><p className="flex items-center gap-2 font-medium"><ArrowUpRight className="size-4 text-success" />Go here</p><p className="text-sm">r/SaaS · trial-conversion discussions</p><p className="text-sm text-muted-foreground">Start with the founder’s question. Share a useful diagnostic before mentioning your product.</p></div><div className="space-y-3 rounded-md border border-border p-5"><p className="font-medium">Not yet: broad paid ads</p><p className="text-sm text-muted-foreground">Test the message in real conversations before paying to distribute it.</p><p className="font-mono text-xs text-muted-foreground">Reconsider after repeat buyer interest.</p></div></div></TabsContent>
          <TabsContent value="radar" className="space-y-5"><h3 className="text-xl font-semibold">People asking for what you built.</h3><p className="text-sm text-muted-foreground">Sample conversations. TractionDiff never posts for you.</p><div className="grid gap-4 sm:grid-cols-2">{[{ platform: 'RD · r/SaaS', score: 92, title: 'Where do you start when trial users stop coming back?' }, { platform: 'HN · Hacker News', score: 82, title: 'How do you find the step that breaks onboarding?' }].map((thread) => <div key={thread.title} className="space-y-4 rounded-lg border border-border p-5"><span className="font-mono text-xs text-muted-foreground">{thread.platform} · SAMPLE</span><p className="font-medium">{thread.title}</p><IntentMeter score={thread.score} /><div><CopyButton text="Start by comparing the first session of users who return with those who don’t. Which action is missing? That gives you one concrete onboarding hypothesis to test." label="Copy sample reply" /></div></div>)}</div></TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
