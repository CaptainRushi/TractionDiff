'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  GitBranch,
  Globe,
  MessageSquare,
  Search,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { BrandMark } from '@/components/shared/brand-mark';

type PreviewTab = 'product' | 'copy' | 'channels' | 'radar';
type SourceMode = 'repo' | 'url';

const SAMPLE_FEATURES = [
  {
    name: 'AST diff sync check',
    category: 'Differentiator',
    ref: 'src/sync/ast-diff.ts',
    urlRef: 'https://syncboard.example/features#ast-diff',
    outcome: 'Flags stale roadmap tickets the moment a PR merges.',
    confidence: 96,
  },
  {
    name: 'Multi-repo webhook router',
    category: 'Differentiator',
    ref: 'app/api/webhooks/github/route.ts',
    urlRef: 'https://syncboard.example/docs/webhooks',
    outcome: 'Routes commits from multiple repos into one changelog.',
    confidence: 91,
  },
  {
    name: 'GitHub OAuth + workspace RLS',
    category: 'Table-stakes',
    ref: 'lib/supabase/server.ts',
    urlRef: 'https://syncboard.example/security',
    outcome: 'Read-only repository access scoped to the signed-in user.',
    confidence: 88,
  },
];

const SAMPLE_RADAR = [
  {
    platform: 'Reddit · r/SomeSaaS',
    score: 91,
    age: '18h ago',
    title: 'Is there a tool that keeps the plan and the code in sync?',
    pain: 'Engineers keep forgetting to update Linear when PRs ship.',
  },
  {
    platform: 'Hacker News',
    score: 84,
    age: '2d ago',
    title: 'Show HN: I stopped rebuilding my own project tracker',
    pain: 'Spreadsheets and Jira drift within two sprints.',
  },
  {
    platform: 'IndieHackers',
    score: 78,
    age: '4d ago',
    title: 'How do you handle multi-repo teams without manual status calls?',
    pain: 'Weekly standups spent reconciling git branches with task cards.',
  },
];

export function WorkspaceShowcase() {
  const [activeTab, setActiveTab] = useState<PreviewTab>('product');
  const [sourceMode, setSourceMode] = useState<SourceMode>('repo');
  const [query, setQuery] = useState('');

  const normalizedQuery = query.trim().toLowerCase();

  const filteredFeatures = SAMPLE_FEATURES.filter(
    (item) =>
      !normalizedQuery ||
      item.name.toLowerCase().includes(normalizedQuery) ||
      item.outcome.toLowerCase().includes(normalizedQuery) ||
      item.ref.toLowerCase().includes(normalizedQuery),
  );

  const filteredRadar = SAMPLE_RADAR.filter(
    (item) =>
      !normalizedQuery ||
      item.title.toLowerCase().includes(normalizedQuery) ||
      item.platform.toLowerCase().includes(normalizedQuery) ||
      item.pain.toLowerCase().includes(normalizedQuery),
  );

  return (
    <div className="mobbin-frame-elevated overflow-hidden rounded-[24px] bg-background">
      {/* Top App Chrome Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-6">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-foreground">
            <BrandMark className="h-4 w-7" />
            <span className="hidden text-sm font-semibold sm:inline">acme/syncboard</span>
          </div>

          <div
            role="tablist"
            aria-label="Sample report sections"
            className="hidden items-center gap-1 lg:flex"
          >
            {(
              [
                { id: 'product', label: 'Product' },
                { id: 'copy', label: 'Copy' },
                { id: 'channels', label: 'Channels' },
                { id: 'radar', label: 'Buyer Radar' },
              ] as const
            ).map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                    selected
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobbin-style Centered Pill Search Bar */}
        <label className="flex h-10 w-full max-w-sm items-center gap-2.5 rounded-full bg-secondary px-4 text-sm transition-colors focus-within:bg-background focus-within:ring-2 focus-within:ring-foreground sm:w-72 md:w-80">
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter sample features or leads..."
            aria-label="Filter sample workspace"
            className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
        </label>

        <div className="hidden items-center gap-2 sm:flex">
          <Badge variant="secondary" className="font-mono">
            Sample data - not live results
          </Badge>
        </div>
      </div>

      {/* Secondary Filter & Segmented Source Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/40 px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="inline-flex rounded-full bg-accent p-1">
            <button
              type="button"
              aria-pressed={sourceMode === 'repo'}
              onClick={() => setSourceMode('repo')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                sourceMode === 'repo'
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <GitBranch className="size-3.5" aria-hidden="true" />
              GitHub
            </button>
            <button
              type="button"
              aria-pressed={sourceMode === 'url'}
              onClick={() => setSourceMode('url')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                sourceMode === 'url'
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Globe className="size-3.5" aria-hidden="true" />
              Live URL
            </button>
          </div>

          <span className="hidden font-mono text-xs text-muted-foreground sm:inline">
            {sourceMode === 'repo' ? '14 files read · read-only' : '4 pages scraped · clean text'}
          </span>
        </div>

        {/* Mobile/Tablet Tab Switcher */}
        <div className="flex items-center gap-1 overflow-x-auto lg:hidden">
          {(
            [
              { id: 'product', label: 'Product' },
              { id: 'copy', label: 'Copy' },
              { id: 'channels', label: 'Channels' },
              { id: 'radar', label: 'Radar' },
            ] as const
          ).map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  selected
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="hidden items-center gap-4 text-xs font-semibold text-muted-foreground sm:flex">
          <span className="font-mono text-foreground">Clarity 84/100</span>
          <span>·</span>
          <span>7-day window</span>
        </div>
      </div>

      {/* Preview Body */}
      <div className="bg-muted/30 p-4 sm:p-6">
        {activeTab === 'product' ? (
          <div className="grid gap-4 md:grid-cols-3">
            {filteredFeatures.length > 0 ? (
              filteredFeatures.map((item) => (
                <div
                  key={item.name}
                  className="flex flex-col justify-between gap-4 rounded-[20px] border border-border bg-background p-5"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="secondary">{item.category}</Badge>
                      <span className="font-mono text-xs font-semibold tabular-nums text-foreground">
                        {item.confidence}%
                      </span>
                    </div>
                    <p className="text-base font-semibold text-foreground">{item.name}</p>
                    <p className="text-sm leading-relaxed text-muted-foreground">{item.outcome}</p>
                  </div>
                  <p className="truncate rounded-full bg-secondary px-3 py-1 font-mono text-xs text-muted-foreground">
                    {sourceMode === 'repo' ? item.ref : item.urlRef}
                  </p>
                </div>
              ))
            ) : (
              <div className="col-span-full rounded-[20px] border border-border bg-background p-6 text-center text-sm text-muted-foreground">
                No sample features match &ldquo;{query}&rdquo;.
              </div>
            )}
          </div>
        ) : null}

        {activeTab === 'copy' ? (
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3 rounded-[20px] border border-border bg-background p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Before (scraped hero)
                </span>
                <Badge variant="destructive">3 jargon flags</Badge>
              </div>
              <p className="text-base font-medium text-muted-foreground line-through">
                &ldquo;AI-powered task management platform&rdquo;
              </p>
              <p className="text-sm text-muted-foreground">
                Streamline workflows and empower cross-functional teams with our all-in-one tool.
              </p>
            </div>

            <div className="space-y-3 rounded-[20px] border border-border bg-background p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-success-text">
                  After (specificity angle)
                </span>
                <span className="font-mono text-xs font-semibold text-success-text">84/100</span>
              </div>
              <p className="text-base font-semibold text-foreground">
                &ldquo;Stop rewriting the same project plan in three different tools&rdquo;
              </p>
              <p className="text-sm text-muted-foreground">
                For multi-repo engineering leads: connect GitHub once and keep every sprint doc in
                sync with merged pull requests.
              </p>
            </div>
          </div>
        ) : null}

        {activeTab === 'channels' ? (
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3 rounded-[20px] border border-border bg-background p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-success-text">
                <CheckCircle2 className="size-4" aria-hidden="true" />
                Go now
              </div>
              <p className="text-sm font-semibold text-foreground">
                r/ExperiencedDevs · post-mortem &amp; sprint drift threads
              </p>
              <p className="text-sm text-muted-foreground">
                Reply directly to leads comparing Jira and Linear webhook drift. Cap: $0.
              </p>
            </div>

            <div className="space-y-3 rounded-[20px] border border-border bg-background p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-danger-text">
                <XCircle className="size-4" aria-hidden="true" />
                Do not go yet
              </div>
              <p className="text-sm font-semibold text-foreground">
                Paid LinkedIn &amp; broad Google Search ads
              </p>
              <p className="text-sm text-muted-foreground">
                CPC above $9 before organic landing conversion clears 10%. Reconsider at 500 leads.
              </p>
            </div>
          </div>
        ) : null}

        {activeTab === 'radar' ? (
          <div className="grid gap-4 md:grid-cols-3">
            {filteredRadar.length > 0 ? (
              filteredRadar.map((row) => (
                <div
                  key={row.title}
                  className="flex flex-col justify-between gap-3 rounded-[20px] border border-border bg-background p-5"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="secondary">{row.platform}</Badge>
                      <span className="font-mono text-xs font-semibold tabular-nums">
                        {row.score}/100
                      </span>
                    </div>
                    <p className="text-sm font-semibold leading-snug text-foreground">
                      {row.title}
                    </p>
                    <p className="text-xs leading-relaxed text-muted-foreground">{row.pain}</p>
                  </div>
                  <div className="flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
                    <span>{row.age}</span>
                    <span className="inline-flex items-center gap-1 font-medium text-foreground">
                      <MessageSquare className="size-3.5" aria-hidden="true" />
                      Draft ready
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full rounded-[20px] border border-border bg-background p-6 text-center text-sm text-muted-foreground">
                No sample leads match &ldquo;{query}&rdquo;.
              </div>
            )}
          </div>
        ) : null}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="size-3.5 text-success" aria-hidden="true" />
            Sample preview only. Your own scan reads up to 15 repo files and 5 pages.
          </span>
          <span className="sm:hidden font-mono">Sample data - not live results</span>
        </div>
      </div>
    </div>
  );
}
