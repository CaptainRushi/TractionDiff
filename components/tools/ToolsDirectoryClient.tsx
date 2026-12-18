'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';
import { ToolBrandIcon } from '@/components/shared/tool-icon';
import {
  TOOL_DIRECTORY_CATEGORIES,
  TOOLS_CATALOG,
  type ToolCatalogItem,
  type ToolDirectoryCategory,
  type ToolPricingTier,
} from '@/lib/design/tools-catalog';

const PRICING_FILTERS: Array<'All Pricing' | ToolPricingTier> = [
  'All Pricing',
  'Free',
  'Freemium',
  'Open Source',
  'Paid',
];

const PRICING_TO_API: Record<ToolPricingTier, string> = {
  Free: 'free',
  Freemium: 'freemium',
  'Open Source': 'open_source',
  Paid: 'paid',
};

const API_TO_PRICING: Record<string, ToolPricingTier> = {
  free: 'Free',
  freemium: 'Freemium',
  open_source: 'Open Source',
  paid: 'Paid',
};

const CATEGORY_TO_API: Partial<Record<ToolDirectoryCategory, string>> = {
  'Dev & Building': 'building_dev',
  'AI & LLM Ops': 'ai_agents',
  'Monitoring (Sentry)': 'monitoring_errors',
  'Analytics (PostHog)': 'analytics',
  'Ads Making': 'ads_making',
  'Writing Platforms': 'writing_platforms',
  'Image Generation': 'image_generation',
  'Video Generation': 'video_generation',
  'CRM & Sales': 'crm',
  Email: 'email_lifecycle',
  Payments: 'payments_billing',
  Security: 'auth_security',
  Legal: 'legal_compliance',
};

const API_TO_CATEGORY: Record<string, Exclude<ToolDirectoryCategory, 'All'>> = {
  building_dev: 'Dev & Building',
  ai_agents: 'AI & LLM Ops',
  monitoring_errors: 'Monitoring (Sentry)',
  analytics: 'Analytics (PostHog)',
  ads_making: 'Ads Making',
  writing_platforms: 'Writing Platforms',
  image_generation: 'Image Generation',
  video_generation: 'Video Generation',
  crm: 'CRM & Sales',
  sales_outbound: 'CRM & Sales',
  email_lifecycle: 'Email',
  payments_billing: 'Payments',
  auth_security: 'Security',
  legal_compliance: 'Legal',
  marketing: 'Ads Making',
  social_posting: 'Writing Platforms',
  seo_content: 'Writing Platforms',
  image_design_video: 'Image Generation',
};

export function ToolsDirectoryClient() {
  const [category, setCategory] = useState<ToolDirectoryCategory>('All');
  const [pricing, setPricing] = useState<'All Pricing' | ToolPricingTier>('All Pricing');
  const [search, setSearch] = useState('');
  const [remoteTools, setRemoteTools] = useState<ToolCatalogItem[] | null>(null);
  const [remoteTotal, setRemoteTotal] = useState<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    params.set('limit', '48');
    if (search.trim()) params.set('q', search.trim());
    if (pricing !== 'All Pricing') params.set('pricing', PRICING_TO_API[pricing]);
    const apiCat = CATEGORY_TO_API[category];
    if (apiCat) params.set('category', apiCat);

    fetch(`/api/tools/recommend?${params.toString()}`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          payload: {
            totalMatching?: number;
            tools?: Array<{
              slug: string;
              name: string;
              domain: string;
              category: string;
              pricing_model: string;
              short_pitch: string;
              website_url: string;
              free_tier_summary?: string | null;
              solves_gaps?: string[];
              icon?: { primarySvgUrl: string | null; fallbackFaviconUrl: string; brandHex: string | null };
            }>;
          } | null,
        ) => {
          if (!payload || !Array.isArray(payload.tools)) return;
          setRemoteTotal(typeof payload.totalMatching === 'number' ? payload.totalMatching : payload.tools.length);
          setRemoteTools(
            payload.tools.map((item) => {
              const tier = API_TO_PRICING[item.pricing_model] ?? 'Freemium';
              const dirCat = API_TO_CATEGORY[item.category] ?? 'Dev & Building';
              return {
                id: item.slug,
                name: item.name,
                domain: item.domain,
                url: item.website_url,
                shelf: 'SaaS & Dev',
                directoryCategory: dirCat,
                pricingTier: tier,
                pricingBadge: tier,
                freeTierSummary: item.free_tier_summary ?? item.short_pitch,
                whyForThisSaas: item.short_pitch,
                repoGapTriggers: item.solves_gaps ?? [],
                icon: {
                  primarySvgUrl: item.icon?.primarySvgUrl ?? item.icon?.fallbackFaviconUrl ?? `https://www.google.com/s2/favicons?domain=${item.domain}&sz=128`,
                  fallbackFaviconUrl: item.icon?.fallbackFaviconUrl ?? `https://www.google.com/s2/favicons?domain=${item.domain}&sz=128`,
                  brandHex: item.icon?.brandHex ?? '1C1B18',
                },
              };
            }),
          );
        },
      )
      .catch(() => {
        // Keep static catalog fallback when offline or unconfigured.
      });
    return () => controller.abort();
  }, [category, pricing, search]);

  const localTools = useMemo(() => {
    return TOOLS_CATALOG.filter((tool) => {
      if (category !== 'All' && tool.directoryCategory !== category) return false;
      if (pricing !== 'All Pricing' && tool.pricingTier !== pricing) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          tool.name.toLowerCase().includes(q) ||
          tool.domain.toLowerCase().includes(q) ||
          tool.freeTierSummary.toLowerCase().includes(q) ||
          tool.whyForThisSaas.toLowerCase().includes(q) ||
          tool.directoryCategory.toLowerCase().includes(q) ||
          tool.repoGapTriggers.some((trigger) => trigger.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [category, pricing, search]);

  const tools = remoteTools ?? localTools;
  const catalogCount = remoteTotal ?? TOOLS_CATALOG.length;

  return (
    <div>
      {/* Compact Display Header */}
      <section className="mx-auto max-w-[1280px] px-5 pb-6 pt-10 sm:px-8 sm:pt-16">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="type-h2 text-foreground">SaaS and creative tools</h1>
          <span className="rounded-full bg-muted px-3.5 py-1.5 type-caption font-semibold tabular-nums text-foreground">
            {tools.length} of {catalogCount} tools
          </span>
        </div>
        <p className="type-body-md mt-3 max-w-2xl text-muted-foreground">
          Browse {catalogCount} tools across auth, databases, background jobs, payments, monitoring, AI ops, and distribution.
        </p>

        <div className="mt-7 grid grid-cols-2 gap-3 rounded-[24px] border border-border bg-muted p-3 sm:p-4 lg:grid-cols-[minmax(0,1fr)_14rem_12rem]">
          <label className="relative col-span-2 flex min-w-0 items-center lg:col-span-1">
            <span className="sr-only">Search tools</span>
            <Search className="pointer-events-none absolute left-3 size-4 text-muted-foreground" aria-hidden="true" />
            <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search tools"
              className="h-11 w-full rounded-full border border-border bg-white pl-9 pr-3 text-base text-foreground placeholder:text-muted-foreground sm:text-sm" />
          </label>
          <label className="min-w-0">
            <span className="sr-only">Tool category</span>
            <select value={category} onChange={(event) => setCategory(event.target.value as ToolDirectoryCategory)}
              className="h-11 w-full cursor-pointer rounded-full border border-border bg-white px-2 text-sm text-foreground">
              {TOOL_DIRECTORY_CATEGORIES.map((item) => <option key={item} value={item}>{item === 'All' ? 'All categories' : item}</option>)}
            </select>
          </label>
          <label className="min-w-0">
            <span className="sr-only">Pricing</span>
            <select value={pricing} onChange={(event) => setPricing(event.target.value as 'All Pricing' | ToolPricingTier)}
              className="h-11 w-full cursor-pointer rounded-full border border-border bg-white px-2 text-sm text-foreground">
              {PRICING_FILTERS.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
        </div>
      </section>

      {/* 4-Column Responsive Card Grid */}
      <section className="mx-auto max-w-[1280px] px-5 pb-16 sm:px-8 sm:pb-24">
        {tools.length === 0 ? (
          <div className="rounded-[32px] bg-muted p-12 text-center">
            <p className="type-body-md text-muted-foreground">No tools matched your filters.</p>
            <button
              type="button"
              onClick={() => {
                setCategory('All');
                setPricing('All Pricing');
                setSearch('');
              }}
              className="button-tonal mt-5"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {tools.map((tool) => (
              <div
                key={tool.id}
                className="flex min-w-0 flex-col justify-between gap-4 rounded-[24px] border border-border bg-white p-5"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <ToolBrandIcon
                      name={tool.name}
                      primarySvgUrl={tool.icon.primarySvgUrl}
                      fallbackFaviconUrl={tool.icon.fallbackFaviconUrl}
                      size={56}
                    />
                    <span className="rounded-full bg-muted px-2.5 py-0.5 type-caption font-semibold text-foreground">
                      {tool.pricingBadge}
                    </span>
                  </div>
                  <div>
                    <h2 className="type-h4 text-foreground">{tool.name}</h2>
                    <p className="type-caption mt-1 text-muted-foreground">{tool.freeTierSummary}</p>
                    <p className="mt-2 rounded-xl bg-muted/60 px-2.5 py-1.5 text-[11px] leading-snug text-foreground">
                      {tool.whyForThisSaas}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-border pt-2">
                  <span className="type-caption text-muted-foreground">{tool.directoryCategory}</span>
                  <a
                    href={tool.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Visit ${tool.name}`}
                    className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-muted px-3 text-xs font-semibold text-foreground hover:bg-[#eaeaea]"
                  >
                    Visit
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
