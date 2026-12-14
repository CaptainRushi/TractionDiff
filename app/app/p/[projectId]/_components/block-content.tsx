'use client';

import { useState } from 'react';
import Image from 'next/image';
import { z } from 'zod';
import { Block01XRaySchema, Block02Audit100Schema, Block03FeatureTriageSchema, Block04GapsDiffSchema, Block07AdsColdDmSchema, Block08SamplePostsSchema, Block09RadarCommunitiesSchema, Block10ToolsStackSchema, type BlockKey } from '@/lib/ai/schemas';
import { PILLAR_WEIGHTS } from '@/lib/blocks/catalog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SourceChip } from '@/components/shared/source-chip';
import { resolveToolIcon } from '@/lib/config/icon-resolver';
import { ExternalLink, Plus, Minus } from 'lucide-react';
import { CopyButton } from './copy-button';
import { Block12CompetitorMatrixSchema } from '@/lib/ai/schemas';
import { auditTone } from '@/lib/design/theme';

const label = (name: string) => name.replaceAll('_', ' ').replace(/^\w/, (letter) => letter.toUpperCase());

// The fallback renders schema-validated fields as short sections, never raw JSON.
export function StructuredContent({ value, depth = 0 }: { value: unknown; depth?: number }) {
  if (value === null || value === undefined) return null;
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') return <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">{String(value)}</p>;
  if (Array.isArray(value)) return <div className="space-y-4">{value.map((item, index) => <div key={index} className={typeof item === 'object' ? 'rounded-lg border border-border p-4' : ''}><StructuredContent value={item} depth={depth + 1} /></div>)}</div>;
  if (typeof value !== 'object') return null;
  return <div className="space-y-4">{Object.entries(value).map(([key, item]) => {
    if (key === 'source_refs' && Array.isArray(item)) return <div key={key} className="flex flex-wrap gap-2">{item.filter((ref): ref is string => typeof ref === 'string').map((ref) => <SourceChip key={ref} source={ref} />)}</div>;
    if (key === 'source_ref' && typeof item === 'string') return <SourceChip key={key} source={item} />;
    return <div key={key}><p className={depth === 0 ? 'mb-2 text-sm font-semibold' : 'mb-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground'}>{label(key)}</p><StructuredContent value={item} depth={depth + 1} /></div>;
  })}</div>;
}

function XRay({ data }: { data: z.infer<typeof Block01XRaySchema> }) {
  return <div className="space-y-6">
    <p className="max-w-3xl text-base leading-relaxed">{data.product_summary}</p>
    <div className="flex flex-wrap gap-2">{data.detected_stack.map((stack) => <div key={stack.name} className="rounded border border-border bg-muted/40 px-3 py-2"><p className="text-xs font-medium">{stack.name} <span className="font-mono text-[10px] text-muted-foreground">{stack.category}</span></p><SourceChip source={stack.source_ref} /></div>)}</div>
    <div className="grid gap-4 md:grid-cols-3">{data.micro_icps.map((icp, index) => <div key={icp.job_title} className="border-l-2 border-success/50 pl-4"><p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Buyer {String(index + 1).padStart(2, '0')}</p><h3 className="text-sm font-semibold">{icp.job_title}</h3><p className="mt-2 text-xs leading-relaxed text-muted-foreground">{icp.daily_pain_trigger}</p><p className="mt-3 font-mono text-xs">{icp.budget_band_usd_month}</p><p className="mt-2 text-xs text-muted-foreground">{icp.where_they_hang_out.join(' · ')}</p></div>)}</div>
    <details className="border-t border-border pt-4"><summary className="min-h-11 cursor-pointer text-sm font-medium">{data.features.length} detected features and gaps</summary><div className="mt-3 grid gap-3 md:grid-cols-2">{data.features.map((feature) => <article key={feature.feature_name} className="space-y-2 rounded-lg border border-border p-4"><Badge variant="secondary">{label(feature.category)}</Badge><h3 className="text-sm font-semibold">{feature.feature_name}</h3><p className="text-xs leading-relaxed text-muted-foreground">{feature.buyer_outcome}</p><SourceChip source={feature.source_ref} /><p className="font-mono text-[10px] text-muted-foreground">{feature.confidence}% confidence</p></article>)}</div></details>
  </div>;
}

function Audit({ data }: { data: z.infer<typeof Block02Audit100Schema> }) {
  return <div className="space-y-6">
    <div className="flex flex-wrap items-center gap-5"><div className="font-mono text-6xl font-semibold tracking-tighter tabular-nums">{data.overall_score}<span className="text-2xl text-muted-foreground">/100</span></div><div><Badge variant="secondary">{data.verdict_label}</Badge><p className="mt-2 text-xs text-muted-foreground">Evidence-based editorial assessment</p></div></div>
    <div className="space-y-3">{Object.entries(data.pillar_scores).map(([key, pillar]) => {
      const max = PILLAR_WEIGHTS[key as keyof typeof PILLAR_WEIGHTS];
      return <details key={key} className="group"><summary className="grid min-h-11 cursor-pointer grid-cols-[minmax(0,1fr)_80px_46px] items-center gap-3 text-xs"><span>{label(key)}{pillar.confidence === 'unknown' && <span className="ml-1 text-warning-text"> · Unknown</span>}</span><span role="meter" aria-label={label(key)} aria-valuenow={pillar.score} aria-valuemin={0} aria-valuemax={max} className="h-1.5 overflow-hidden rounded-full bg-muted"><span className={`block h-full rounded-full ${auditTone(pillar.score / max * 100)}`} style={{ width: `${pillar.score / max * 100}%` }} /></span><span className="text-right font-mono tabular-nums">{pillar.score}/{max}</span></summary><div className="space-y-2 border-l border-border py-3 pl-3"><p className="text-xs text-muted-foreground">{pillar.evidence}</p><p className="text-xs">{pillar.fix}</p><div className="flex flex-wrap gap-2">{pillar.source_refs.map((ref) => <SourceChip key={ref} source={ref} />)}</div></div></details>;
    })}</div>
    <div className="rounded-[20px] border border-[#F5C6BC] bg-danger-tint p-5"><p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-danger-text">Why this SaaS fails</p><p className="text-sm">{data.root_causes[0]?.reason}</p><details className="mt-3"><summary className="min-h-11 cursor-pointer text-xs font-medium">Evidence and fixes</summary><StructuredContent value={data.root_causes} /></details></div>
  </div>;
}

function Triage({ data }: { data: z.infer<typeof Block03FeatureTriageSchema> }) {
  const groups = [{ title: 'Required to win', items: data.required_to_win, icon: Plus, tone: 'text-success-text bg-success-tint' }, { title: 'Keep & polish', items: data.keep_and_polish, icon: Plus, tone: 'text-info-text bg-info-tint' }, { title: 'Waste to build now', items: data.waste_to_implement_now, icon: Minus, tone: 'text-danger-text bg-danger-tint' }];
  return <div className="grid gap-4 lg:grid-cols-2">{groups.map((group) => <section key={group.title} className="rounded-[20px] border border-border p-5"><h3 className={`mb-4 flex items-center gap-2 rounded-full px-3 py-2 font-mono text-xs uppercase tracking-wide ${group.tone}`}><group.icon className="size-3.5" />{group.title}</h3><div className="space-y-4">{group.items.map((item) => <div key={item.title}><h4 className="text-sm font-semibold">{item.title}{'estimated_hours_saved' in item && <span className="ml-2 font-mono text-[10px] text-muted-foreground">~{String(item.estimated_hours_saved)}h saved</span>}</h4><p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.reason}</p><details className="mt-1"><summary className="min-h-11 cursor-pointer text-xs">Action & evidence</summary><p className="mb-2 text-xs">{item.action}</p>{item.source_refs.map((ref) => <SourceChip key={ref} source={ref} />)}</details></div>)}</div></section>)}</div>;
}

function CopyDiffBlock({ data }: { data: z.infer<typeof Block04GapsDiffSchema> }) {
  const text = [data.rewritten_hero, data.rewritten_subheadline, ...data.rewritten_bullets].join('\n\n');
  const jsx = `<section>\n  <h1>{${JSON.stringify(data.rewritten_hero)}}</h1>\n  <p>{${JSON.stringify(data.rewritten_subheadline)}}</p>\n  <ul>\n${data.rewritten_bullets.map((bullet) => `    <li>{${JSON.stringify(bullet)}}</li>`).join('\n')}\n  </ul>\n</section>`;
  return <div className="space-y-5"><div className="grid overflow-hidden rounded-lg border border-border md:grid-cols-2"><div className="space-y-4 bg-danger-tint p-5"><div className="flex justify-between font-mono text-[10px] uppercase text-muted-foreground"><span>− Before</span><span className="tabular-nums">Clarity {data.clarity_before}/100</span></div><p className="text-lg leading-relaxed text-muted-foreground">{data.original_hero || 'No original hero found'}</p><div className="flex flex-wrap gap-2">{data.jargon_flags.map((flag) => <span key={flag.term} title={`${flag.why_it_fails} — ${flag.replacement}`} className="rounded border border-danger/25 bg-danger-tint px-2 py-1 text-xs text-danger-text">{flag.term}</span>)}</div></div><div className="space-y-4 border-t border-[#B8DDD7] bg-success-tint p-5 md:border-l md:border-t-0"><div className="flex justify-between font-mono text-[10px] uppercase text-success-text"><span>+ After</span><span className="tabular-nums">Clarity {data.clarity_after}/100</span></div><h3 className="text-xl font-semibold leading-snug tracking-tight">{data.rewritten_hero}</h3><p className="text-sm leading-relaxed text-muted-foreground">{data.rewritten_subheadline}</p><ul className="space-y-2 text-xs">{data.rewritten_bullets.map((bullet) => <li key={bullet}>+ {bullet}</li>)}</ul><CopyButton text={text} label="Copy rewrite" /></div></div><CopyButton text={jsx} label="Copy JSX Hero" keyCap="C" /><p className="text-xs text-muted-foreground">Clarity scores are editorial estimates, not measured conversion results.</p><div className="flex flex-wrap gap-2">{data.source_refs.map((ref) => <SourceChip key={ref} source={ref} />)}</div><details><summary className="min-h-11 cursor-pointer text-sm font-medium">Conversion gaps to close</summary><StructuredContent value={data.platform_gaps_vs_market} /></details></div>;
}

function Posts({ data }: { data: z.infer<typeof Block08SamplePostsSchema> }) {
  const tabs = ['X', 'Threads', 'Reddit', 'Show HN', 'Product Hunt'] as const;
  const [active, setActive] = useState<(typeof tabs)[number]>('X');
  const content = {
    X: [data.x.hook, ...data.x.posts].join('\n\n'), Threads: data.threads,
    Reddit: `${data.reddit.title}\n\n${data.reddit.body}`,
    'Show HN': `${data.hacker_news.title}\n\n${data.hacker_news.first_comment}`,
    'Product Hunt': `${data.product_hunt.tagline}\n\n${data.product_hunt.description}\n\n${data.product_hunt.maker_comment}`,
  }[active];
  return <div className="space-y-4"><div aria-label="Draft platform" className="flex gap-1 overflow-x-auto border-b border-border">{tabs.map((tab) => <Button key={tab} variant="ghost" className={`shrink-0 rounded-none border-b-2 ${tab === active ? 'border-foreground' : 'border-transparent text-muted-foreground'}`} aria-pressed={active === tab} onClick={() => setActive(tab)}>{tab}</Button>)}</div><div className="rounded-lg border border-border bg-muted/30 p-4"><pre className="whitespace-pre-wrap font-mono text-xs leading-7 [overflow-wrap:anywhere]">{content}</pre><div className="mt-4 flex justify-end"><CopyButton text={content} label="Copy post" /></div></div>{active === 'Reddit' && <p className="text-xs text-warning-text">{data.reddit.mod_safety_note}</p>}<p className="text-xs text-muted-foreground">Draft only. Verify every claim and community rule before posting.</p></div>;
}

function AdsPlaybook({ data }: { data: z.infer<typeof Block07AdsColdDmSchema> }) {
  return <div className="space-y-6"><details><summary className="min-h-11 cursor-pointer text-sm font-medium">Start with organic channels</summary><StructuredContent value={data.free_organic_plays} /></details><div><h3 className="mb-3 text-sm font-semibold">Spend only after the prerequisite</h3><div className="grid gap-3 md:grid-cols-2">{data.paid_ads.map((ad) => <article key={ad.network} className="space-y-3 rounded-lg border border-border p-4"><div className="flex flex-wrap items-center justify-between gap-2"><h4 className="text-sm font-semibold">{ad.network}</h4><Badge variant="secondary">${ad.budget_cap_usd} total test cap</Badge></div><p className="text-xs leading-relaxed text-muted-foreground">{ad.prerequisite}</p><p className="border-l-2 border-warning/50 pl-3 text-xs leading-relaxed">Stop: {ad.stop_loss_rule}</p><details><summary className="min-h-11 cursor-pointer text-xs">Targeting & draft headline</summary><p className="text-xs leading-relaxed text-muted-foreground">{ad.targeting}</p><p className="mt-2 text-sm">{ad.headline}</p></details></article>)}</div></div><div><h3 className="mb-3 text-sm font-semibold">Cold DMs, written for a conversation</h3><ul className="mb-4 space-y-2 text-xs text-muted-foreground">{data.cold_dm_rules.map((rule) => <li key={rule}>• {rule}</li>)}</ul><div className="grid gap-3 md:grid-cols-2">{data.scripts.map((script) => <article key={script.platform} className="space-y-3 rounded-lg border border-border p-4"><div className="flex items-center justify-between gap-2"><h4 className="text-sm font-semibold">{script.platform}</h4><CopyButton label="Copy DM" text={script.opening_lines.join('\n')} /></div><p className="text-xs text-muted-foreground">{script.scenario}</p><p className="whitespace-pre-wrap rounded bg-muted/40 p-3 font-mono text-xs leading-6">{script.opening_lines.join('\n')}</p><details><summary className="min-h-11 cursor-pointer text-xs">Day-4 follow-up</summary><p className="mb-2 text-xs leading-relaxed">{script.follow_up_day_4}</p><CopyButton label="Copy follow-up" text={script.follow_up_day_4} /></details></article>)}</div></div></div>;
}

function Communities({ data }: { data: z.infer<typeof Block09RadarCommunitiesSchema> }) {
  return <div className="space-y-4"><p className="text-xs text-muted-foreground">Suggested communities. Membership, activity, and current rules need manual verification.</p><div className="grid gap-3 md:grid-cols-2">{data.recommended_communities.map((community) => <article key={community.name} className="space-y-3 rounded-lg border border-border p-4"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-semibold">{community.name}</h3><Badge variant="secondary">{community.platform}</Badge></div><p className="text-xs leading-relaxed text-muted-foreground">{community.why_buyers_are_there}</p><p className="text-xs leading-relaxed">{community.contribution_angle}</p><details><summary className="min-h-11 cursor-pointer text-xs text-warning-text">Rules to check</summary><p className="text-xs leading-relaxed text-muted-foreground">{community.rules_to_check}</p></details></article>)}</div></div>;
}

function ToolIcon({ tool }: { tool: z.infer<typeof Block10ToolsStackSchema>['matches'][number] }) {
  const [failed, setFailed] = useState(false);
  const icon = tool.icon ?? resolveToolIcon(tool.icon_slug, tool.domain, tool.icon_color_hex);
  const src = icon.primarySvgUrl ?? icon.fallbackFaviconUrl;
  return <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-sm font-semibold">{!src || failed ? tool.name.slice(0, 1) : <Image src={src} alt="" width={22} height={22} unoptimized loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} />}</span>;
}

function Tools({ data }: { data: z.infer<typeof Block10ToolsStackSchema> }) {
  const [query, setQuery] = useState('');
  const [pricing, setPricing] = useState('all');
  const [category, setCategory] = useState('all');
  const tools = data.matches.filter((tool) => `${tool.name} ${tool.short_pitch}`.toLowerCase().includes(query.toLowerCase()) && (pricing === 'all' || tool.pricing_model === pricing) && (category === 'all' || tool.category === category));
  return <div className="space-y-4"><p className="font-mono text-xs text-muted-foreground tabular-nums">{data.matches.length} matched · {data.catalog_count.toLocaleString()} catalog records · {data.matching_method.replaceAll('_', ' ')}</p><Input aria-label="Search matched tools" placeholder="Find a tool or job…" value={query} onChange={(event) => setQuery(event.target.value)} /><div className="flex flex-wrap gap-2"><label className="text-xs">Category <select className="ml-2 min-h-11 max-w-48 rounded border border-input bg-background px-2" value={category} onChange={(event) => setCategory(event.target.value)}><option value="all">All categories</option>{data.category_counts.map((item) => <option key={item.category} value={item.category}>{label(item.category)} ({item.count})</option>)}</select></label><label className="text-xs">Pricing <select className="ml-2 min-h-11 rounded border border-input bg-background px-2" value={pricing} onChange={(event) => setPricing(event.target.value)}><option value="all">All pricing</option>{['free', 'freemium', 'paid', 'open_source'].map((item) => <option key={item} value={item}>{label(item)}</option>)}</select></label></div><div className="grid gap-3 sm:grid-cols-2">{tools.map((tool) => <article key={tool.slug} className="rounded-lg border border-border p-3 transition-colors duration-200 hover:bg-muted/30"><div className="flex items-start gap-3"><ToolIcon tool={tool} /><div className="min-w-0"><a className="flex min-h-11 items-center gap-1 text-sm font-semibold hover:underline" href={tool.website_url} target="_blank" rel="noopener noreferrer">{tool.name}<ExternalLink className="size-3" /></a><p className="font-mono text-[10px] text-muted-foreground">{label(tool.pricing_model)} · {label(tool.category)}</p></div></div><p className="mt-3 text-xs leading-relaxed text-muted-foreground">{tool.why_for_this_saas}</p><p className="mt-2 text-[10px] text-muted-foreground">{tool.verified_at ? 'Check current pricing with the vendor.' : 'Reference catalog entry. Pricing not verified.'}</p></article>)}</div>{tools.length === 0 && <p className="py-6 text-sm text-muted-foreground">{data.catalog_count ? 'No matched tools for these filters.' : 'The catalog has no records. Import curated tools to generate matches.'}</p>}</div>;
}

function Competitors({ data }: { data: z.infer<typeof Block12CompetitorMatrixSchema> }) {
  const [selected, setSelected] = useState(0);
  const rival = data.competitors[selected] ?? data.competitors[0];
  return (
    <div className="min-w-0 space-y-6">
      <p className="text-sm leading-relaxed text-muted-foreground">{data.category_summary}</p>
      <div aria-label="Choose competitor" className="flex flex-wrap gap-2">
        {data.competitors.map((item, index) => (
          <Button key={item.domain} variant="secondary" aria-pressed={item === rival} onClick={() => setSelected(index)} className={item === rival ? 'bg-info text-white hover:bg-info/90' : ''}>{item.name}</Button>
        ))}
      </div>
      {rival ? (
        <>
          <p className="text-xs leading-relaxed text-muted-foreground"><strong className="text-foreground">{rival.name}</strong> · {rival.pricing_summary}</p>
          <div role="region" aria-label="Competitor comparison table" tabIndex={0} className="max-w-full overflow-x-auto rounded-[20px] border border-border bg-card">
            <table className="w-full min-w-[560px] text-left text-xs">
              <thead className="bg-muted"><tr>{['Capability', 'Your product', rival.name, 'Result'].map((heading) => <th key={heading} className="px-4 py-3 font-semibold">{heading}</th>)}</tr></thead>
              <tbody className="divide-y divide-border">{rival.side_by_side_rows.map((row) => <tr key={row.capability}><th className="px-4 py-4 font-medium">{row.capability}</th><td className="px-4 py-4">{row.your_platform}</td><td className="px-4 py-4 text-muted-foreground">{row.competitor_platform}</td><td className="px-4 py-4"><span className={`inline-flex whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-semibold ${row.winner === 'you' ? 'bg-success-tint text-success-text' : row.winner === 'competitor' ? 'bg-danger-tint text-danger-text' : 'bg-muted text-muted-foreground'}`}>{row.winner === 'you' ? 'You win' : row.winner === 'competitor' ? 'Gap' : label(row.winner)}</span></td></tr>)}</tbody>
            </table>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <section className="rounded-[20px] border border-border bg-muted p-5"><h3 className="mb-4 text-sm font-semibold">How their best features work</h3><div className="space-y-4">{rival.what_they_do_well.map((item) => <div key={item.strength}><h4 className="text-xs font-semibold">{item.strength}</h4><p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.how_it_works_very_well}</p></div>)}</div></section>
            <section className="rounded-[20px] border border-[#F5C6BC] bg-danger-tint p-5"><h3 className="mb-4 text-sm font-semibold text-danger-text">Gaps to consider</h3><div className="space-y-4">{rival.features_they_have_you_dont.map((item) => <div key={item.feature_name}><h4 className="text-xs font-semibold">{item.feature_name}</h4><p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.how_their_feature_works}</p><span className="my-2 inline-flex rounded-full bg-card px-2 py-1 text-[10px] text-danger-text">{label(item.should_you_build_it)}</span><SourceChip source={item.source_ref} /></div>)}</div></section>
          </div>
          <div className="flex flex-wrap gap-2">{rival.evidence_urls.map((url) => <SourceChip key={url} source={url} />)}</div>
        </>
      ) : <p className="text-sm text-muted-foreground">No competitor evidence saved for this scan.</p>}
      {data.new_differentiated_features_to_add.length > 0 && <section className="rounded-[24px] bg-primary p-5 text-primary-foreground sm:p-7"><h3 className="text-lg font-semibold text-primary-foreground">New differentiated features to add</h3><div className="mt-5 grid gap-4 md:grid-cols-2">{data.new_differentiated_features_to_add.map((item) => <article key={item.feature_title} className="rounded-[18px] border border-white/15 bg-white/5 p-4"><span className="inline-flex rounded-full bg-warning-tint px-2 py-1 font-mono text-[10px] text-warning-text">{item.estimated_build_days} build days</span><h4 className="mt-3 text-sm font-semibold text-primary-foreground">{item.feature_title}</h4><p className="mt-2 text-xs leading-relaxed text-primary-foreground/75">{item.why_different_from_all_competitors}</p><p className="mt-3 text-xs leading-relaxed text-primary-foreground/85">{item.exact_implementation_blueprint}</p><p className="mt-3 text-xs text-[#B8DDD7]">{item.expected_growth_impact}</p></article>)}</div></section>}
    </div>
  );
}

export function BlockContent({ blockKey, payload }: { blockKey: BlockKey; payload: unknown }) {
  switch (blockKey) {
    case 'block_01_xray': return <XRay data={Block01XRaySchema.parse(payload)} />;
    case 'block_02_audit_100': return <Audit data={Block02Audit100Schema.parse(payload)} />;
    case 'block_03_feature_triage': return <Triage data={Block03FeatureTriageSchema.parse(payload)} />;
    case 'block_04_gaps_diff': return <CopyDiffBlock data={Block04GapsDiffSchema.parse(payload)} />;
    case 'block_07_ads_cold_dm': return <AdsPlaybook data={Block07AdsColdDmSchema.parse(payload)} />;
    case 'block_08_sample_posts': return <Posts data={Block08SamplePostsSchema.parse(payload)} />;
    case 'block_09_radar_communities': return <Communities data={Block09RadarCommunitiesSchema.parse(payload)} />;
    case 'block_10_tools_stack': return <Tools data={Block10ToolsStackSchema.parse(payload)} />;
    case 'block_12_competitor_matrix': return <Competitors data={Block12CompetitorMatrixSchema.parse(payload)} />;
    default: return <StructuredContent value={payload} />;
  }
}
