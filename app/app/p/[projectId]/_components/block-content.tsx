'use client';

import { useState } from 'react';
import { z } from 'zod';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  AtSign,
  Briefcase,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Compass,
  Crosshair,
  Database,
  ExternalLink,
  FileText,
  Flag,
  Gift,
  Globe,
  KeyRound,
  Layers,
  Layout,
  Lightbulb,
  Lock,
  MapPin,
  MessageCircle,
  MessageSquare,
  MessagesSquare,
  MinusCircle,
  OctagonAlert,
  RefreshCcw,
  Repeat,
  Rocket,
  RotateCcw,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Tag,
  Target,
  Terminal,
  TrendingUp,
  UserRound,
  Users,
  Wallet,
  XCircle,
  type LucideIcon,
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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SourceChip } from '@/components/shared/source-chip';
import { ToolBrandIcon } from '@/components/shared/tool-icon';
import { resolveToolIcon } from '@/lib/config/icon-resolver';
import { CopyButton } from './copy-button';

const label = (name: string) => name.replaceAll('_', ' ').replace(/^\w/, (letter) => letter.toUpperCase());

const SELECT_CLS =
  'cursor-pointer rounded-full border border-border bg-card px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/20';

type Recommendation = {
  title: string;
  reason: string;
  action: string;
  source_refs: string[];
};

function SubSectionHeader({
  icon: Icon,
  title,
  meta,
}: {
  icon: LucideIcon;
  title: string;
  meta?: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-muted text-foreground" aria-hidden="true">
          <Icon className="size-3.5" />
        </span>
        <span>{title}</span>
      </h3>
      {meta && <span className="font-mono text-[11px] tabular-nums text-muted-foreground">{meta}</span>}
    </div>
  );
}

function RecommendationList({
  items,
  tone = 'default',
}: {
  items: Recommendation[];
  tone?: 'default' | 'warning';
}) {
  return (
    <div className="grid gap-3">
      {items.map((item) => (
        <article
          key={item.title}
          className={`space-y-3 rounded-2xl border p-4 ${
            tone === 'warning' ? 'border-[#92400e]/20 bg-[#fffbeb]/70' : 'border-border bg-card'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <h4 className="text-sm font-semibold leading-snug text-foreground">{item.title}</h4>
            <Lightbulb
              className={`mt-0.5 size-4 shrink-0 ${tone === 'warning' ? 'text-[#92400e]' : 'text-muted-foreground'}`}
              aria-hidden="true"
            />
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">{item.reason}</p>
          <div className="rounded-xl border border-border bg-muted/40 px-3 py-2.5">
            <p className="mb-1 flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              <ArrowRight className="size-3" aria-hidden="true" />
              Next step
            </p>
            <p className="text-xs leading-relaxed text-foreground">{item.action}</p>
          </div>
          {item.source_refs.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {item.source_refs.map((ref) => (
                <SourceChip key={ref} source={ref} />
              ))}
            </div>
          )}
        </article>
      ))}
    </div>
  );
}

// Fallback renders schema-validated fields cleanly when no custom block layout exists.
export function StructuredContent({ value, depth = 0 }: { value: unknown; depth?: number }) {
  if (value === null || value === undefined) return null;
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return (
      <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
        {String(value)}
      </p>
    );
  }
  if (Array.isArray(value)) {
    return (
      <div className="space-y-3">
        {value.map((item, index) => (
          <div key={index} className={typeof item === 'object' ? 'rounded-2xl border border-border p-4' : ''}>
            <StructuredContent value={item} depth={depth + 1} />
          </div>
        ))}
      </div>
    );
  }
  if (typeof value !== 'object') return null;
  return (
    <div className="space-y-3">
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
        if (key === 'source_ref' && typeof item === 'string') return <SourceChip key={key} source={item} />;
        return (
          <div key={key}>
            <p
              className={
                depth === 0
                  ? 'mb-1.5 text-sm font-semibold text-foreground'
                  : 'mb-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground'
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

const STACK_ICONS: Record<'framework' | 'database' | 'auth' | 'other', LucideIcon> = {
  framework: Code2,
  database: Database,
  auth: KeyRound,
  other: Layers,
};

const PRICE_LABELS: Record<string, string> = {
  free: 'Free',
  under_20: 'Under $20/mo',
  '20_60': '$20–60/mo',
  '60_200': '$60–200/mo',
  enterprise: 'Enterprise',
  unknown: 'Pricing unconfirmed',
};

function XRay({ data }: { data: z.infer<typeof Block01XRaySchema> }) {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-muted/30 p-4 sm:p-5">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Product summary
          </span>
          <Badge variant="secondary" className="gap-1.5 rounded-full font-mono text-[11px]">
            <Tag className="size-3" aria-hidden="true" />
            {PRICE_LABELS[data.price_point] ?? label(data.price_point)}
          </Badge>
        </div>
        <p className="max-w-3xl text-sm leading-relaxed text-foreground sm:text-base">{data.product_summary}</p>
      </div>

      {data.detected_stack.length > 0 && (
        <div className="space-y-3">
          <SubSectionHeader icon={Layers} title="Detected stack" meta={`${data.detected_stack.length} signals`} />
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {data.detected_stack.map((stack) => {
              const Icon = STACK_ICONS[stack.category] ?? Layers;
              return (
                <div
                  key={`${stack.name}-${stack.source_ref}`}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card px-3.5 py-2.5"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-muted text-foreground" aria-hidden="true">
                      <Icon className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-foreground">{stack.name}</p>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                        {stack.category}
                      </p>
                    </div>
                  </div>
                  <SourceChip source={stack.source_ref} />
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="space-y-3">
        <SubSectionHeader icon={UserRound} title="Micro-ICPs" meta={`${data.micro_icps.length} buyer profiles`} />
        <div className="grid gap-3 md:grid-cols-3">
          {data.micro_icps.map((icp, index) => (
            <article key={icp.job_title} className="flex flex-col justify-between space-y-3 rounded-2xl border border-border bg-card p-4">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <Briefcase className="size-3" aria-hidden="true" />
                    Buyer {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
                <h4 className="text-sm font-semibold leading-snug text-foreground">{icp.job_title}</h4>
                <p className="text-xs leading-relaxed text-muted-foreground">{icp.daily_pain_trigger}</p>
              </div>
              <div className="space-y-2 border-t border-border pt-3 text-xs">
                <p className="flex items-center gap-1.5 font-mono text-[11px] font-medium text-foreground">
                  <Wallet className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <span>{icp.budget_band_usd_month}</span>
                </p>
                <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
                  <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                  <span>{icp.where_they_hang_out.join(' · ')}</span>
                </p>
                <p className="flex items-center gap-1.5 rounded-xl bg-muted/50 px-2.5 py-1.5 font-mono text-[11px] text-foreground">
                  <Search className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <span className="truncate">{icp.search_phrase}</span>
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>

      <details className="rounded-2xl border border-border bg-muted/20 px-4">
        <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-2 text-sm font-semibold text-foreground">
          <span>{data.features.length} detected features and gaps</span>
          <span className="font-mono text-[11px] font-normal text-muted-foreground">Expand evidence</span>
        </summary>
        <div className="grid gap-3 pb-4 pt-2 md:grid-cols-2">
          {data.features.map((feature) => {
            const tone =
              feature.category === 'differentiator'
                ? 'bg-[#ecfdf3] text-[#166534]'
                : feature.category === 'missing_gap'
                  ? 'bg-[#fffbeb] text-[#92400e]'
                  : 'bg-muted text-foreground';
            return (
              <article key={feature.feature_name} className="space-y-2.5 rounded-2xl border border-border bg-card p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="secondary" className={`rounded-full border-0 text-[11px] ${tone}`}>
                    {label(feature.category)}
                  </Badge>
                  <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                    {feature.confidence}% confidence
                  </span>
                </div>
                <h4 className="text-sm font-semibold text-foreground">{feature.feature_name}</h4>
                <p className="text-xs leading-relaxed text-muted-foreground">{feature.buyer_outcome}</p>
                <div className="pt-1">
                  <SourceChip source={feature.source_ref} />
                </div>
              </article>
            );
          })}
        </div>
      </details>

      {data.radar_keywords.length > 0 && (
        <div className="space-y-2">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Buyer search phrases
          </p>
          <div className="flex flex-wrap gap-1.5">
            {data.radar_keywords.map((keyword) => (
              <span
                key={keyword}
                className="rounded-full border border-border bg-muted/40 px-2.5 py-1 font-mono text-[11px] text-muted-foreground"
              >
                {keyword}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const PILLAR_META: Record<keyof typeof PILLAR_WEIGHTS, { label: string; icon: LucideIcon }> = {
  domain_name: { label: 'Domain name', icon: Globe },
  ui_ux_design: { label: 'UI/UX design', icon: Layout },
  feature_strength: { label: 'Feature strength', icon: Layers },
  security_posture: { label: 'Security posture', icon: ShieldCheck },
  terms_and_conditions: { label: 'Terms & conditions', icon: FileText },
  privacy_policy: { label: 'Privacy policy', icon: Lock },
  positioning_clarity: { label: 'Positioning clarity', icon: Crosshair },
  distribution_readiness: { label: 'Distribution readiness', icon: Rocket },
};

function ScoreRing({ score }: { score: number }) {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const offset = circumference * (1 - clamped / 100);
  const stroke = clamped >= 75 ? '#166534' : clamped >= 50 ? '#141414' : '#b42318';

  return (
    <div className="relative grid size-28 shrink-0 place-items-center">
      <svg viewBox="0 0 104 104" className="size-full -rotate-90" aria-hidden="true">
        <circle cx="52" cy="52" r={radius} fill="none" stroke="rgba(20, 20, 20, 0.08)" strokeWidth="8" />
        <circle
          cx="52"
          cy="52"
          r={radius}
          fill="none"
          stroke={stroke}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-2xl font-bold tracking-tight tabular-nums text-foreground">{score}</span>
        <span className="font-mono text-[10px] text-muted-foreground">/100</span>
      </div>
    </div>
  );
}

function Audit({ data }: { data: z.infer<typeof Block02Audit100Schema> }) {
  const verdictTone =
    data.verdict_label === 'Strong foundations' || data.verdict_label === 'Launch ready'
      ? 'bg-[#ecfdf3] text-[#166534]'
      : data.verdict_label === 'Fix before promoting'
        ? 'bg-[#fef3f2] text-[#b42318]'
        : 'bg-[#fffbeb] text-[#92400e]';

  const pillars = Object.entries(data.pillar_scores) as [
    keyof typeof PILLAR_WEIGHTS,
    z.infer<typeof Block02Audit100Schema>['pillar_scores']['domain_name'],
  ][];
  const unknownCount = pillars.filter(([, p]) => p.confidence === 'unknown').length;
  const lowCount = pillars.filter(([key, p]) => p.confidence !== 'unknown' && p.score / PILLAR_WEIGHTS[key] < 0.5).length;

  return (
    <div className="space-y-6">
      <div className="grid gap-5 lg:grid-cols-[240px_minmax(0,1fr)]">
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-muted/30 p-5 text-center">
          <ScoreRing score={data.overall_score} />
          <Badge className={`mt-3 rounded-full border-0 px-3 py-1 text-xs font-semibold ${verdictTone}`}>
            {data.verdict_label}
          </Badge>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            Evidence-based diagnostic across 8 conversion pillars.
          </p>
          <div className="mt-4 flex w-full justify-center gap-3 border-t border-border pt-3 font-mono text-[11px] tabular-nums text-muted-foreground">
            <span>{lowCount} below 50%</span>
            <span>·</span>
            <span>{unknownCount} unknown</span>
          </div>
        </div>

        <div className="space-y-2">
          {pillars.map(([key, pillar]) => {
            const max = PILLAR_WEIGHTS[key];
            const ratio = max > 0 ? pillar.score / max : 0;
            const meta = PILLAR_META[key];
            const Icon = meta.icon;
            const barColor =
              pillar.confidence === 'unknown'
                ? 'bg-muted-foreground/40'
                : ratio >= 0.75
                  ? 'bg-[#166534]'
                  : ratio < 0.5
                    ? 'bg-[#b42318]'
                    : 'bg-foreground';

            return (
              <details key={key} className="group rounded-2xl border border-border bg-card px-3.5 transition-colors hover:bg-muted/20">
                <summary className="grid min-h-11 cursor-pointer grid-cols-[minmax(0,1fr)_88px_52px] items-center gap-3 text-xs">
                  <span className="flex min-w-0 items-center gap-2 font-medium text-foreground">
                    <Icon className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <span className="truncate">{meta.label}</span>
                    {pillar.confidence === 'unknown' && (
                      <Badge variant="secondary" className="rounded-full bg-[#fffbeb] px-2 py-0 text-[10px] text-[#92400e]">
                        Unknown
                      </Badge>
                    )}
                  </span>
                  <span
                    role="meter"
                    aria-label={meta.label}
                    aria-valuenow={pillar.score}
                    aria-valuemin={0}
                    aria-valuemax={max}
                    className="h-2 overflow-hidden rounded-full bg-muted"
                  >
                    <span className={`block h-full rounded-full ${barColor}`} style={{ width: `${ratio * 100}%` }} />
                  </span>
                  <span className="text-right font-mono font-semibold tabular-nums text-foreground">
                    {pillar.score}/{max}
                  </span>
                </summary>
                <div className="space-y-2.5 border-t border-border pb-3.5 pt-3">
                  <p className="text-xs leading-relaxed text-muted-foreground">{pillar.evidence}</p>
                  <p className="rounded-xl bg-muted/40 px-3 py-2 text-xs text-foreground">
                    <span className="font-semibold">Fix:</span> {pillar.fix}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {pillar.source_refs.map((ref) => (
                      <SourceChip key={ref} source={ref} />
                    ))}
                  </div>
                </div>
              </details>
            );
          })}
        </div>
      </div>

      <div className="space-y-3">
        <SubSectionHeader
          icon={AlertTriangle}
          title="What could stop conversion"
          meta={`${data.root_causes.length} root causes`}
        />
        <RecommendationList items={data.root_causes} tone="warning" />
      </div>
    </div>
  );
}

function Triage({ data }: { data: z.infer<typeof Block03FeatureTriageSchema> }) {
  const groups = [
    {
      title: 'Required to win',
      items: data.required_to_win,
      icon: CheckCircle2,
      badgeCls: 'bg-[#ecfdf3] text-[#166534]',
    },
    {
      title: 'Keep & polish',
      items: data.keep_and_polish,
      icon: Sparkles,
      badgeCls: 'bg-muted text-foreground',
    },
    {
      title: 'Defer for now',
      items: data.waste_to_implement_now,
      icon: MinusCircle,
      badgeCls: 'bg-[#fef3f2] text-[#b42318]',
    },
  ];

  return (
    <div className="space-y-6">
      {groups.map((group) => (
        <section key={group.title} className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${group.badgeCls}`}>
              <group.icon className="size-3.5" aria-hidden="true" />
              {group.title}
            </span>
            <span className="font-mono text-[11px] tabular-nums text-muted-foreground">{group.items.length}</span>
          </div>
          <div className="grid gap-3">
            {group.items.map((item) => (
              <article key={item.title} className="space-y-2.5 rounded-2xl border border-border bg-card p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-semibold text-foreground">{item.title}</h4>
                  {'estimated_hours_saved' in item && (
                    <Badge variant="secondary" className="gap-1 rounded-full bg-[#ecfdf3] font-mono text-[11px] text-[#166534]">
                      <Clock className="size-3" aria-hidden="true" />~{String(item.estimated_hours_saved)}h saved
                    </Badge>
                  )}
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">{item.reason}</p>
                <details className="rounded-xl bg-muted/30 px-3">
                  <summary className="flex min-h-10 cursor-pointer items-center text-xs font-medium text-foreground">
                    Action &amp; evidence
                  </summary>
                  <div className="space-y-2.5 pb-3 pt-1">
                    <p className="text-xs leading-relaxed text-foreground">{item.action}</p>
                    <div className="flex flex-wrap gap-2">
                      {item.source_refs.map((ref) => (
                        <SourceChip key={ref} source={ref} />
                      ))}
                    </div>
                  </div>
                </details>
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function CopyDiffBlock({ data }: { data: z.infer<typeof Block04GapsDiffSchema> }) {
  const text = [data.rewritten_hero, data.rewritten_subheadline, ...data.rewritten_bullets].join('\n\n');
  const gain = data.clarity_after - data.clarity_before;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-muted/30 px-4 py-3">
        <div className="flex items-center gap-2 text-xs font-medium text-foreground">
          <TrendingUp className="size-4 text-[#166534]" aria-hidden="true" />
          <span>Hero clarity estimate</span>
        </div>
        <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
          <span className="rounded-full bg-[#fef3f2] px-2.5 py-0.5 font-semibold text-[#b42318]">
            {data.clarity_before}/100
          </span>
          <ArrowRight className="size-3.5 text-muted-foreground" aria-hidden="true" />
          <span className="rounded-full bg-[#ecfdf3] px-2.5 py-0.5 font-semibold text-[#166534]">
            {data.clarity_after}/100
          </span>
          {gain > 0 && (
            <span className="rounded-full bg-foreground px-2.5 py-0.5 text-[11px] font-semibold text-background">
              +{gain} pts
            </span>
          )}
        </div>
      </div>

      <div className="grid overflow-hidden rounded-2xl border border-border md:grid-cols-2">
        <div className="space-y-4 bg-[#fef3f2]/55 p-5">
          <div className="flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-wider text-[#b42318]">
            <span className="inline-flex items-center gap-1.5">
              <XCircle className="size-3.5" aria-hidden="true" />
              Before
            </span>
            <span className="tabular-nums">Clarity {data.clarity_before}/100</span>
          </div>
          <p className="text-lg font-medium leading-relaxed text-foreground/80">
            {data.original_hero || 'No original hero found'}
          </p>
          {data.jargon_flags.length > 0 && (
            <div className="space-y-2 border-t border-[#b42318]/15 pt-3">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#b42318]">
                Flagged jargon
              </p>
              <div className="flex flex-wrap gap-2">
                {data.jargon_flags.map((flag) => (
                  <span
                    key={flag.term}
                    title={flag.why_it_fails}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#b42318]/20 bg-card px-2.5 py-1 text-xs text-[#b42318]"
                  >
                    <AlertTriangle className="size-3 shrink-0" aria-hidden="true" />
                    <span className="font-medium line-through">{flag.term}</span>
                    <ArrowRight className="size-3 text-muted-foreground" aria-hidden="true" />
                    <span className="font-medium text-[#166534]">{flag.replacement}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4 border-t border-border bg-[#ecfdf3]/45 p-5 md:border-l md:border-t-0">
          <div className="flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-wider text-[#166534]">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="size-3.5" aria-hidden="true" />
              After
            </span>
            <span className="tabular-nums">Clarity {data.clarity_after}/100</span>
          </div>
          <h3 className="text-xl font-semibold leading-snug tracking-tight text-foreground">{data.rewritten_hero}</h3>
          <p className="text-sm leading-relaxed text-muted-foreground">{data.rewritten_subheadline}</p>
          <ul className="space-y-2 text-xs text-foreground">
            {data.rewritten_bullets.map((bullet) => (
              <li key={bullet} className="flex items-start gap-2">
                <Check className="mt-0.5 size-3.5 shrink-0 text-[#166534]" aria-hidden="true" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
          <CopyButton text={text} label="Copy rewrite" />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">Clarity scores are editorial estimates, not measured conversion results.</p>
        <div className="flex flex-wrap gap-2">
          {data.source_refs.map((ref) => (
            <SourceChip key={ref} source={ref} />
          ))}
        </div>
      </div>

      <details className="rounded-2xl border border-border bg-muted/20 px-4">
        <summary className="flex min-h-11 cursor-pointer items-center justify-between text-sm font-semibold text-foreground">
          <span>Conversion gaps to close ({data.platform_gaps_vs_market.length})</span>
          <span className="font-mono text-[11px] font-normal text-muted-foreground">Expand</span>
        </summary>
        <div className="pb-4 pt-2">
          <RecommendationList items={data.platform_gaps_vs_market} />
        </div>
      </details>
    </div>
  );
}

function StrategyBlock({ data }: { data: z.infer<typeof Block05StrategySchema> }) {
  const offerCards = [
    { label: 'Pricing ladder', value: data.pricing_and_offer.pricing_ladder, icon: Layers },
    { label: 'Risk reversal', value: data.pricing_and_offer.risk_reversal, icon: ShieldCheck },
    { label: 'Lead magnet', value: data.pricing_and_offer.lead_magnet, icon: Gift },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-muted/35 p-4 sm:p-5">
        <p className="mb-1.5 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          <Crosshair className="size-3.5" aria-hidden="true" />
          Positioning statement
        </p>
        <p className="text-base font-medium leading-relaxed text-foreground">{data.positioning_statement}</p>
      </div>

      <div className="space-y-3">
        <SubSectionHeader icon={Tag} title="Pricing & offer architecture" />
        <div className="grid gap-3 md:grid-cols-3">
          {offerCards.map(({ label: title, value, icon: Icon }) => (
            <article key={title} className="space-y-2 rounded-2xl border border-border bg-card p-4">
              <div className="flex items-center gap-2">
                <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-muted text-foreground" aria-hidden="true">
                  <Icon className="size-4" />
                </span>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</h4>
              </div>
              <p className="text-xs leading-relaxed text-foreground">{value}</p>
            </article>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3">
          <SubSectionHeader icon={Compass} title="Marketing strategy" meta={`${data.marketing_strategy.length}`} />
          <RecommendationList items={data.marketing_strategy} />
        </div>
        <div className="space-y-3">
          <SubSectionHeader icon={Rocket} title="Product upgrades" meta={`${data.product_upgrades.length}`} />
          <RecommendationList items={data.product_upgrades} />
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-border bg-muted/25 p-4">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-card text-foreground ring-1 ring-inset ring-border" aria-hidden="true">
          <RefreshCcw className="size-4" />
        </span>
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Market feedback loop
          </p>
          <p className="mt-1 text-xs leading-relaxed text-foreground">{data.market_feedback_loop}</p>
        </div>
      </div>
    </div>
  );
}

function GrowthRetentionBlock({ data }: { data: z.infer<typeof Block06GrowthRetentionSchema> }) {
  const retentionStages = [
    { day: 'Day 1', goal: data.retention.day_1 },
    { day: 'Day 7', goal: data.retention.day_7 },
    { day: 'Day 30', goal: data.retention.day_30 },
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <SubSectionHeader icon={Flag} title="Acquisition milestones" meta={`${data.acquisition.length} stages`} />
        <div className="grid gap-3 md:grid-cols-2">
          {data.acquisition.map((step) => (
            <article key={`${step.milestone}-${step.channel}`} className="flex flex-col justify-between space-y-3 rounded-2xl border border-border bg-card p-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge className="rounded-full bg-foreground px-2.5 py-0.5 font-mono text-[11px] text-background">
                    {step.milestone} users
                  </Badge>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                    <Target className="size-3.5" aria-hidden="true" />
                    {step.channel}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-foreground">{step.exact_action}</p>
              </div>
              <div className="flex items-start gap-2 rounded-xl bg-[#ecfdf3] px-3 py-2 text-xs text-[#166534]">
                <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                <span>
                  <span className="font-semibold">Measure:</span> {step.success_measure}
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <SubSectionHeader icon={TrendingUp} title="Sales multipliers" meta={`${data.sales_multipliers.length}`} />
        <RecommendationList items={data.sales_multipliers} />
      </div>

      <div className="space-y-3">
        <SubSectionHeader icon={Calendar} title="Retention cadence" />
        <div className="grid gap-3 md:grid-cols-3">
          {retentionStages.map((stage) => (
            <article key={stage.day} className="space-y-1.5 rounded-2xl border border-border bg-muted/25 p-4">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {stage.day}
              </p>
              <p className="text-xs leading-relaxed text-foreground">{stage.goal}</p>
            </article>
          ))}
        </div>
        <div className="rounded-2xl border border-[#92400e]/20 bg-[#fffbeb]/70 p-4">
          <p className="mb-2 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#92400e]">
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Churn recovery triggers
          </p>
          <ul className="space-y-1.5 text-xs text-foreground">
            {data.retention.churn_recovery_triggers.map((trigger) => (
              <li key={trigger} className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 size-3.5 shrink-0 text-[#92400e]" aria-hidden="true" />
                <span>{trigger}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

const AD_ICONS: Record<string, LucideIcon> = {
  'Google Search': Search,
  'Reddit Ads': MessageSquare,
  'X Ads': AtSign,
  'Meta Retargeting': Repeat,
};

function AdsPlaybook({ data }: { data: z.infer<typeof Block07AdsColdDmSchema> }) {
  return (
    <div className="space-y-6">
      <details className="rounded-2xl border border-border bg-muted/20 px-4">
        <summary className="flex min-h-11 cursor-pointer items-center justify-between text-sm font-semibold text-foreground">
          <span>Start with organic channels ({data.free_organic_plays.length})</span>
          <span className="font-mono text-[11px] font-normal text-muted-foreground">Expand</span>
        </summary>
        <div className="pb-4 pt-2">
          <RecommendationList items={data.free_organic_plays} />
        </div>
      </details>

      <div className="space-y-3">
        <SubSectionHeader icon={OctagonAlert} title="Spend only after the prerequisite" meta={`${data.paid_ads.length} networks`} />
        <div className="grid gap-3 md:grid-cols-2">
          {data.paid_ads.map((ad) => {
            const Icon = AD_ICONS[ad.network] ?? Target;
            return (
              <article key={ad.network} className="space-y-3 rounded-2xl border border-border bg-card p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <span className="grid size-7 place-items-center rounded-lg bg-muted text-foreground" aria-hidden="true">
                      <Icon className="size-3.5" />
                    </span>
                    {ad.network}
                  </h4>
                  <Badge variant="secondary" className="rounded-full font-mono text-[11px]">
                    ${ad.budget_cap_usd} total cap
                  </Badge>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">{ad.prerequisite}</p>
                <p className="rounded-xl border border-[#92400e]/20 bg-[#fffbeb]/70 px-3 py-2 text-xs leading-relaxed text-[#92400e]">
                  <span className="font-semibold">Stop-loss:</span> {ad.stop_loss_rule}
                </p>
                <details className="rounded-xl bg-muted/30 px-3">
                  <summary className="flex min-h-10 cursor-pointer items-center text-xs font-medium text-foreground">
                    Targeting &amp; draft headline
                  </summary>
                  <div className="space-y-2 pb-3 pt-1">
                    <p className="text-xs leading-relaxed text-muted-foreground">{ad.targeting}</p>
                    <p className="text-sm font-medium text-foreground">{ad.headline}</p>
                  </div>
                </details>
              </article>
            );
          })}
        </div>
      </div>

      <div className="space-y-3">
        <SubSectionHeader icon={MessageSquare} title="Cold DMs, written for a conversation" meta={`${data.scripts.length} scripts`} />
        <ul className="grid gap-2 rounded-2xl border border-border bg-muted/25 p-3.5 text-xs text-muted-foreground sm:grid-cols-3">
          {data.cold_dm_rules.map((rule) => (
            <li key={rule} className="flex items-start gap-2">
              <Check className="mt-0.5 size-3.5 shrink-0 text-foreground" aria-hidden="true" />
              <span>{rule}</span>
            </li>
          ))}
        </ul>
        <div className="grid gap-3 md:grid-cols-2">
          {data.scripts.map((script) => (
            <article key={script.platform} className="space-y-3 rounded-2xl border border-border bg-card p-4">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-foreground">{script.platform}</h4>
                <CopyButton label="Copy DM" text={script.opening_lines.join('\n')} />
              </div>
              <p className="text-xs text-muted-foreground">{script.scenario}</p>
              <p className="whitespace-pre-wrap rounded-xl bg-muted/40 p-3 font-mono text-xs leading-6 text-foreground">
                {script.opening_lines.join('\n')}
              </p>
              <details className="rounded-xl bg-muted/25 px-3">
                <summary className="flex min-h-10 cursor-pointer items-center text-xs font-medium text-foreground">
                  Day-4 follow-up
                </summary>
                <div className="space-y-2 pb-3 pt-1">
                  <p className="text-xs leading-relaxed text-foreground">{script.follow_up_day_4}</p>
                  <CopyButton label="Copy follow-up" text={script.follow_up_day_4} />
                </div>
              </details>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

const POST_TABS = [
  { id: 'X', icon: AtSign },
  { id: 'Threads', icon: MessageCircle },
  { id: 'Reddit', icon: MessagesSquare },
  { id: 'Show HN', icon: Terminal },
  { id: 'Product Hunt', icon: Rocket },
] as const;

function Posts({ data }: { data: z.infer<typeof Block08SamplePostsSchema> }) {
  const [active, setActive] = useState<(typeof POST_TABS)[number]['id']>('X');
  const content = {
    X: [data.x.hook, ...data.x.posts].join('\n\n'),
    Threads: data.threads,
    Reddit: `${data.reddit.title}\n\n${data.reddit.body}`,
    'Show HN': `${data.hacker_news.title}\n\n${data.hacker_news.first_comment}`,
    'Product Hunt': `${data.product_hunt.tagline}\n\n${data.product_hunt.description}\n\n${data.product_hunt.maker_comment}`,
  }[active];

  return (
    <div className="space-y-4">
      <div aria-label="Draft platform" className="flex flex-wrap gap-1.5 rounded-2xl bg-muted/60 p-1.5">
        {POST_TABS.map(({ id, icon: Icon }) => {
          const selected = id === active;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={selected}
              onClick={() => setActive(id)}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-medium transition-colors ${
                selected
                  ? 'bg-foreground text-background'
                  : 'text-muted-foreground hover:bg-card hover:text-foreground'
              }`}
            >
              <Icon className="size-3.5" aria-hidden="true" />
              <span>{id}</span>
            </button>
          );
        })}
      </div>
      <div className="rounded-2xl border border-border bg-muted/25 p-4 sm:p-5">
        <pre className="whitespace-pre-wrap font-mono text-xs leading-7 text-foreground [overflow-wrap:anywhere]">
          {content}
        </pre>
        <div className="mt-4 flex justify-end border-t border-border pt-3">
          <CopyButton text={content} label="Copy post" />
        </div>
      </div>
      {active === 'Reddit' && (
        <p className="flex items-start gap-2 rounded-2xl border border-[#92400e]/20 bg-[#fffbeb]/70 px-3.5 py-2.5 text-xs text-[#92400e]">
          <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          <span>{data.reddit.mod_safety_note}</span>
        </p>
      )}
      <p className="text-xs text-muted-foreground">Draft only. Verify every claim and community rule before posting.</p>
    </div>
  );
}

function Communities({ data }: { data: z.infer<typeof Block09RadarCommunitiesSchema> }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <SubSectionHeader icon={Users} title="Target communities" meta={`${data.recommended_communities.length} channels`} />
        <p className="text-xs text-muted-foreground">Verify membership, activity, and promotion rules manually.</p>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {data.recommended_communities.map((community) => (
          <article
            key={community.name}
            className="flex flex-col justify-between space-y-3 rounded-2xl border border-border bg-card p-4 last:odd:md:col-span-2"
          >
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-foreground">{community.name}</h4>
                <Badge variant="secondary" className="rounded-full font-mono text-[11px]">
                  {community.platform}
                </Badge>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">{community.why_buyers_are_there}</p>
              <p className="rounded-xl bg-muted/40 px-3 py-2 text-xs leading-relaxed text-foreground">
                {community.contribution_angle}
              </p>
            </div>
            <details className="rounded-xl border border-[#92400e]/20 bg-[#fffbeb]/60 px-3">
              <summary className="flex min-h-10 cursor-pointer items-center gap-1.5 text-xs font-medium text-[#92400e]">
                <AlertTriangle className="size-3.5 shrink-0" aria-hidden="true" />
                Rules to check
              </summary>
              <p className="pb-3 pt-1 text-xs leading-relaxed text-foreground/80">{community.rules_to_check}</p>
            </details>
          </article>
        ))}
      </div>
    </div>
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
        <p className="font-mono text-xs tabular-nums text-muted-foreground">
          {data.matches.length} matched · {data.catalog_count.toLocaleString()} catalog records ·{' '}
          {data.matching_method.replaceAll('_', ' ')}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-[220px] flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            aria-label="Search matched tools"
            placeholder="Find a tool or job…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-10 rounded-full pl-10"
          />
        </div>
        <label className="inline-flex min-h-10 items-center gap-2 text-xs text-muted-foreground">
          <span>Category</span>
          <select className={SELECT_CLS} value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="all">All categories</option>
            {data.category_counts.map((item) => (
              <option key={item.category} value={item.category}>
                {label(item.category)} ({item.count})
              </option>
            ))}
          </select>
        </label>
        <label className="inline-flex min-h-10 items-center gap-2 text-xs text-muted-foreground">
          <span>Pricing</span>
          <select className={SELECT_CLS} value={pricing} onChange={(event) => setPricing(event.target.value)}>
            <option value="all">All pricing</option>
            {['free', 'freemium', 'paid', 'open_source'].map((item) => (
              <option key={item} value={item}>
                {label(item)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {tools.map((tool) => {
          const icon = tool.icon ?? resolveToolIcon(tool.icon_slug, tool.domain, tool.icon_color_hex);
          return (
            <article
              key={tool.slug}
              className="flex flex-col justify-between space-y-3 rounded-2xl border border-border bg-card p-4 transition-colors duration-200 hover:bg-muted/25"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <ToolBrandIcon
                      name={tool.name}
                      primarySvgUrl={icon.primarySvgUrl ?? icon.fallbackFaviconUrl}
                      fallbackFaviconUrl={icon.fallbackFaviconUrl}
                      size={44}
                    />
                    <div className="min-w-0">
                      <a
                        className="inline-flex min-h-8 items-center gap-1.5 text-sm font-semibold text-foreground hover:underline"
                        href={tool.website_url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <span className="truncate">{tool.name}</span>
                        <ExternalLink className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                      </a>
                      <p className="font-mono text-[11px] text-muted-foreground">
                        {label(tool.category)}
                      </p>
                    </div>
                  </div>
                  <Badge variant="secondary" className="shrink-0 rounded-full font-mono text-[10px]">
                    {label(tool.pricing_model)}
                  </Badge>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{tool.why_for_this_saas}</p>
              </div>
              <p className="border-t border-border pt-2.5 text-[11px] text-muted-foreground">
                {tool.verified_at ? 'Check current pricing with the vendor.' : 'Reference catalog entry. Pricing not verified.'}
              </p>
            </article>
          );
        })}
      </div>

      {tools.length === 0 && (
        <p className="rounded-2xl border border-dashed border-border py-6 text-center text-sm text-muted-foreground">
          {data.catalog_count
            ? 'No matched tools for these filters.'
            : 'The catalog has no records. Import curated tools to generate matches.'}
        </p>
      )}
    </div>
  );
}

function AiPlaybookBlock({ data }: { data: z.infer<typeof Block11AiPlaybookSchema> }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3">
          <SubSectionHeader icon={Terminal} title="Coding workflow" meta={`${data.coding_workflow.length}`} />
          <RecommendationList items={data.coding_workflow} />
        </div>
        <div className="space-y-3">
          <SubSectionHeader
            icon={ShieldAlert}
            title="Security & quality checks"
            meta={`${data.security_and_quality_checks.length}`}
          />
          <RecommendationList items={data.security_and_quality_checks} tone="warning" />
        </div>
      </div>

      <div className="space-y-3">
        <SubSectionHeader
          icon={Sparkles}
          title="Marketing without slop"
          meta={`${data.marketing_without_slop.length} guardrails`}
        />
        <div className="grid gap-3">
          {data.marketing_without_slop.map((row) => (
            <article key={row.task} className="overflow-hidden rounded-2xl border border-border bg-card">
              <div className="border-b border-border bg-muted/30 px-4 py-2.5">
                <h4 className="text-sm font-semibold text-foreground">{row.task}</h4>
              </div>
              <div className="grid md:grid-cols-2">
                <div className="space-y-1.5 bg-[#fef3f2]/50 p-4">
                  <p className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#b42318]">
                    <XCircle className="size-3.5" aria-hidden="true" />
                    Avoid
                  </p>
                  <p className="text-xs leading-relaxed text-foreground/85">{row.wrong_way}</p>
                </div>
                <div className="space-y-1.5 border-t border-border bg-[#ecfdf3]/45 p-4 md:border-l md:border-t-0">
                  <p className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#166534]">
                    <CheckCircle2 className="size-3.5" aria-hidden="true" />
                    Human review
                  </p>
                  <p className="text-xs leading-relaxed text-foreground">{row.human_review}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

function CompetitorMatrixBlock({ data }: { data: z.infer<typeof Block12CompetitorMatrixSchema> }) {
  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3 rounded-2xl border border-border bg-muted/30 p-4">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-card text-foreground ring-1 ring-inset ring-border" aria-hidden="true">
          <Scale className="size-4" />
        </span>
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Category landscape
          </p>
          <p className="mt-1 text-sm leading-relaxed text-foreground">{data.category_summary}</p>
        </div>
      </div>

      {data.competitors.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-muted/20 p-5">
          <p className="text-sm font-medium text-foreground">No live competitor profiles in this preview</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Live scans research up to three direct or indirect competitors, compare pricing and capabilities side-by-side, and cite complaint evidence.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <SubSectionHeader icon={Scale} title="Competitors" meta={`${data.competitors.length} compared`} />
          {data.competitors.map((competitor) => (
            <article key={competitor.domain} className="space-y-4 rounded-2xl border border-border bg-card p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-base font-semibold text-foreground">{competitor.name}</h4>
                    <Badge variant="secondary" className="rounded-full font-mono text-[10px] uppercase">
                      {competitor.competitor_type.replaceAll('_', ' ')}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{competitor.category_fit}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary" className="rounded-full font-mono text-[11px]">
                    {competitor.pricing_summary}
                  </Badge>
                  <Button asChild size="sm" variant="outline" className="rounded-full">
                    <a href={competitor.website_url} target="_blank" rel="noopener noreferrer">
                      {competitor.domain}
                      <ExternalLink className="size-3" aria-hidden="true" />
                    </a>
                  </Button>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <div className="space-y-2 rounded-xl border border-[#166534]/15 bg-[#ecfdf3]/45 p-3.5">
                  <p className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#166534]">
                    <CheckCircle2 className="size-3.5" aria-hidden="true" />
                    Strengths
                  </p>
                  <ul className="space-y-2 text-xs">
                    {competitor.what_they_do_well.map((item) => (
                      <li key={item.strength}>
                        <p className="font-semibold text-foreground">{item.strength}</p>
                        <p className="text-muted-foreground">{item.how_it_works_very_well}</p>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-2 rounded-xl border border-[#b42318]/15 bg-[#fef3f2]/45 p-3.5">
                  <p className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#b42318]">
                    <AlertTriangle className="size-3.5" aria-hidden="true" />
                    Weaknesses
                  </p>
                  <ul className="space-y-2 text-xs">
                    {competitor.what_they_do_poorly.map((item) => (
                      <li key={item.weakness} className="space-y-1">
                        <p className="font-semibold text-foreground">{item.weakness}</p>
                        <p className="text-muted-foreground">{item.complaint_evidence}</p>
                        <SourceChip source={item.source_ref} />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {competitor.side_by_side_rows.length > 0 && (
                <div className="overflow-x-auto rounded-xl border border-border">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-border bg-muted/40 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      <tr>
                        <th className="px-3 py-2">Capability</th>
                        <th className="px-3 py-2">You</th>
                        <th className="px-3 py-2">{competitor.name}</th>
                        <th className="px-3 py-2">Edge</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {competitor.side_by_side_rows.map((row) => (
                        <tr key={row.capability}>
                          <td className="px-3 py-2.5 font-medium text-foreground">{row.capability}</td>
                          <td className="px-3 py-2.5 text-muted-foreground">{row.your_platform}</td>
                          <td className="px-3 py-2.5 text-muted-foreground">{row.competitor_platform}</td>
                          <td className="px-3 py-2.5 font-mono text-[11px] uppercase">{row.winner}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {data.new_differentiated_features_to_add.length > 0 && (
        <div className="space-y-3">
          <SubSectionHeader
            icon={Sparkles}
            title="New differentiated features to add"
            meta={`${data.new_differentiated_features_to_add.length} blueprints`}
          />
          <div className="grid gap-3">
            {data.new_differentiated_features_to_add.map((feature) => (
              <article key={feature.feature_title} className="space-y-2.5 rounded-2xl border border-border bg-card p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-semibold text-foreground">{feature.feature_title}</h4>
                  <Badge variant="secondary" className="gap-1 rounded-full font-mono text-[11px]">
                    <Clock className="size-3" aria-hidden="true" />
                    {feature.estimated_build_days}d build
                  </Badge>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">{feature.why_different_from_all_competitors}</p>
                <p className="rounded-xl bg-muted/40 px-3 py-2 text-xs leading-relaxed text-foreground">
                  {feature.exact_implementation_blueprint}
                </p>
                <p className="text-xs font-medium text-[#166534]">Impact: {feature.expected_growth_impact}</p>
              </article>
            ))}
          </div>
        </div>
      )}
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
