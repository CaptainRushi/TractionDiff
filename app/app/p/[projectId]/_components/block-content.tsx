'use client';

import { useState } from 'react';
import Image from 'next/image';
import { z } from 'zod';
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  CheckCircle2,
  ExternalLink,
  GitCompareArrows,
  Layers,
  Minus,
  Plus,
  Search,
  ShieldAlert,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  Block01XRaySchema,
  Block02Audit100Schema,
  Block03FeatureTriageSchema,
  Block04GapsDiffSchema,
  Block05StrategySchema,
  Block06GrowthRetentionSchema,
  Block07AdsColdDmSchema,
  Block08SamplePostsSchema,
  Block09RadarCommunitiesSchema,
  Block10ToolsStackSchema,
  Block11AiPlaybookSchema,
  Block12CompetitorMatrixSchema,
  type BlockKey,
} from '@/lib/ai/schemas';
import { PILLAR_WEIGHTS } from '@/lib/blocks/catalog';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SourceChip } from '@/components/shared/source-chip';
import { resolveToolIcon } from '@/lib/config/icon-resolver';
import { CopyButton } from './copy-button';

const label = (name: string) =>
  name.replaceAll('_', ' ').replace(/^\w/, (letter) => letter.toUpperCase());

function RecommendationAccordion({
  items,
  prefix = 'rec',
}: {
  items: Array<{ title: string; reason: string; action: string; source_refs: string[] }>;
  prefix?: string;
}) {
  return (
    <Accordion type="multiple" className="space-y-2">
      {items.map((item, idx) => (
        <AccordionItem
          key={`${prefix}-${item.title}-${idx}`}
          value={`${prefix}-${idx}`}
          className="glass-card-subtle rounded-2xl border px-4"
        >
          <AccordionTrigger className="py-3 text-left font-display text-sm font-semibold text-slate-900 hover:no-underline">
            {item.title}
          </AccordionTrigger>
          <AccordionContent className="space-y-2.5 pb-4 text-xs leading-relaxed text-slate-600">
            <p>{item.reason}</p>
            <div className="rounded-xl border border-blue-200/60 bg-blue-50/55 px-3 py-2 text-slate-800">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-blue-700">
                Action ·{' '}
              </span>
              {item.action}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {item.source_refs.map((ref) => (
                <SourceChip key={ref} source={ref} />
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

// Fallback structured renderer for any unexpected payload shape.
export function StructuredContent({ value, depth = 0 }: { value: unknown; depth?: number }) {
  if (value === null || value === undefined) return null;
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return (
      <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-600 [overflow-wrap:anywhere]">
        {String(value)}
      </p>
    );
  }
  if (Array.isArray(value)) {
    return (
      <div className="space-y-3">
        {value.map((item, index) => (
          <div
            key={index}
            className={typeof item === 'object' ? 'glass-card-subtle rounded-2xl p-4' : ''}
          >
            <StructuredContent value={item} depth={depth + 1} />
          </div>
        ))}
      </div>
    );
  }
  if (typeof value !== 'object') return null;

  return (
    <div className="space-y-3.5">
      {Object.entries(value).map(([key, item]) => {
        if (key === 'source_refs' && Array.isArray(item)) {
          return (
            <div key={key} className="flex flex-wrap gap-2">
              {item
                .filter((ref): ref is string => typeof ref === 'string')
                .map((ref) => (
                  <SourceChip key={ref} source={ref} />
                ))}
            </div>
          );
        }
        if (key === 'source_ref' && typeof item === 'string') {
          return <SourceChip key={key} source={item} />;
        }
        return (
          <div key={key}>
            <p
              className={
                depth === 0
                  ? 'font-display mb-2 text-sm font-bold text-slate-900'
                  : 'mb-1 font-mono text-[11px] uppercase tracking-wider text-slate-500'
              }
            >
              {label(key)}
            </p>
            <StructuredContent value={item} depth={depth + 1} />
          </div>
        );
      })}
    </div>
  );
}

const PRICE_POINT_LABELS: Record<string, string> = {
  free: 'Free',
  under_20: 'Under $20/mo',
  '20_60': '$20–$60/mo',
  '60_200': '$60–$200/mo',
  enterprise: 'Enterprise',
  unknown: 'Unknown',
};

function XRay({ data }: { data: z.infer<typeof Block01XRaySchema> }) {
  return (
    <div className="space-y-6">
      <div className="glass-card-subtle rounded-2xl bg-gradient-to-br from-blue-50/70 via-white/75 to-emerald-50/55 p-5">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-blue-700">
            Plain-English Product Summary
          </span>
          <Badge className="rounded-full bg-slate-900 px-2.5 py-0.5 font-mono text-[10px] text-white">
            Pricing: {PRICE_POINT_LABELS[data.price_point] ?? label(data.price_point)}
          </Badge>
        </div>
        <p className="max-w-3xl font-serif text-[17px] leading-relaxed text-slate-900">
          {data.product_summary}
        </p>
      </div>

      <div className="space-y-2.5">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Detected Stack
        </p>
        <div className="flex flex-wrap gap-2.5">
          {data.detected_stack.map((stack) => (
            <div
              key={stack.name}
              className="glass-card-subtle flex items-center gap-2.5 rounded-2xl px-3.5 py-2"
            >
              <div>
                <p className="font-display text-xs font-bold text-slate-900">
                  {stack.name}{' '}
                  <span className="ml-1 rounded-full bg-blue-100/80 px-2 py-0.5 font-mono text-[10px] font-medium text-blue-800">
                    {stack.category}
                  </span>
                </p>
                <div className="mt-1">
                  <SourceChip source={stack.source_ref} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2.5">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Target Micro-ICPs
        </p>
        <div className="grid gap-4 md:grid-cols-3">
          {data.micro_icps.map((icp, index) => (
            <div
              key={icp.job_title}
              className="glass-card-subtle flex flex-col justify-between gap-3 rounded-2xl p-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Badge className="rounded-full bg-blue-100 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-blue-800">
                    Buyer {String(index + 1).padStart(2, '0')}
                  </Badge>
                  <span className="rounded-full bg-emerald-100/80 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-800">
                    {icp.budget_band_usd_month}
                  </span>
                </div>
                <h3 className="font-display text-sm font-bold text-slate-900">{icp.job_title}</h3>
                <p className="font-serif italic text-xs leading-relaxed text-slate-600">
                  {icp.daily_pain_trigger}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5 border-t border-slate-200/70 pt-2.5">
                {icp.where_they_hang_out.map((place) => (
                  <span
                    key={place}
                    className="rounded-full bg-slate-100/90 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                  >
                    {place}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <Accordion type="single" collapsible>
        <AccordionItem value="features" className="glass-card-subtle rounded-2xl border px-4">
          <AccordionTrigger className="py-3.5 font-display text-sm font-bold text-slate-900 hover:no-underline">
            <span>{data.features.length} detected features and gaps</span>
          </AccordionTrigger>
          <AccordionContent className="pb-4 pt-1">
            <div className="grid gap-3 md:grid-cols-2">
              {data.features.map((feature) => (
                <article
                  key={feature.feature_name}
                  className="glass-card-subtle space-y-2.5 rounded-2xl p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge
                      className={
                        feature.category === 'differentiator'
                          ? 'rounded-full bg-emerald-100 text-emerald-800'
                          : feature.category === 'missing_gap'
                            ? 'rounded-full bg-amber-100 text-amber-800'
                            : 'rounded-full bg-slate-100 text-slate-700'
                      }
                    >
                      {label(feature.category)}
                    </Badge>
                    <span className="font-mono text-[11px] font-semibold text-slate-600 tabular-nums">
                      {feature.confidence}% conf
                    </span>
                  </div>
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    {feature.feature_name}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600">{feature.buyer_outcome}</p>
                  <Progress value={feature.confidence} className="h-1.5" />
                  <SourceChip source={feature.source_ref} />
                </article>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

function Audit({ data }: { data: z.infer<typeof Block02Audit100Schema> }) {
  const verdictTone =
    data.overall_score >= 75
      ? 'bg-emerald-100 text-emerald-800'
      : data.overall_score >= 55
        ? 'bg-amber-100 text-amber-900'
        : 'bg-rose-100 text-rose-800';

  return (
    <div className="space-y-6">
      <div className="glass-card-subtle flex flex-wrap items-center justify-between gap-5 rounded-2xl bg-gradient-to-br from-white/80 via-slate-50/70 to-blue-50/50 p-5">
        <div className="flex items-baseline gap-2">
          <span className="font-display text-6xl font-bold tracking-tight text-slate-900 tabular-nums">
            {data.overall_score}
          </span>
          <span className="font-mono text-xl text-slate-400">/100</span>
        </div>
        <div className="min-w-[200px] flex-1 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge className={`rounded-full px-3 py-1 text-xs font-semibold ${verdictTone}`}>
              {data.verdict_label}
            </Badge>
            <span className="font-serif italic text-xs text-slate-600">
              Evidence-based editorial assessment
            </span>
          </div>
          <Progress value={data.overall_score} className="h-2" />
        </div>
      </div>

      <Accordion type="multiple" className="space-y-2">
        {Object.entries(data.pillar_scores).map(([key, pillar]) => {
          const max = PILLAR_WEIGHTS[key as keyof typeof PILLAR_WEIGHTS];
          const pct = Math.round((pillar.score / max) * 100);
          return (
            <AccordionItem
              key={key}
              value={key}
              className="glass-card-subtle rounded-2xl border px-4"
            >
              <AccordionTrigger className="py-3 hover:no-underline">
                <div className="grid w-full grid-cols-[minmax(0,1fr)_88px_48px] items-center gap-3 pr-2 text-xs">
                  <span className="font-display font-semibold text-slate-900">
                    {label(key)}
                    {pillar.confidence === 'unknown' ? (
                      <span className="ml-1.5 rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[10px] text-amber-800">
                        Unknown
                      </span>
                    ) : null}
                  </span>
                  <span
                    role="meter"
                    aria-label={label(key)}
                    aria-valuenow={pillar.score}
                    aria-valuemin={0}
                    aria-valuemax={max}
                    className="h-2 overflow-hidden rounded-full bg-slate-200/80"
                  >
                    <span
                      className={`block h-full rounded-full ${
                        pct < 50 ? 'bg-rose-500' : pct < 75 ? 'bg-amber-500' : 'bg-emerald-600'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </span>
                  <span className="text-right font-mono font-semibold text-slate-800 tabular-nums">
                    {pillar.score}/{max}
                  </span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="space-y-2.5 pb-4 text-xs">
                <p className="text-slate-600">{pillar.evidence}</p>
                <p className="rounded-xl bg-white/80 px-3 py-2 font-medium text-slate-900">
                  Fix: {pillar.fix}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {pillar.source_refs.map((ref) => (
                    <SourceChip key={ref} source={ref} />
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>

      <Alert className="glass-card-subtle rounded-2xl border-amber-200/80 bg-amber-50/70 text-amber-950">
        <AlertTriangle className="size-4 text-amber-700" aria-hidden="true" />
        <AlertTitle className="font-display text-xs font-bold uppercase tracking-wider">
          What could stop conversion
        </AlertTitle>
        <AlertDescription className="mt-1.5 space-y-3 text-sm text-amber-950">
          <p>{data.root_causes[0]?.reason}</p>
          <RecommendationAccordion items={data.root_causes} prefix="audit-root" />
        </AlertDescription>
      </Alert>
    </div>
  );
}

function Triage({ data }: { data: z.infer<typeof Block03FeatureTriageSchema> }) {
  const groups = [
    {
      title: 'Required to win',
      items: data.required_to_win,
      icon: Plus,
      badgeTone: 'bg-emerald-100 text-emerald-800',
    },
    {
      title: 'Keep & polish',
      items: data.keep_and_polish,
      icon: Sparkles,
      badgeTone: 'bg-blue-100 text-blue-800',
    },
    {
      title: 'Defer for now',
      items: data.waste_to_implement_now,
      icon: Minus,
      badgeTone: 'bg-rose-100 text-rose-800',
    },
  ];

  return (
    <div className="grid gap-5 md:grid-cols-3">
      {groups.map((group) => {
        const Icon = group.icon;
        return (
          <section key={group.title} className="glass-card-subtle space-y-3 rounded-2xl p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display flex items-center gap-2 text-sm font-bold text-slate-900">
                <span className={`flex size-6 items-center justify-center rounded-full ${group.badgeTone}`}>
                  <Icon className="size-3.5" aria-hidden="true" />
                </span>
                {group.title}
              </h3>
              <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                {group.items.length}
              </span>
            </div>
            <div className="space-y-3">
              {group.items.map((item) => (
                <div key={item.title} className="rounded-xl bg-white/80 p-3 shadow-xs">
                  <div className="flex flex-wrap items-start justify-between gap-1.5">
                    <h4 className="font-display text-xs font-bold text-slate-900">{item.title}</h4>
                    {'estimated_hours_saved' in item ? (
                      <Badge className="rounded-full bg-rose-100 px-2 py-0.5 font-mono text-[10px] text-rose-800">
                        ~{String(item.estimated_hours_saved)}h saved
                      </Badge>
                    ) : null}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.reason}</p>
                  <Accordion type="single" collapsible className="mt-1">
                    <AccordionItem value="action" className="border-none">
                      <AccordionTrigger className="py-1.5 text-[11px] font-semibold text-blue-700 hover:no-underline">
                        Action &amp; evidence
                      </AccordionTrigger>
                      <AccordionContent className="space-y-2 pb-1 text-xs text-slate-700">
                        <p>{item.action}</p>
                        <div className="flex flex-wrap gap-1">
                          {item.source_refs.map((ref) => (
                            <SourceChip key={ref} source={ref} />
                          ))}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function CopyDiffBlock({ data }: { data: z.infer<typeof Block04GapsDiffSchema> }) {
  const text = [data.rewritten_hero, data.rewritten_subheadline, ...data.rewritten_bullets].join(
    '\n\n',
  );
  const delta = data.clarity_after - data.clarity_before;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="glass-card-subtle space-y-4 rounded-2xl border-rose-200/70 bg-rose-50/55 p-5">
          <div className="flex items-center justify-between gap-2">
            <Badge className="rounded-full bg-rose-100 font-mono text-[10px] uppercase text-rose-800">
              − Before
            </Badge>
            <span className="font-mono text-xs font-semibold text-rose-700 tabular-nums">
              Clarity {data.clarity_before}/100
            </span>
          </div>
          <p className="font-serif text-lg leading-relaxed text-slate-600 line-through">
            {data.original_hero || 'No original hero found'}
          </p>
          <div className="flex flex-wrap gap-2">
            {data.jargon_flags.map((flag) => (
              <span
                key={flag.term}
                title={`${flag.why_it_fails} -> ${flag.replacement}`}
                className="rounded-full border border-rose-200 bg-white/80 px-2.5 py-1 text-xs font-medium text-rose-800"
              >
                {flag.term} <ArrowRight className="inline size-3" aria-hidden="true" />{' '}
                <span className="font-semibold text-emerald-700">{flag.replacement}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="glass-card-subtle space-y-4 rounded-2xl border-emerald-200/80 bg-emerald-50/55 p-5">
          <div className="flex items-center justify-between gap-2">
            <Badge className="rounded-full bg-emerald-600 font-mono text-[10px] uppercase text-white">
              + After
            </Badge>
            <span className="font-mono text-xs font-semibold text-emerald-800 tabular-nums">
              Clarity {data.clarity_after}/100 ({delta >= 0 ? `+${delta}` : delta})
            </span>
          </div>
          <h3 className="font-display text-2xl font-bold leading-snug tracking-tight text-slate-900">
            {data.rewritten_hero}
          </h3>
          <p className="font-serif text-sm leading-relaxed text-slate-700">
            {data.rewritten_subheadline}
          </p>
          <ul className="space-y-1.5 text-xs text-slate-800">
            {data.rewritten_bullets.map((bullet) => (
              <li key={bullet} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
          <CopyButton text={text} label="Copy rewrite" />
        </div>
      </div>

      <p className="font-serif italic text-xs text-slate-500">
        Clarity scores are editorial estimates, not measured conversion results.
      </p>

      <div className="flex flex-wrap gap-2">
        {data.source_refs.map((ref) => (
          <SourceChip key={ref} source={ref} />
        ))}
      </div>

      <RecommendationAccordion items={data.platform_gaps_vs_market} prefix="copy-gaps" />
    </div>
  );
}

function StrategyBlock({ data }: { data: z.infer<typeof Block05StrategySchema> }) {
  return (
    <div className="space-y-5">
      <div className="glass-card-subtle rounded-2xl bg-gradient-to-br from-indigo-50/70 via-white/80 to-blue-50/50 p-5">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-indigo-700">
          Positioning Statement
        </span>
        <p className="mt-2 font-serif text-lg leading-relaxed text-slate-900">
          {data.positioning_statement}
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {[
          { label: 'Pricing ladder', text: data.pricing_and_offer.pricing_ladder },
          { label: 'Risk reversal', text: data.pricing_and_offer.risk_reversal },
          { label: 'Lead magnet', text: data.pricing_and_offer.lead_magnet },
        ].map((card) => (
          <div key={card.label} className="glass-card-subtle rounded-2xl p-4">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-blue-700">
              {card.label}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-700">{card.text}</p>
          </div>
        ))}
      </div>

      <div className="space-y-2.5">
        <h3 className="font-display text-sm font-bold text-slate-900">Marketing Plays</h3>
        <RecommendationAccordion items={data.marketing_strategy} prefix="strat-mkt" />
      </div>

      <div className="space-y-2.5">
        <h3 className="font-display text-sm font-bold text-slate-900">Product Upgrades</h3>
        <RecommendationAccordion items={data.product_upgrades} prefix="strat-prod" />
      </div>

      <div className="glass-card-subtle rounded-2xl p-4">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          Market Feedback Loop
        </span>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-700">{data.market_feedback_loop}</p>
      </div>
    </div>
  );
}

function GrowthRetentionBlock({ data }: { data: z.infer<typeof Block06GrowthRetentionSchema> }) {
  return (
    <div className="space-y-5">
      <div className="grid gap-3 md:grid-cols-2">
        {data.acquisition.map((step, idx) => (
          <div key={`${step.milestone}-${idx}`} className="glass-card-subtle space-y-2 rounded-2xl p-4">
            <div className="flex items-center justify-between gap-2">
              <Badge className="rounded-full bg-blue-100 font-mono text-[10px] font-semibold text-blue-800">
                {step.milestone} users
              </Badge>
              <span className="font-display text-xs font-bold text-slate-900">{step.channel}</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-700">{step.exact_action}</p>
            <p className="rounded-xl bg-emerald-50/80 px-3 py-1.5 text-[11px] font-medium text-emerald-900">
              Measure: {step.success_measure}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {[
          { day: 'Day 1', copy: data.retention.day_1, tone: 'bg-blue-100 text-blue-800' },
          { day: 'Day 7', copy: data.retention.day_7, tone: 'bg-indigo-100 text-indigo-800' },
          { day: 'Day 30', copy: data.retention.day_30, tone: 'bg-emerald-100 text-emerald-800' },
        ].map((item) => (
          <div key={item.day} className="glass-card-subtle space-y-2 rounded-2xl p-4">
            <Badge className={`rounded-full font-mono text-[10px] font-semibold ${item.tone}`}>
              <TrendingUp className="mr-1 size-3" aria-hidden="true" />
              {item.day}
            </Badge>
            <p className="text-xs leading-relaxed text-slate-700">{item.copy}</p>
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <h3 className="font-display text-sm font-bold text-slate-900">Sales Multipliers</h3>
        <RecommendationAccordion items={data.sales_multipliers} prefix="growth-sales" />
      </div>

      <div className="glass-card-subtle rounded-2xl p-4">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-rose-700">
          Churn Recovery Triggers
        </p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-700">
          {data.retention.churn_recovery_triggers.map((trigger) => (
            <li key={trigger}>{trigger}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Posts({ data }: { data: z.infer<typeof Block08SamplePostsSchema> }) {
  const tabs = [
    { id: 'X', label: 'X', content: [data.x.hook, ...data.x.posts].join('\n\n') },
    { id: 'Threads', label: 'Threads', content: data.threads },
    { id: 'Reddit', label: 'Reddit', content: `${data.reddit.title}\n\n${data.reddit.body}` },
    {
      id: 'Show HN',
      label: 'Show HN',
      content: `${data.hacker_news.title}\n\n${data.hacker_news.first_comment}`,
    },
    {
      id: 'Product Hunt',
      label: 'Product Hunt',
      content: `${data.product_hunt.tagline}\n\n${data.product_hunt.description}\n\n${data.product_hunt.maker_comment}`,
    },
  ] as const;

  return (
    <div className="space-y-4">
      <Tabs defaultValue="X" className="w-full">
        <TabsList className="glass-pill h-auto flex-wrap p-1">
          {tabs.map((tab) => (
            <TabsTrigger key={tab.id} value={tab.id} className="rounded-full px-3.5 py-1.5 text-xs">
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {tabs.map((tab) => (
          <TabsContent key={tab.id} value={tab.id} className="mt-3 space-y-3">
            <div className="glass-card-subtle rounded-2xl p-4">
              <pre className="whitespace-pre-wrap font-mono text-xs leading-7 text-slate-800 [overflow-wrap:anywhere]">
                {tab.content}
              </pre>
              <div className="mt-4 flex justify-end">
                <CopyButton text={tab.content} label="Copy post" />
              </div>
            </div>
            {tab.id === 'Reddit' ? (
              <Alert className="glass-card-subtle rounded-2xl border-amber-200/80 bg-amber-50/75 text-amber-950">
                <AlertTriangle className="size-4 text-amber-700" aria-hidden="true" />
                <AlertDescription className="text-xs">{data.reddit.mod_safety_note}</AlertDescription>
              </Alert>
            ) : null}
          </TabsContent>
        ))}
      </Tabs>
      <p className="font-serif italic text-xs text-slate-500">
        Draft only. Verify every claim and community rule before posting.
      </p>
    </div>
  );
}

function AdsPlaybook({ data }: { data: z.infer<typeof Block07AdsColdDmSchema> }) {
  return (
    <div className="space-y-6">
      <div className="space-y-2.5">
        <h3 className="font-display text-sm font-bold text-slate-900">Start with organic channels</h3>
        <RecommendationAccordion items={data.free_organic_plays} prefix="ads-organic" />
      </div>

      <div>
        <h3 className="font-display mb-3 text-sm font-bold text-slate-900">
          Spend only after the prerequisite
        </h3>
        <div className="grid gap-3 md:grid-cols-2">
          {data.paid_ads.map((ad) => (
            <article key={ad.network} className="glass-card-subtle space-y-3 rounded-2xl p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-display text-sm font-bold text-slate-900">{ad.network}</h4>
                <Badge className="rounded-full bg-blue-100 font-mono text-[10px] font-semibold text-blue-800">
                  ${ad.budget_cap_usd} total test cap
                </Badge>
              </div>
              <p className="text-xs leading-relaxed text-slate-600">{ad.prerequisite}</p>
              <p className="rounded-xl border border-amber-200/70 bg-amber-50/75 px-3 py-2 text-xs font-medium text-amber-950">
                Stop: {ad.stop_loss_rule}
              </p>
              <Accordion type="single" collapsible>
                <AccordionItem value="targeting" className="border-none">
                  <AccordionTrigger className="py-1.5 text-xs font-semibold text-slate-700">
                    Targeting &amp; draft headline
                  </AccordionTrigger>
                  <AccordionContent className="space-y-2 pb-1 text-xs">
                    <p className="text-slate-600">{ad.targeting}</p>
                    <p className="font-display font-semibold text-slate-900">{ad.headline}</p>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </article>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-display mb-3 text-sm font-bold text-slate-900">
          Cold DMs, written for a conversation
        </h3>
        <ul className="glass-card-subtle mb-4 list-disc space-y-1.5 rounded-2xl p-4 pl-8 text-xs text-slate-700">
          {data.cold_dm_rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
        <div className="grid gap-3 md:grid-cols-2">
          {data.scripts.map((script) => (
            <article key={script.platform} className="glass-card-subtle space-y-3 rounded-2xl p-4">
              <div className="flex items-center justify-between gap-2">
                <Badge className="rounded-full bg-slate-900 font-mono text-[10px] text-white">
                  {script.platform}
                </Badge>
                <CopyButton label="Copy DM" text={script.opening_lines.join('\n')} />
              </div>
              <p className="font-serif italic text-xs text-slate-600">{script.scenario}</p>
              <p className="whitespace-pre-wrap rounded-xl bg-white/80 p-3 font-mono text-xs leading-6 text-slate-800">
                {script.opening_lines.join('\n')}
              </p>
              <Accordion type="single" collapsible>
                <AccordionItem value="followup" className="border-none">
                  <AccordionTrigger className="py-1.5 text-xs font-semibold text-slate-700">
                    Day-4 follow-up
                  </AccordionTrigger>
                  <AccordionContent className="space-y-2 pb-1 text-xs text-slate-700">
                    <p>{script.follow_up_day_4}</p>
                    <CopyButton label="Copy follow-up" text={script.follow_up_day_4} />
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

function Communities({ data }: { data: z.infer<typeof Block09RadarCommunitiesSchema> }) {
  return (
    <div className="space-y-4">
      <p className="font-serif italic text-xs text-slate-600">
        Suggested communities. Membership, activity, and current rules need manual verification.
      </p>
      <div className="grid gap-3 md:grid-cols-2">
        {data.recommended_communities.map((community) => (
          <article key={community.name} className="glass-card-subtle space-y-3 rounded-2xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-slate-900">{community.name}</h3>
              <Badge className="rounded-full bg-blue-100 px-2.5 py-0.5 font-mono text-[10px] text-blue-800">
                {community.platform}
              </Badge>
            </div>
            <p className="text-xs leading-relaxed text-slate-600">{community.why_buyers_are_there}</p>
            <p className="rounded-xl bg-white/80 px-3 py-2 text-xs leading-relaxed text-slate-800">
              {community.contribution_angle}
            </p>
            <Accordion type="single" collapsible>
              <AccordionItem value="rules" className="border-none">
                <AccordionTrigger className="py-1.5 text-xs font-semibold text-amber-800">
                  Rules to check
                </AccordionTrigger>
                <AccordionContent className="pb-1 text-xs leading-relaxed text-slate-600">
                  {community.rules_to_check}
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </article>
        ))}
      </div>
    </div>
  );
}

function ToolIcon({ tool }: { tool: z.infer<typeof Block10ToolsStackSchema>['matches'][number] }) {
  const [failed, setFailed] = useState(false);
  const icon = tool.icon ?? resolveToolIcon(tool.icon_slug, tool.domain, tool.icon_color_hex);
  const src = icon.primarySvgUrl ?? icon.fallbackFaviconUrl;
  return (
    <span className="glass-pill flex size-10 shrink-0 items-center justify-center rounded-2xl text-sm font-semibold text-slate-900">
      {!src || failed ? (
        tool.name.slice(0, 1)
      ) : (
        <Image
          src={src}
          alt=""
          width={22}
          height={22}
          unoptimized
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      )}
    </span>
  );
}

function Tools({ data }: { data: z.infer<typeof Block10ToolsStackSchema> }) {
  const [query, setQuery] = useState('');
  const [pricing, setPricing] = useState('all');
  const [category, setCategory] = useState('all');

  const tools = data.matches.filter(
    (tool) =>
      `${tool.name} ${tool.short_pitch}`.toLowerCase().includes(query.toLowerCase()) &&
      (pricing === 'all' || tool.pricing_model === pricing) &&
      (category === 'all' || tool.category === category),
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs text-slate-500 tabular-nums">
          {data.matches.length} matched · {data.catalog_count.toLocaleString()} catalog records ·{' '}
          {data.matching_method.replaceAll('_', ' ')}
        </span>
        <Badge className="rounded-full bg-emerald-100 font-mono text-[10px] text-emerald-800">
          Free-first stack
        </Badge>
      </div>

      <div className="glass-card-subtle flex flex-wrap items-center gap-3 rounded-2xl p-3">
        <div className="relative min-w-[200px] flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <Input
            aria-label="Search matched tools"
            placeholder="Find a tool or job…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="glass-pill h-9 rounded-full pl-9 text-xs"
          />
        </div>

        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger aria-label="Filter tools by category" className="glass-pill h-9 min-w-[140px] rounded-full text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {data.category_counts.map((item) => (
              <SelectItem key={item.category} value={item.category}>
                {label(item.category)} ({item.count})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={pricing} onValueChange={setPricing}>
          <SelectTrigger aria-label="Filter tools by pricing" className="glass-pill h-9 min-w-[120px] rounded-full text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All pricing</SelectItem>
            {['free', 'freemium', 'paid', 'open_source'].map((item) => (
              <SelectItem key={item} value={item}>
                {label(item)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {tools.map((tool) => (
          <article
            key={tool.slug}
            className="glass-card-subtle flex flex-col justify-between gap-3 rounded-2xl p-4 transition-colors duration-150 hover:bg-white/90"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <ToolIcon tool={tool} />
                <div className="min-w-0">
                  <Button
                    asChild
                    variant="link"
                    className="font-display h-auto p-0 text-sm font-bold text-slate-900"
                  >
                    <a href={tool.website_url} target="_blank" rel="noopener noreferrer">
                      {tool.name}
                      <ExternalLink className="ml-1 size-3" aria-hidden="true" />
                    </a>
                  </Button>
                  <p className="mt-0.5 font-mono text-[10px] text-slate-500">
                    {label(tool.category)}
                  </p>
                </div>
              </div>
              <Badge className="rounded-full bg-slate-900 px-2.5 py-0.5 font-mono text-[10px] text-white">
                {label(tool.pricing_model)}
              </Badge>
            </div>
            <p className="text-xs leading-relaxed text-slate-700">{tool.why_for_this_saas}</p>
            <p className="font-mono text-[10px] text-slate-500">
              {tool.verified_at
                ? 'Check current pricing with the vendor.'
                : 'Reference catalog entry. Pricing not verified.'}
            </p>
          </article>
        ))}
      </div>

      {tools.length === 0 ? (
        <p className="py-6 text-sm text-slate-600">
          {data.catalog_count
            ? 'No matched tools for these filters.'
            : 'The catalog has no records. Import curated tools to generate matches.'}
        </p>
      ) : null}
    </div>
  );
}

function AiPlaybookBlock({ data }: { data: z.infer<typeof Block11AiPlaybookSchema> }) {
  return (
    <div className="space-y-5">
      <div className="space-y-2.5">
        <h3 className="font-display flex items-center gap-2 text-sm font-bold text-slate-900">
          <Bot className="size-4 text-blue-600" aria-hidden="true" />
          Coding Workflow
        </h3>
        <RecommendationAccordion items={data.coding_workflow} prefix="ai-code" />
      </div>

      <div className="space-y-2.5">
        <h3 className="font-display flex items-center gap-2 text-sm font-bold text-slate-900">
          <ShieldAlert className="size-4 text-emerald-600" aria-hidden="true" />
          Security &amp; Quality Checks
        </h3>
        <RecommendationAccordion items={data.security_and_quality_checks} prefix="ai-sec" />
      </div>

      <div className="space-y-2.5">
        <h3 className="font-display text-sm font-bold text-slate-900">Marketing Without Slop</h3>
        <div className="grid gap-3 md:grid-cols-3">
          {data.marketing_without_slop.map((item) => (
            <div key={item.task} className="glass-card-subtle space-y-2 rounded-2xl p-4">
              <p className="font-display text-xs font-bold text-slate-900">{item.task}</p>
              <p className="rounded-xl bg-rose-50/75 p-2 text-[11px] text-rose-800">
                Avoid: {item.wrong_way}
              </p>
              <p className="rounded-xl bg-emerald-50/75 p-2 text-[11px] text-emerald-900">
                Review: {item.human_review}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CompetitorMatrixBlock({ data }: { data: z.infer<typeof Block12CompetitorMatrixSchema> }) {
  return (
    <div className="space-y-5">
      <div className="glass-card-subtle rounded-2xl p-4">
        <div className="flex items-center gap-2">
          <GitCompareArrows className="size-4 text-blue-600" aria-hidden="true" />
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Category Landscape
          </span>
        </div>
        <p className="mt-1.5 font-serif text-sm leading-relaxed text-slate-800">
          {data.category_summary}
        </p>
      </div>

      {data.competitors.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {data.competitors.map((comp) => (
            <article key={comp.domain} className="glass-card-subtle space-y-3 rounded-2xl p-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-sm font-bold text-slate-900">{comp.name}</h3>
                  <p className="font-mono text-[11px] text-slate-500">{comp.domain}</p>
                </div>
                <Badge className="rounded-full bg-indigo-100 font-mono text-[10px] text-indigo-800">
                  {label(comp.competitor_type)}
                </Badge>
              </div>
              <p className="text-xs text-slate-600">{comp.pricing_summary}</p>
              <div className="space-y-1.5">
                {comp.side_by_side_rows.map((row) => (
                  <div
                    key={row.capability}
                    className="flex items-center justify-between gap-2 rounded-xl bg-white/80 px-3 py-1.5 text-xs"
                  >
                    <span className="text-slate-700">{row.capability}</span>
                    <Badge
                      className={
                        row.winner === 'you'
                          ? 'rounded-full bg-emerald-100 font-mono text-[10px] text-emerald-800'
                          : 'rounded-full bg-slate-100 font-mono text-[10px] text-slate-700'
                      }
                    >
                      {label(row.winner)}
                    </Badge>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="glass-card-subtle flex items-center gap-3 rounded-2xl border-dashed p-5 text-xs text-slate-600">
          <Layers className="size-4 shrink-0 text-slate-400" aria-hidden="true" />
          <span>No live competitor profiles matched in this snapshot.</span>
        </div>
      )}

      {data.new_differentiated_features_to_add.length > 0 ? (
        <div className="space-y-2.5">
          <h3 className="font-display text-sm font-bold text-slate-900">Blue-Ocean Features</h3>
          <div className="grid gap-3 md:grid-cols-2">
            {data.new_differentiated_features_to_add.map((feat) => (
              <div key={feat.feature_title} className="glass-card-subtle space-y-1.5 rounded-2xl p-4">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-display text-xs font-bold text-slate-900">
                    {feat.feature_title}
                  </h4>
                  <Badge className="rounded-full bg-blue-100 font-mono text-[10px] text-blue-800">
                    ~{feat.estimated_build_days}d build
                  </Badge>
                </div>
                <p className="text-xs text-slate-600">{feat.why_different_from_all_competitors}</p>
                <p className="text-[11px] font-medium text-emerald-800">
                  Impact: {feat.expected_growth_impact}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function BlockContent({ blockKey, payload }: { blockKey: BlockKey; payload: unknown }) {
  switch (blockKey) {
    case 'block_01_xray':
      return <XRay data={Block01XRaySchema.parse(payload)} />;
    case 'block_02_audit_100':
      return <Audit data={Block02Audit100Schema.parse(payload)} />;
    case 'block_03_feature_triage':
      return <Triage data={Block03FeatureTriageSchema.parse(payload)} />;
    case 'block_04_gaps_diff':
      return <CopyDiffBlock data={Block04GapsDiffSchema.parse(payload)} />;
    case 'block_05_strategy':
      return <StrategyBlock data={Block05StrategySchema.parse(payload)} />;
    case 'block_06_growth_retention':
      return <GrowthRetentionBlock data={Block06GrowthRetentionSchema.parse(payload)} />;
    case 'block_07_ads_cold_dm':
      return <AdsPlaybook data={Block07AdsColdDmSchema.parse(payload)} />;
    case 'block_08_sample_posts':
      return <Posts data={Block08SamplePostsSchema.parse(payload)} />;
    case 'block_09_radar_communities':
      return <Communities data={Block09RadarCommunitiesSchema.parse(payload)} />;
    case 'block_10_tools_stack':
      return <Tools data={Block10ToolsStackSchema.parse(payload)} />;
    case 'block_11_ai_playbook':
      return <AiPlaybookBlock data={Block11AiPlaybookSchema.parse(payload)} />;
    case 'block_12_competitor_matrix':
      return <CompetitorMatrixBlock data={Block12CompetitorMatrixSchema.parse(payload)} />;
    default:
      return <StructuredContent value={payload} />;
  }
}
