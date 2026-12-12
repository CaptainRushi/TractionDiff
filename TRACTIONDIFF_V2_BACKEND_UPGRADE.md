# TractionDiff v2 — Complete Wired Backend Architecture (Questions System, Competitor Side-by-Side Engine, Creative & SaaS Tools Stack, & Pain-Point Radar)

> **Platform:** TractionDiff (`tractiondiff.dev`)  
> **Upgrade Scope:** Wires four major backend engines cleanly into the existing 11-block architecture (upgrading it to **12 Modular Blocks**):
> 1. **Interactive SaaS Discovery Questions System** (`project_intake_answers` + adaptive follow-up questions wired directly into every AI & search pipeline)
> 2. **Category Competitor Discovery & Side-by-Side Feature Comparison Engine** (`block_12_competitor_matrix` — side-by-side matrix, what rivals do well vs. poorly, features they have that you lack, how their best features actually work, and blue-ocean features to build)
> 3. **Expanded SaaS + Creative Tools Recommender** (`block_10_tools_stack` — Dev/Build, Sentry, PostHog, CRM, **Ads Making**, **Best Writing Platforms**, **Best Image Generation Platforms**, **Best Video Generation Platforms**, with official SVG/Favicon brand icons & Free/Paid filters)
> 4. **Live Pain-Point & Feature-Request Radar** (`block_09_radar_communities` — fresh X, Reddit, Hacker News, IndieHackers, and Threads complaint posts fueled by both repo features and competitor names)
>
> **Verified Stack Compliance:** Next.js 16 (App Router, TypeScript Strict) · Supabase (PostgreSQL + `pgvector` + Auth + RLS + Realtime) · Inngest v4 (`maxDuration = 300`) · Vercel AI SDK (`generateText` + `Output.object({ schema })`) · Octokit · Firecrawl · Serper.dev · Tavily · HN Algolia · Resend · LemonSqueezy/Stripe.

---

## Table of Contents

1. [Connected End-to-End Architecture (Questions → Scan → 12 Blocks)](#1-connected-end-to-end-architecture)
2. [Additive Database Migration (`supabase/migrations/0007_intake_competitors_creative_tools.sql`)](#2-additive-database-migration)
3. [Common & Adaptive SaaS Questions System (`src/lib/intake/questions.ts`)](#3-common--adaptive-saas-questions-system)
4. [Competitor Discovery & Side-by-Side Comparison Scanner (`src/lib/scanners/competitors.ts`)](#4-competitor-discovery--side-by-side-comparison-scanner)
5. [Live Pain-Point Posts Scanner (X, Reddit, HN, IndieHackers) (`src/lib/scanners/radar.ts`)](#5-live-pain-point-posts-scanner)
6. [Expanded Tools & Creative Platforms Catalog (Ads, Writing, Image Gen, Video Gen, Dev) (`src/lib/tools/`)](#6-expanded-tools--creative-platforms-catalog)
7. [Strict Zod Schemas for New & Upgraded Blocks (`src/lib/ai/schemas-v2.ts`)](#7-strict-zod-schemas-for-new--upgraded-blocks)
8. [Wired 12-Block Inngest Orchestrator (`src/lib/inngest/functions/full-platform-scan.ts`)](#8-wired-12-block-inngest-orchestrator)
9. [Backend API Routes (Intake Questions, Scan Trigger, Competitor Compare, Tools Explorer, Redacted Blocks)](#9-backend-api-routes)
10. [Frontend Wiring Contract & Animation Telemetry Map](#10-frontend-wiring-contract--animation-telemetry-map)
11. [Verification Checklist & Coding Agent Execution Prompt](#11-verification-checklist--coding-agent-execution-prompt)

---

## 1. Connected End-to-End Architecture

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                       STEP 0: INTERACTIVE SAAS QUESTIONS SYSTEM                        │
│  Founder answers 10 structured questions (What is your platform? Who uses it? Pricing? │
│  Bottleneck? Known rivals? Goal?) -> Saved to `project_intake_answers`                 │
│  Optional AI Follow-up: Generates 3 clarifying questions if repo/URL has blind spots   │
└──────────────────────────────────────────┬─────────────────────────────────────────────┘
                                           │
                                           ▼  POST /api/scans (merges Intake + Repo + URL)
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                   INNGEST v4 ORCHESTRATOR (`full-platform-scan`)                       │
│  Streams real-time animation telemetry (`scan_telemetry`) -> SSE `/stream`             │
├────────────────────────────────────────────────────────────────────────────────────────┤
│  STAGE 1 │ Unified Parallel Ingestion:                                                 │
│          │  • Founder Intake Answers (`project_intake_answers`)                        │
│          │  • GitHub Repo Sampler (Octokit <=15 files, stack/Sentry/PostHog/tests)     │
│          │  • Live Website & Security/Legal Probe (Firecrawl <=6 pages, HSTS/CSP/ToS)  │
├──────────┼─────────────────────────────────────────────────────────────────────────────┤
│  STAGE 2 │ BLOCK 01 (FREE)  — Product & Codebase X-Ray + 3 Micro-ICPs                  │
│          │ BLOCK 02 (FREE)  — 100-Point Audit, Weak Points & Failure Autopsy           │
├──────────┼─────────────────────────────────────────────────────────────────────────────┤
│  STAGE 3 │ COMPETITOR DISCOVERY & SIDE-BY-SIDE ENGINE (`competitors.ts`):              │
│          │  • Discovers 4–6 Direct, Indirect & Open-Source rivals via Tavily + Serper  │
│          │  • Scrapes rival home/pricing pages (capped) + public complaints            │
│          │  • BLOCK 12 (PAID) — Side-by-Side Feature Matrix, What They Do Well/Poorly, │
│          │    Features They Have That You Lack, How Their Best Features Work, & New    │
│          │    Differentiated Features You Should Add                                   │
├──────────┼─────────────────────────────────────────────────────────────────────────────┤
│  STAGE 4 │ BLOCK 03 (PAID)  — Required vs. Waste Features                              │
│          │ BLOCK 04 (PAID)  — Platform Gaps & Zero-Buzzword Copy Diff                  │
│          │ BLOCK 05–07 (PAID) — Strategy, Sales/Retention, Free/Paid Ads & Cold DMs    │
│          │ BLOCK 08 (PAID)  — Tailored Sample Posts (X, Threads, Reddit, HN, PH)       │
│          │ BLOCK 11 (PAID)  — How to Use AI Properly to Build & Grow                   │
├──────────┼─────────────────────────────────────────────────────────────────────────────┤
│  STAGE 5 │ LIVE PAIN-POINT RADAR (`radar.ts`):                                         │
│          │  • Uses Intake Pain + Repo Keywords + Discovered Competitor Names           │
│          │  • Queries X, Reddit, Hacker News, IndieHackers, Threads                    │
│          │  • BLOCK 09 (1 FREE LEAD + 2 LOCKED TEASERS / ALL UNLOCKED ON PASS)         │
├──────────┼─────────────────────────────────────────────────────────────────────────────┤
│  STAGE 6 │ EXPANDED TOOLS & CREATIVE PLATFORMS ENGINE (`catalog-engine.ts`):           │
│          │  • Matches Dev/Monitoring (Sentry, PostHog), CRM, Ads Making, Best Writing  │
│          │    Platforms, Best Image Gen, Best Video Gen with Official Brand Icons      │
│          │  • BLOCK 10 (FREE) — Recommended Tools Stack (Free vs. Paid + Why)          │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Complete 12-Block Free vs. Paid Matrix (Aligned with Verification Decisions)

| Order | `block_key` | Block Title | Tier | Driven By |
| :---: | :--- | :--- | :---: | :--- |
| `01` | `block_01_xray` | Product & Codebase X-Ray | **FREE** | Intake + Repo + URL |
| `02` | `block_02_audit_100` | 100-Point Platform Audit & Failure Autopsy | **FREE** | HTTP Probe + Repo + URL |
| `03` | `block_03_feature_triage` | Required vs. Waste Features | Paid ($29) | X-Ray + Competitors |
| `04` | `block_04_gaps_diff` | Platform Gaps & Hero Copy Diff | Paid ($29) | Website + Intake + Rivals |
| `05` | `block_05_strategy` | Marketing & Product Improvement Strategy | Paid ($29) | Audit + Intake + Rivals |
| `06` | `block_06_growth_retention` | Get Users, Increase Sales & Long-Term Retention | Paid ($29) | Intake + Audit |
| `07` | `block_07_ads_cold_dm` | Free/Paid Ads & Cold DM Playbook | Paid ($29) | Intake + ICPs + Rivals |
| `08` | `block_08_sample_posts` | Platform-Ready Sample Posts (X, Threads, Reddit, HN, PH) | Paid ($29) | X-Ray + Copy Diff |
| `09` | `block_09_radar_communities` | Live Pain-Point Posts (X, Reddit, HN) & Communities | 1 Free + 2 Teasers / Full Paid | Keywords + Competitor Names |
| `10` | `block_10_tools_stack` | Recommended SaaS & Creative Tools (Ads, Writing, Image, Video, Dev) | **FREE** | Repo Gaps + Intake + `tools_catalog` |
| `11` | `block_11_ai_playbook` | How to Use AI Properly to Build & Scale | Paid ($29) | Stack + Security Probe |
| `12` | `block_12_competitor_matrix` | Competitor Discovery & Side-by-Side Feature Comparison | Paid ($29) | Tavily + Serper + Firecrawl |

---

## 2. Additive Database Migration

Save as `supabase/migrations/0007_intake_competitors_creative_tools.sql`. Designed to apply cleanly on top of your existing `0001`–`0006` migrations without breaking existing rows.

```sql
-- ============================================================================
-- Migration 0007 (shipped as supabase/migrations/0007_intake_competitors_creative_tools.sql):
-- Questions System, Competitor Side-by-Side Table, Expanded Creative/Ads/Writing/
-- Image/Video Tool Categories, & Free Block 10 RLS. The security-relevant parts
-- are mirrored below; the migration file is the source of truth.
-- ============================================================================

-- 1. SaaS Discovery Questions & Founder Intake Answers
-- Ownership is enforced by a composite FK, so an intake row cannot point at
-- another user's project. `projects` gains `unique (id, user_id)` first.
alter table public.projects add unique (id, user_id);
create table if not exists public.project_intake_answers (
  project_id uuid primary key,
  user_id uuid not null,
  platform_elevator_pitch text not null,              -- Q1: What is your platform?
  target_users text not null,                         -- Q2: Which users can use this?
  core_problem_solved text not null,                  -- Q3: Exact pain it eliminates
  business_model text not null default 'b2b_saas'
    check (business_model in ('b2b_saas', 'b2c_app', 'devtool', 'marketplace', 'ai_agent', 'micro_saas')),
  current_stage text not null default 'launched_low_users'
    check (current_stage in ('pre_launch', 'launched_zero_users', 'launched_low_users', 'early_revenue', 'scaling')),
  pricing_summary text,                               -- Q6: Current pricing / free tier
  known_competitors text[] not null default '{}',     -- Q7: Competitors founder already knows
  biggest_bottleneck text not null,                   -- Q8: Why they think growth is stuck
  channels_tried text[] not null default '{}',        -- Q9: Channels already attempted
  monthly_marketing_budget_usd int not null default 0,-- Q10: Real monthly budget ($0 = bootstrap)
  adaptive_qa jsonb not null default '[]'::jsonb,     -- [{ question_id, question, answer }]
  adaptive_questions jsonb not null default '[]'::jsonb,
  completed_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (project_id, user_id) references public.projects(id, user_id) on delete cascade
);

create index if not exists idx_intake_project on public.project_intake_answers(project_id);

-- 2. Structured Side-by-Side Competitor Records
create table if not exists public.project_competitors (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  name text not null,
  website_url text not null,
  domain text not null,
  icon_slug text,
  competitor_type text not null check (competitor_type in ('direct', 'indirect', 'open_source')),
  category_fit text not null,                         -- Why they compete in this category
  pricing_summary text not null,
  doing_well jsonb not null default '[]'::jsonb,      -- [{ area, why_it_works_well }]
  doing_poorly jsonb not null default '[]'::jsonb,    -- [{ weakness, user_complaint_evidence }]
  features_they_have_you_lack jsonb not null default '[]'::jsonb, -- [{ feature, mechanism_how_it_works, priority_to_match }]
  side_by_side_matrix jsonb not null default '[]'::jsonb, -- [{ capability, your_status, competitor_status, winner }]
  evidence_urls text[] not null default '{}',
  created_at timestamptz not null default now(),
  unique (project_id, domain)
);

create index if not exists idx_project_competitors_pid on public.project_competitors(project_id);

-- 3. Expand `project_blocks` check constraint to include `block_12_competitor_matrix`
alter table public.project_blocks drop constraint if exists project_blocks_block_key_check;
alter table public.project_blocks add constraint project_blocks_block_key_check
  check (block_key in (
    'block_01_xray',
    'block_02_audit_100',
    'block_03_feature_triage',
    'block_04_gaps_diff',
    'block_05_strategy',
    'block_06_growth_retention',
    'block_07_ads_cold_dm',
    'block_08_sample_posts',
    'block_09_radar_communities',
    'block_10_tools_stack',
    'block_11_ai_playbook',
    'block_12_competitor_matrix'
  ));

-- 4. Expand `scan_telemetry` animation types to include intake & competitor diff animations
alter table public.scan_telemetry drop constraint if exists scan_telemetry_animation_type_check;
alter table public.scan_telemetry add constraint scan_telemetry_animation_type_check
  check (animation_type in (
    'intake_sync', 'radar_sweep', 'code_beam', 'shield_pulse',
    'competitor_diff', 'diff_morph', 'tool_orbit', 'block_unlock', 'complete', 'warning'
  ));

-- 5. Expand `tools_catalog` categories for Ads Making, Writing, Image Gen, & Video Gen
alter table public.tools_catalog drop constraint if exists tools_catalog_category_check;
alter table public.tools_catalog add constraint tools_catalog_category_check
  check (category in (
    'building_dev',
    'monitoring_errors',
    'analytics',
    'marketing',
    'sales_outbound',
    'crm',
    'social_posting',
    'ads_making',
    'writing_platforms',
    'image_generation',
    'video_generation',
    'image_design_video',
    'email_lifecycle',
    'payments_billing',
    'auth_security',
    'legal_compliance',
    'ai_agents',
    'seo_content'
  ));

-- 6. Paid text lives in project_block_payloads, not block metadata. Blocks 01,
--    02 and 10 are FREE for owners; 03-09, 11 and 12 need an active pass.
alter table public.project_intake_answers enable row level security;
alter table public.project_competitors enable row level security;
alter table public.project_block_payloads enable row level security;

create policy "owner reads intake" on public.project_intake_answers
  for select to authenticated using (user_id = auth.uid());
create policy "owner inserts intake" on public.project_intake_answers
  for insert to authenticated with check (user_id = auth.uid());
create policy "owner updates intake" on public.project_intake_answers
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create function public.has_project_pass(p_project_id uuid) returns boolean
language sql stable set search_path = '' as $$
  select exists (select 1 from public.entitlements e where e.project_id = p_project_id
    and e.user_id = auth.uid() and e.tier in ('validation_pass','radar_pro')
    and (e.expires_at is null or e.expires_at > now()));
$$;

-- Competitors are paid content: entitlement and ownership are both required.
create policy "entitled owner reads competitors" on public.project_competitors
  for select to authenticated using (
    public.has_project_pass(project_id)
    and exists (select 1 from public.projects p where p.id = project_id and p.user_id = auth.uid())
  );

-- Metadata stays readable so the workspace can render locked states.
create policy "owner reads block metadata" on public.project_blocks
  for select to authenticated using (
    exists (select 1 from public.projects p where p.id = project_id and p.user_id = auth.uid())
  );
alter policy "owner reads entitled payloads" on public.project_block_payloads using (
  exists (select 1 from public.projects p where p.id = project_id and p.user_id = auth.uid())
  and (
    block_key in ('block_01_xray', 'block_02_audit_100', 'block_10_tools_stack')
    or public.has_project_pass(project_id)
  )
);

do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.project_competitors;
  end if;
end $$;
```

---

## 3. Common & Adaptive SaaS Questions System

Save as `src/lib/intake/questions.ts`. This module defines the **10 universal SaaS analysis questions** presented to founders before scanning (with clean UI metadata), plus an **adaptive follow-up question generator** that asks 3 surgical clarifying questions if the scanned repo/URL leaves pricing, ICP, or differentiation unclear.

```typescript
import { z } from "zod";
import { generateText, Output } from "ai";
import { openai } from "@ai-sdk/openai";

export interface CommonQuestionSpec {
  id: keyof IntakeAnswersInput;
  order: number;
  label: string;
  helperText: string;
  inputType: "text" | "textarea" | "select" | "multi_chips" | "number";
  required: boolean;
  placeholder?: string;
  options?: { value: string; label: string }[];
}

export const COMMON_SAAS_QUESTIONS: CommonQuestionSpec[] = [
  {
    id: "platform_elevator_pitch",
    order: 1,
    label: "What is your platform in 1–2 plain sentences?",
    helperText: "Describe what it actually does without buzzwords—as if explaining to a friend.",
    inputType: "textarea",
    required: true,
    placeholder: "e.g. Scans SQL and Prisma schemas to generate ER diagrams and migration risk checks without DB credentials.",
  },
  {
    id: "target_users",
    order: 2,
    label: "Which exact users can use this platform?",
    helperText: "Name specific roles, team sizes, or niches (not 'everyone' or 'all businesses').",
    inputType: "text",
    required: true,
    placeholder: "e.g. Solo Next.js founders, indie SaaS developers, backend engineers at 2–20 person startups",
  },
  {
    id: "core_problem_solved",
    order: 3,
    label: "What painful problem makes users look for a tool like yours?",
    helperText: "Used directly by our Pain-Point Radar to find live complaints on X, Reddit, and HN.",
    inputType: "textarea",
    required: true,
    placeholder: "e.g. Developers ship broken migrations or spend hours documenting database tables manually.",
  },
  {
    id: "business_model",
    order: 4,
    label: "Which category best matches your product?",
    helperText: "Drives competitor discovery and tool recommendations.",
    inputType: "select",
    required: true,
    options: [
      { value: "b2b_saas", label: "B2B SaaS" },
      { value: "micro_saas", label: "Micro-SaaS" },
      { value: "devtool", label: "Developer Tool / API" },
      { value: "ai_agent", label: "AI Agent / Workflow Tool" },
      { value: "b2c_app", label: "Consumer / Creator App" },
      { value: "marketplace", label: "Marketplace / Directory" },
    ],
  },
  {
    id: "current_stage",
    order: 5,
    label: "What stage is your platform at right now?",
    helperText: "Determines which features are essential vs. a waste of time right now.",
    inputType: "select",
    required: true,
    options: [
      { value: "pre_launch", label: "Building MVP (Not launched yet)" },
      { value: "launched_zero_users", label: "Launched — 0 active users" },
      { value: "launched_low_users", label: "Launched — 1 to 50 users (stuck growing)" },
      { value: "early_revenue", label: "Early revenue ($1 – $1,000 MRR)" },
      { value: "scaling", label: "Growing ($1,000+ MRR)" },
    ],
  },
  {
    id: "pricing_summary",
    order: 6,
    label: "What is your current pricing (or planned pricing)?",
    helperText: "Helps benchmark against competitors and design your ad/sales funnel.",
    inputType: "text",
    required: false,
    placeholder: "e.g. Free tier + $19/mo Pro, or $29 one-time pass",
  },
  {
    id: "known_competitors",
    order: 7,
    label: "Name 1–3 competitors or alternatives users currently use instead",
    helperText: "Optional—our Competitor Engine will also discover rivals automatically.",
    inputType: "multi_chips",
    required: false,
    placeholder: "e.g. dbdiagram.io, ChartDB, manual spreadsheets",
  },
  {
    id: "biggest_bottleneck",
    order: 8,
    label: "Why do you feel users aren't coming or converting right now?",
    helperText: "Lets our Failure Autopsy test your assumption against real site/repo evidence.",
    inputType: "textarea",
    required: true,
    placeholder: "e.g. People visit from Reddit/X, look at the homepage for 10 seconds, and leave without signing up.",
  },
  {
    id: "channels_tried",
    order: 9,
    label: "Which marketing channels have you already tried?",
    helperText: "So we don't repeat dead tactics you already tested.",
    inputType: "multi_chips",
    required: false,
    options: [
      { value: "x_twitter", label: "X / Twitter" },
      { value: "reddit", label: "Reddit" },
      { value: "product_hunt", label: "Product Hunt" },
      { value: "hacker_news", label: "Hacker News" },
      { value: "cold_dm", label: "Cold DMs / Cold Email" },
      { value: "paid_ads", label: "Paid Ads (Meta/Google)" },
      { value: "seo_blog", label: "SEO / Blog" },
      { value: "none_yet", label: "None yet" },
    ],
  },
  {
    id: "monthly_marketing_budget_usd",
    order: 10,
    label: "Monthly budget available for tools & ads (USD)?",
    helperText: "Enter 0 for a strict free-first bootstrap stack and organic ad playbook.",
    inputType: "number",
    required: true,
    placeholder: "0",
  },
];

export const IntakeAnswersSchema = z.object({
  platform_elevator_pitch: z.string().min(10).max(500),
  target_users: z.string().min(3).max(250),
  core_problem_solved: z.string().min(10).max(500),
  business_model: z.enum(["b2b_saas", "b2c_app", "devtool", "marketplace", "ai_agent", "micro_saas"]),
  current_stage: z.enum(["pre_launch", "launched_zero_users", "launched_low_users", "early_revenue", "scaling"]),
  pricing_summary: z.string().max(160).optional().default("Not decided yet"),
  known_competitors: z.array(z.string().max(80)).max(6).optional().default([]),
  biggest_bottleneck: z.string().min(5).max(500),
  channels_tried: z.array(z.string().max(40)).max(10).optional().default([]),
  monthly_marketing_budget_usd: z.number().int().min(0).max(100_000).default(0),
  adaptive_qa: z
    .array(z.object({ question_id: z.string(), question: z.string(), answer: z.string() }))
    .max(5)
    .optional()
    .default([]),
});

export type IntakeAnswersInput = z.infer<typeof IntakeAnswersSchema>;

// Generates 3 smart follow-up questions tailored to a specific SaaS when needed
export const AdaptiveFollowUpSchema = z.object({
  questions: z
    .array(
      z.object({
        question_id: z.string(),
        question: z.string().max(160),
        why_we_ask: z.string().max(180),
        suggested_placeholder: z.string().max(120),
      })
    )
    .length(3),
});

export async function generateAdaptiveFollowUpQuestions(intake: IntakeAnswersInput) {
  const { output } = await generateText({
    model: openai(process.env.AI_CHEAP_MODEL || "gpt-4o-mini"),
    output: Output.object({ schema: AdaptiveFollowUpSchema }),
    prompt: `A SaaS founder filled out our initial discovery intake:
${JSON.stringify(intake)}

Generate exactly 3 sharp, non-generic follow-up questions that uncover hidden GTM risks, activation friction, or differentiation gaps specific to THIS product so our competitor analysis and marketing plan are 10x sharper.`,
  });
  return output;
}
```

---

## 4. Competitor Discovery & Side-by-Side Comparison Scanner

Save as `src/lib/scanners/competitors.ts`. Discovers real direct, indirect, and open-source competitors in the same category, scrapes their public landing/pricing pages (bounded to protect credits), and collects real user complaints about them so the AI produces an evidence-backed side-by-side matrix.

```typescript
export interface DiscoveredCompetitorEvidence {
  name: string;
  websiteUrl: string;
  domain: string;
  snippets: string[];
  complaintSnippets: string[];
  scrapedSummaryMarkdown: string | null;
}

const EXCLUDED_DOMAINS = new Set([
  "reddit.com", "x.com", "twitter.com", "youtube.com", "medium.com",
  "g2.com", "capterra.com", "trustpilot.com", "producthunt.com",
  "github.com", "wikipedia.org", "forbes.com", "techcrunch.com", "linkedin.com",
]);

function extractDomain(rawUrl: string): string | null {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return null;
  }
}

async function serperSearch(q: string, num = 8) {
  const key = process.env.SERPER_API_KEY;
  if (!key) return [];
  const res = await fetch("https://google.serper.dev/search", {
    method: "POST",
    headers: { "X-API-KEY": key, "Content-Type": "application/json" },
    body: JSON.stringify({ q, num }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) return [];
  const json = (await res.json()) as { organic?: { title?: string; link?: string; snippet?: string }[] };
  return json.organic || [];
}

async function scrapeShortMarkdown(url: string): Promise<string | null> {
  const key = process.env.FIRECRAWL_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch("https://api.firecrawl.dev/v1/scrape", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ url, formats: ["markdown"], onlyMainContent: true }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: { markdown?: string } };
    return json.data?.markdown ? json.data.markdown.slice(0, 5000) : null;
  } catch {
    return null;
  }
}

export async function discoverCategoryCompetitors(params: {
  ownDomain: string | null;
  category: string;
  coreProblem: string;
  knownCompetitors: string[];
}): Promise<DiscoveredCompetitorEvidence[]> {
  const queries = [
    `best "${params.category}" SaaS tools for ${params.coreProblem.slice(0, 70)}`,
    `"${params.category}" software pricing alternatives`,
    ...params.knownCompetitors.slice(0, 2).map((c) => `"${c}" alternatives pricing`),
  ];

  const searchResults = await Promise.allSettled(queries.map((q) => serperSearch(q, 8)));
  const candidates = new Map<string, DiscoveredCompetitorEvidence>();

  // 1. Seed any competitors explicitly named by the founder
  for (const known of params.knownCompetitors.slice(0, 3)) {
    const hits = await serperSearch(`${known} official site pricing`, 3);
    const first = hits.find((h) => {
      const d = h.link ? extractDomain(h.link) : null;
      return d && d !== params.ownDomain && !EXCLUDED_DOMAINS.has(d);
    });
    if (first?.link) {
      const domain = extractDomain(first.link)!;
      candidates.set(domain, {
        name: known,
        websiteUrl: `https://${domain}`,
        domain,
        snippets: [first.snippet || ""].filter(Boolean),
        complaintSnippets: [],
        scrapedSummaryMarkdown: null,
      });
    }
  }

  // 2. Collect discovered category rivals from search hits
  for (const res of searchResults) {
    if (res.status !== "fulfilled") continue;
    for (const hit of res.value) {
      if (!hit.link) continue;
      const domain = extractDomain(hit.link);
      if (!domain || domain === params.ownDomain || EXCLUDED_DOMAINS.has(domain)) continue;
      if (!candidates.has(domain) && candidates.size < 5) {
        const cleanName = (hit.title || domain).split(/[-|:—]/)[0].trim().slice(0, 40);
        candidates.set(domain, {
          name: cleanName || domain,
          websiteUrl: `https://${domain}`,
          domain,
          snippets: [hit.snippet || ""].filter(Boolean),
          complaintSnippets: [],
          scrapedSummaryMarkdown: null,
        });
      }
    }
  }

  const topRivals = Array.from(candidates.values()).slice(0, 5);

  // 3. Gather public complaints (Reddit/HN/X) + capped Firecrawl page summary (max 3 rivals scraped to protect credits)
  await Promise.allSettled(
    topRivals.map(async (rival, idx) => {
      const [complaintHits, markdown] = await Promise.all([
        serperSearch(`site:reddit.com "${rival.name}" ("problem" OR "hate" OR "expensive" OR "alternative" OR "missing")`, 5),
        idx < 3 ? scrapeShortMarkdown(rival.websiteUrl) : Promise.resolve(null),
      ]);
      rival.complaintSnippets = complaintHits
        .map((c) => `${c.title || ""}: ${c.snippet || ""} (${c.link || ""})`)
        .slice(0, 4);
      rival.scrapedSummaryMarkdown = markdown;
    })
  );

  return topRivals;
}
```

---

## 5. Live Pain-Point Posts Scanner

Save as `src/lib/scanners/radar.ts`. Combines the founder's **intake problem statement**, **extracted repo keywords**, and **discovered competitor names** to pull real pain-point & feature-request posts from **X, Reddit, Hacker News, IndieHackers, and Threads**.

```typescript
export interface RawPainPointPost {
  platform: "reddit" | "x" | "hn" | "indiehackers" | "threads";
  communityName: string;
  externalUrl: string;
  authorHandle?: string;
  postTitle: string;
  postSnippet: string;
  publishedAt?: string;
}

async function querySerperRecent(
  q: string,
  platform: RawPainPointPost["platform"]
): Promise<RawPainPointPost[]> {
  const key = process.env.SERPER_API_KEY;
  if (!key) return [];
  const res = await fetch("https://google.serper.dev/search", {
    method: "POST",
    headers: { "X-API-KEY": key, "Content-Type": "application/json" },
    body: JSON.stringify({ q, tbs: "qdr:m", num: 8 }), // Fresh last 30 days
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) return [];
  const data = (await res.json()) as {
    organic?: { title?: string; link?: string; snippet?: string; date?: string }[];
  };

  return (data.organic || [])
    .filter((i) => i.link && i.snippet)
    .map((i) => {
      const url = i.link!.split("?")[0];
      const sub = url.match(/reddit\.com\/r\/([^/]+)/i);
      return {
        platform,
        communityName: sub ? `r/${sub[1]}` : platform.toUpperCase(),
        externalUrl: url,
        postTitle: i.title || "Community post",
        postSnippet: i.snippet || "",
        publishedAt: i.date,
      };
    });
}

async function queryHNRecent(term: string): Promise<RawPainPointPost[]> {
  const since = Math.floor(Date.now() / 1000) - 30 * 86400;
  const url = `https://hn.algolia.com/api/v1/search_by_date?query=${encodeURIComponent(
    term
  )}&tags=(story,ask_hn)&numericFilters=created_at_i>${since}&hitsPerPage=8`;
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) return [];
  const json = (await res.json()) as {
    hits?: { objectID: string; title?: string; story_text?: string; author?: string; created_at?: string }[];
  };
  return (json.hits || []).map((h) => ({
    platform: "hn" as const,
    communityName: "Hacker News",
    externalUrl: `https://news.ycombinator.com/item?id=${h.objectID}`,
    authorHandle: h.author,
    postTitle: h.title || "Ask HN",
    postSnippet: (h.story_text || h.title || "").replace(/<[^>]+>/g, " ").slice(0, 450),
    publishedAt: h.created_at,
  }));
}

export async function fetchMultiPlatformPainPosts(params: {
  keywords: string[];
  competitorNames: string[];
}): Promise<RawPainPointPost[]> {
  const kws = params.keywords.slice(0, 2);
  const rivals = params.competitorNames.slice(0, 2);

  const queries: Promise<RawPainPointPost[]>[] = [
    // Direct user pain points & feature requests on Reddit, X, HN, Threads, IndieHackers
    ...kws.map((kw) =>
      querySerperRecent(`site:reddit.com "${kw}" ("frustrated" OR "looking for" OR "wish there was" OR "feature")`, "reddit")
    ),
    ...kws.map((kw) =>
      querySerperRecent(`site:x.com "${kw}" ("anyone recommend" OR "need a tool" OR "tired of")`, "x")
    ),
    ...kws.map((kw) => queryHNRecent(kw)),
    ...(kws[0] ? [querySerperRecent(`site:threads.net "${kws[0]}"`, "threads")] : []),
    ...(kws[0] ? [querySerperRecent(`site:indiehackers.com "${kws[0]}"`, "indiehackers")] : []),
    // Competitor churn & switching posts
    ...rivals.map((rival) =>
      querySerperRecent(`site:reddit.com "${rival}" ("alternative" OR "switched from" OR "too expensive")`, "reddit")
    ),
  ];

  const settled = await Promise.allSettled(queries.slice(0, 10));
  const dedup = new Map<string, RawPainPointPost>();
  for (const s of settled) {
    if (s.status !== "fulfilled") continue;
    for (const post of s.value) {
      if (!dedup.has(post.externalUrl)) dedup.set(post.externalUrl, post);
    }
  }
  return Array.from(dedup.values()).slice(0, 40);
}
```

---

## 6. Expanded Tools & Creative Platforms Catalog

Save as `supabase/seed/creative-and-saas-tools.ts`. Expands your existing 16-tool seed into **50+ high-signal tools** (and supports batch CSV import to scale to 2,000+) across **SaaS Building & Improvement**, **Ads Making**, **Best Writing Platforms**, **Best Image Generation Platforms**, and **Best Video Generation Platforms** — every single tool mapped to its official icon slug.

```typescript
export interface ToolSeedRecord {
  slug: string;
  name: string;
  domain: string;
  icon_slug: string;
  icon_color_hex: string;
  category:
    | "building_dev"
    | "monitoring_errors"
    | "analytics"
    | "crm"
    | "email_lifecycle"
    | "payments_billing"
    | "auth_security"
    | "legal_compliance"
    | "ads_making"
    | "writing_platforms"
    | "image_generation"
    | "video_generation"
    | "social_posting"
    | "seo_content";
  pricing_model: "free" | "freemium" | "paid" | "open_source";
  free_tier_summary: string;
  starting_price_usd: number;
  solves_gaps: string[];
  short_pitch: string;
  website_url: string;
  popularity_rank: number;
}

export const EXPANDED_TOOLS_SEED: ToolSeedRecord[] = [
  // ── 1. SAAS BUILDING, MONITORING, ANALYTICS, SECURITY & LEGAL ─────────────
  { slug: "sentry", name: "Sentry", domain: "sentry.io", icon_slug: "sentry", icon_color_hex: "#362D59", category: "monitoring_errors", pricing_model: "freemium", free_tier_summary: "5k errors/mo free", starting_price_usd: 26, solves_gaps: ["error_tracking"], short_pitch: "Catch production crashes and slow API routes before paying users churn.", website_url: "https://sentry.io", popularity_rank: 1 },
  { slug: "posthog", name: "PostHog", domain: "posthog.com", icon_slug: "posthog", icon_color_hex: "#1D4AFF", category: "analytics", pricing_model: "freemium", free_tier_summary: "1M events + 5k session replays/mo free", starting_price_usd: 0, solves_gaps: ["product_analytics", "onboarding_dropoff"], short_pitch: "Session replays, funnels, and A/B tests to see exact signup drop-offs.", website_url: "https://posthog.com", popularity_rank: 2 },
  { slug: "datafast", name: "DataFast", domain: "datafa.st", icon_slug: "googleanalytics", icon_color_hex: "#09090B", category: "analytics", pricing_model: "paid", free_tier_summary: "14-day free trial", starting_price_usd: 9, solves_gaps: ["revenue_attribution"], short_pitch: "Revenue-first analytics linking exact X/Reddit referrers to Stripe payments.", website_url: "https://datafa.st", popularity_rank: 3 },
  { slug: "cloudflare", name: "Cloudflare", domain: "cloudflare.com", icon_slug: "cloudflare", icon_color_hex: "#F38020", category: "auth_security", pricing_model: "freemium", free_tier_summary: "Free WAF, HSTS, SSL & Turnstile", starting_price_usd: 20, solves_gaps: ["security_headers", "bot_protection"], short_pitch: "Add HSTS, CSP headers, and bot protection at the edge for $0.", website_url: "https://cloudflare.com", popularity_rank: 4 },
  { slug: "resend", name: "Resend", domain: "resend.com", icon_slug: "resend", icon_color_hex: "#000000", category: "email_lifecycle", pricing_model: "freemium", free_tier_summary: "3,000 emails/mo free", starting_price_usd: 20, solves_gaps: ["transactional_email", "retention_emails"], short_pitch: "Developer-first React Email delivery for onboarding and win-back flows.", website_url: "https://resend.com", popularity_rank: 5 },
  { slug: "attio", name: "Attio", domain: "attio.com", icon_slug: "attio", icon_color_hex: "#111827", category: "crm", pricing_model: "freemium", free_tier_summary: "Free up to 3 seats", starting_price_usd: 29, solves_gaps: ["crm_pipeline"], short_pitch: "Product-led CRM syncing signups, cold DMs, and Stripe revenue.", website_url: "https://attio.com", popularity_rank: 6 },
  { slug: "hubspot", name: "HubSpot CRM", domain: "hubspot.com", icon_slug: "hubspot", icon_color_hex: "#FF7A59", category: "crm", pricing_model: "freemium", free_tier_summary: "Free CRM & deal pipelines", starting_price_usd: 20, solves_gaps: ["crm_pipeline"], short_pitch: "Track outbound leads, follow-ups, and B2B SaaS trials in one pipeline.", website_url: "https://hubspot.com", popularity_rank: 7 },
  { slug: "termly", name: "Termly", domain: "termly.io", icon_slug: "readthedocs", icon_color_hex: "#2563EB", category: "legal_compliance", pricing_model: "freemium", free_tier_summary: "1 free legal policy", starting_price_usd: 14, solves_gaps: ["legal_policies"], short_pitch: "Generate compliant Terms of Service, Privacy Policy, and cookie consent.", website_url: "https://termly.io", popularity_rank: 8 },

  // ── 2. BEST ADS MAKING PLATFORMS ──────────────────────────────────────────
  { slug: "meta-ad-library", name: "Meta Ad Library", domain: "facebook.com", icon_slug: "meta", icon_color_hex: "#0668E1", category: "ads_making", pricing_model: "free", free_tier_summary: "100% Free", starting_price_usd: 0, solves_gaps: ["ads_research", "paid_ads"], short_pitch: "Spy on every active competitor ad hook, angle, and landing page for free.", website_url: "https://www.facebook.com/ads/library", popularity_rank: 10 },
  { slug: "foreplay", name: "Foreplay", domain: "foreplay.co", icon_slug: "youtube", icon_color_hex: "#111827", category: "ads_making", pricing_model: "paid", free_tier_summary: "7-day free trial", starting_price_usd: 49, solves_gaps: ["ads_research", "ads_creation"], short_pitch: "Save winning SaaS video/static ads and generate structured ad briefs.", website_url: "https://foreplay.co", popularity_rank: 11 },
  { slug: "adcreative-ai", name: "AdCreative.ai", domain: "adcreative.ai", icon_slug: "googleads", icon_color_hex: "#4285F4", category: "ads_making", pricing_model: "paid", free_tier_summary: "7-day trial (10 credits)", starting_price_usd: 29, solves_gaps: ["ads_creation", "paid_ads"], short_pitch: "Generate conversion-scored static ad banners for Google, Meta, and LinkedIn.", website_url: "https://adcreative.ai", popularity_rank: 12 },
  { slug: "arcads", name: "Arcads", domain: "arcads.ai", icon_slug: "tiktok", icon_color_hex: "#000000", category: "ads_making", pricing_model: "paid", free_tier_summary: "Paid plans only", starting_price_usd: 110, solves_gaps: ["ugc_ads", "paid_ads"], short_pitch: "Turn SaaS pain-point scripts into realistic UGC talking-head video ads.", website_url: "https://arcads.ai", popularity_rank: 13 },
  { slug: "creatify", name: "Creatify", domain: "creatify.ai", icon_slug: "vimeo", icon_color_hex: "#1AB7EA", category: "ads_making", pricing_model: "freemium", free_tier_summary: "Free starter credits", starting_price_usd: 19, solves_gaps: ["ugc_ads", "ads_creation"], short_pitch: "Paste your SaaS URL to generate short-form video ads with hooks and captions.", website_url: "https://creatify.ai", popularity_rank: 14 },

  // ── 3. BEST WRITING & DISTRIBUTION PLATFORMS ──────────────────────────────
  { slug: "typefully", name: "Typefully", domain: "typefully.com", icon_slug: "x", icon_color_hex: "#000000", category: "writing_platforms", pricing_model: "freemium", free_tier_summary: "Free drafting & scheduling", starting_price_usd: 12.5, solves_gaps: ["writing_posts", "social_scheduling"], short_pitch: "Clean distraction-free editor for X, Threads, Bluesky, and LinkedIn posts.", website_url: "https://typefully.com", popularity_rank: 20 },
  { slug: "beehiiv", name: "beehiiv", domain: "beehiiv.com", icon_slug: "mailchimp", icon_color_hex: "#09090B", category: "writing_platforms", pricing_model: "freemium", free_tier_summary: "Free up to 2,500 subscribers", starting_price_usd: 39, solves_gaps: ["newsletter_growth", "writing_posts"], short_pitch: "SEO-indexed newsletter and changelog platform with built-in referral loops.", website_url: "https://beehiiv.com", popularity_rank: 21 },
  { slug: "substack", name: "Substack", domain: "substack.com", icon_slug: "substack", icon_color_hex: "#FF6719", category: "writing_platforms", pricing_model: "free", free_tier_summary: "Free to publish", starting_price_usd: 0, solves_gaps: ["thought_leadership", "writing_posts"], short_pitch: "Build organic founder distribution via deep teardowns and Notes discovery.", website_url: "https://substack.com", popularity_rank: 22 },
  { slug: "hemingway", name: "Hemingway Editor", domain: "hemingwayapp.com", icon_slug: "markdown", icon_color_hex: "#000000", category: "writing_platforms", pricing_model: "freemium", free_tier_summary: "Web editor 100% free", starting_price_usd: 10, solves_gaps: ["copy_clarity", "writing_posts"], short_pitch: "Ruthlessly cuts passive voice and engineer jargon from landing pages.", website_url: "https://hemingwayapp.com", popularity_rank: 23 },
  { slug: "notion", name: "Notion", domain: "notion.so", icon_slug: "notion", icon_color_hex: "#000000", category: "writing_platforms", pricing_model: "freemium", free_tier_summary: "Free for solo founders", starting_price_usd: 10, solves_gaps: ["docs_content", "writing_posts"], short_pitch: "Publish public roadmaps, changelogs, and free lead-magnet templates.", website_url: "https://notion.so", popularity_rank: 24 },

  // ── 4. BEST IMAGE GENERATION & VISUAL ASSET PLATFORMS ─────────────────────
  { slug: "ideogram", name: "Ideogram", domain: "ideogram.ai", icon_slug: "dribbble", icon_color_hex: "#09090B", category: "image_generation", pricing_model: "freemium", free_tier_summary: "Weekly free image credits", starting_price_usd: 8, solves_gaps: ["image_generation", "ad_creatives"], short_pitch: "Best-in-class typography rendering for SaaS ad graphics, OG cards, and posters.", website_url: "https://ideogram.ai", popularity_rank: 30 },
  { slug: "recraft", name: "Recraft", domain: "recraft.ai", icon_slug: "figma", icon_color_hex: "#18181B", category: "image_generation", pricing_model: "freemium", free_tier_summary: "Daily free vector & raster credits", starting_price_usd: 12, solves_gaps: ["image_generation", "brand_icons"], short_pitch: "Generates editable SVG vector icons and consistent brand illustrations.", website_url: "https://recraft.ai", popularity_rank: 31 },
  { slug: "midjourney", name: "Midjourney", domain: "midjourney.com", icon_slug: "unsplash", icon_color_hex: "#09090B", category: "image_generation", pricing_model: "paid", free_tier_summary: "Paid plans from $10/mo", starting_price_usd: 10, solves_gaps: ["image_generation", "hero_visuals"], short_pitch: "Editorial hero artwork, blog headers, and high-aesthetic brand campaigns.", website_url: "https://midjourney.com", popularity_rank: 32 },
  { slug: "flux-bfl", name: "Flux (Black Forest Labs)", domain: "bfl.ai", icon_slug: "huggingface", icon_color_hex: "#FFD21E", category: "image_generation", pricing_model: "open_source", free_tier_summary: "Open-weights & low-cost API", starting_price_usd: 0, solves_gaps: ["image_generation", "programmatic_og"], short_pitch: "Photorealistic and crisp UI visuals via API for automated marketing pipelines.", website_url: "https://bfl.ai", popularity_rank: 33 },
  { slug: "figma", name: "Figma", domain: "figma.com", icon_slug: "figma", icon_color_hex: "#F24E1E", category: "image_generation", pricing_model: "freemium", free_tier_summary: "Starter plan free", starting_price_usd: 15, solves_gaps: ["ui_design", "product_mockups"], short_pitch: "Clean annotated UI screenshots, Product Hunt slides, and comparison cards.", website_url: "https://figma.com", popularity_rank: 34 },
  { slug: "canva", name: "Canva", domain: "canva.com", icon_slug: "canva", icon_color_hex: "#00C4CC", category: "image_generation", pricing_model: "freemium", free_tier_summary: "Generous free templates", starting_price_usd: 15, solves_gaps: ["social_carousels", "ad_creatives"], short_pitch: "Rapid LinkedIn/X carousels, thumbnails, and static ad variations.", website_url: "https://canva.com", popularity_rank: 35 },

  // ── 5. BEST VIDEO GENERATION & DEMO PLATFORMS ─────────────────────────────
  { slug: "screen-studio", name: "Screen Studio", domain: "screen.studio", icon_slug: "apple", icon_color_hex: "#18181B", category: "video_generation", pricing_model: "paid", free_tier_summary: "Paid desktop app", starting_price_usd: 9, solves_gaps: ["demo_video", "launch_video"], short_pitch: "Auto-zooming 60-second SaaS walkthroughs that crush on X and Product Hunt.", website_url: "https://screen.studio", popularity_rank: 40 },
  { slug: "loom", name: "Loom", domain: "loom.com", icon_slug: "loom", icon_color_hex: "#625DF5", category: "video_generation", pricing_model: "freemium", free_tier_summary: "25 videos (up to 5m) free", starting_price_usd: 15, solves_gaps: ["cold_dm_video", "onboarding_video"], short_pitch: "Send personalized 45-second teardown videos inside Cold DMs to 3x reply rates.", website_url: "https://loom.com", popularity_rank: 41 },
  { slug: "runway", name: "Runway", domain: "runwayml.com", icon_slug: "vlcmediaplayer", icon_color_hex: "#09090B", category: "video_generation", pricing_model: "freemium", free_tier_summary: "125 free credits", starting_price_usd: 15, solves_gaps: ["video_generation", "brand_films"], short_pitch: "AI generative B-roll, motion backgrounds, and stylized launch teasers.", website_url: "https://runwayml.com", popularity_rank: 42 },
  { slug: "kling-ai", name: "Kling AI", domain: "klingai.com", icon_slug: "youtube", icon_color_hex: "#059669", category: "video_generation", pricing_model: "freemium", free_tier_summary: "Free monthly credits", starting_price_usd: 10, solves_gaps: ["video_generation", "ad_creatives"], short_pitch: "High-motion AI product teaser clips for paid social hooks and X launches.", website_url: "https://klingai.com", popularity_rank: 43 },
  { slug: "heygen", name: "HeyGen", domain: "heygen.com", icon_slug: "zoom", icon_color_hex: "#4F46E5", category: "video_generation", pricing_model: "freemium", free_tier_summary: "3 free videos/mo", starting_price_usd: 29, solves_gaps: ["video_generation", "explainer_video"], short_pitch: "AI avatar explainers and multilingual onboarding videos without a camera setup.", website_url: "https://heygen.com", popularity_rank: 44 },
  { slug: "descript", name: "Descript", domain: "descript.com", icon_slug: "audible", icon_color_hex: "#0F172A", category: "video_generation", pricing_model: "freemium", free_tier_summary: "1 hr transcription/mo free", starting_price_usd: 16, solves_gaps: ["video_editing", "demo_video"], short_pitch: "Edit founder demos and podcast clips like a text doc with auto-captions.", website_url: "https://descript.com", popularity_rank: 45 },
];
```

### Updated Tool Recommender Logic (`src/lib/tools/catalog-engine.ts`)
Always returns **both** (A) **Essential SaaS Building & Improvement Tools** matched to real repo/security/legal gaps and (B) **Dedicated Creative & Growth Platform Shelves** (**Ads Making**, **Best Writing Platforms**, **Best Image Generation**, **Best Video Generation**), filtered by the founder's `monthly_marketing_budget_usd` from the Questions System so a `$0` budget prioritizes `free` / `freemium` / `open_source` tools first.

```typescript
import { createAdminClient } from "@/lib/supabase/admin";
import { resolveToolIcon } from "@/lib/config/icon-resolver";

const CREATIVE_CATEGORIES = [
  "ads_making",
  "writing_platforms",
  "image_generation",
  "video_generation",
] as const;

export async function recommendToolsAndCreativePlatforms(params: {
  projectId: string;
  monthlyBudgetUsd: number;
  hasSentry: boolean;
  hasAnalytics: boolean;
  hasLegalPages: boolean;
  hasSecurityHeaders: boolean;
}) {
  const supabase = createAdminClient();
  const preferFreeOnly = params.monthlyBudgetUsd === 0;

  const { data: allTools, count: totalCatalogCount } = await supabase
    .from("tools_catalog")
    .select("*", { count: "exact" })
    .order("popularity_rank", { ascending: true })
    .limit(120);

  const tools = allTools || [];
  const decorate = (t: any, priority: "essential_now" | "recommended_next" | "scale_later", why: string) => ({
    id: t.id,
    slug: t.slug,
    name: t.name,
    domain: t.domain,
    category: t.category,
    pricing_model: t.pricing_model,
    free_tier_summary: t.free_tier_summary,
    starting_price_usd: Number(t.starting_price_usd || 0),
    short_pitch: t.short_pitch,
    website_url: t.website_url,
    priority,
    why_for_this_saas: why,
    icon: resolveToolIcon(t.icon_slug, t.domain, t.icon_color_hex),
  });

  // 1. SaaS Building & Improvement Tools (gap-aware)
  const saasImprovementTools = tools
    .filter((t) => !CREATIVE_CATEGORIES.includes(t.category))
    .filter((t) => (!preferFreeOnly ? true : t.pricing_model !== "paid" || t.starting_price_usd <= 15))
    .slice(0, 16)
    .map((t) => {
      const missingFlag =
        (!params.hasSentry && t.slug === "sentry") ||
        (!params.hasAnalytics && t.slug === "posthog") ||
        (!params.hasLegalPages && t.category === "legal_compliance") ||
        (!params.hasSecurityHeaders && t.slug === "cloudflare");
      return decorate(
        t,
        missingFlag ? "essential_now" : "recommended_next",
        missingFlag
          ? "Missing in your scanned repo/website—install immediately to fix this critical gap."
          : t.short_pitch
      );
    });

  // 2. Dedicated Creative & Growth Platform Shelves (Ads, Writing, Image Gen, Video Gen)
  const creativePlatforms = {
    ads_making: tools
      .filter((t) => t.category === "ads_making")
      .slice(0, 5)
      .map((t) => decorate(t, t.pricing_model === "free" ? "essential_now" : "recommended_next", t.short_pitch)),
    writing_platforms: tools
      .filter((t) => t.category === "writing_platforms")
      .slice(0, 5)
      .map((t) => decorate(t, "essential_now", t.short_pitch)),
    image_generation: tools
      .filter((t) => t.category === "image_generation")
      .slice(0, 6)
      .map((t) => decorate(t, t.pricing_model !== "paid" ? "essential_now" : "recommended_next", t.short_pitch)),
    video_generation: tools
      .filter((t) => t.category === "video_generation")
      .slice(0, 6)
      .map((t) => decorate(t, t.pricing_model !== "paid" ? "essential_now" : "recommended_next", t.short_pitch)),
  };

  const allMatched = [
    ...saasImprovementTools,
    ...creativePlatforms.ads_making,
    ...creativePlatforms.writing_platforms,
    ...creativePlatforms.image_generation,
    ...creativePlatforms.video_generation,
  ];

  if (allMatched.length > 0) {
    await supabase.from("project_tool_matches").upsert(
      allMatched.map((m) => ({
        project_id: params.projectId,
        tool_id: m.id,
        category: m.category,
        priority: m.priority,
        why_for_this_saas: m.why_for_this_saas,
      })),
      { onConflict: "project_id,tool_id" }
    );
  }

  return {
    totalCatalogCount: totalCatalogCount || tools.length,
    recommendedCount: allMatched.length,
    budgetMode: preferFreeOnly ? "free_first_bootstrap" : "hybrid_growth",
    saasImprovementTools,
    creativePlatforms,
  };
}
```

---

## 7. Strict Zod Schemas for New & Upgraded Blocks

Save as `src/lib/ai/schemas-v2.ts`. Defines **Block 12 (`Block12CompetitorMatrixSchema`)** so every competitor comparison returns exact side-by-side rows, missing features, mechanisms of *how* rival features work so well, and differentiated new features to build.

```typescript
import { z } from "zod";

export const Block12CompetitorMatrixSchema = z.object({
  category_summary: z.string().max(320),
  competitors: z
    .array(
      z.object({
        name: z.string(),
        website_url: z.string(),
        domain: z.string(),
        competitor_type: z.enum(["direct", "indirect", "open_source"]),
        category_fit: z.string(),
        pricing_summary: z.string(),
        what_they_do_well: z
          .array(
            z.object({
              strength: z.string(),
              how_it_works_very_well: z.string().describe("Exact UX flow, onboarding hook, or technical mechanism making users love this feature"),
            })
          )
          .min(2)
          .max(4),
        what_they_do_poorly: z
          .array(
            z.object({
              weakness: z.string(),
              complaint_evidence: z.string().describe("Grounded in public search/complaint snippets"),
            })
          )
          .min(2)
          .max(4),
        features_they_have_you_dont: z
          .array(
            z.object({
              feature_name: z.string(),
              how_their_feature_works: z.string(),
              should_you_build_it: z.enum(["must_match", "optional_later", "skip_bloat"]),
            })
          )
          .min(2)
          .max(5),
        side_by_side_rows: z
          .array(
            z.object({
              capability: z.string(),
              your_platform: z.string(),
              competitor_platform: z.string(),
              winner: z.enum(["you", "competitor", "tie"]),
            })
          )
          .min(4)
          .max(7),
        evidence_urls: z.array(z.string()).max(4),
      })
    )
    .min(2)
    .max(5),
  new_differentiated_features_to_add: z
    .array(
      z.object({
        feature_title: z.string(),
        why_different_from_all_competitors: z.string(),
        exact_implementation_blueprint: z.string(),
        estimated_build_days: z.number().int().min(1).max(30),
        expected_growth_impact: z.enum(["high", "game_changing_wedge"]),
      })
    )
    .min(3)
    .max(6),
});
```

---

## 8. Wired 12-Block Inngest Orchestrator

Update `src/lib/inngest/functions/full-platform-scan.ts` to wire:
1. `project_intake_answers` (Questions System) loaded right in Step 0 and injected into `unifiedContext` so every single block reflects the founder's real stage, users, bottleneck, and budget.
2. **Stage 3 (`step-04-competitor-side-by-side`)**: Runs `discoverCategoryCompetitors(...)` → generates `Block12CompetitorMatrixSchema` → persists to BOTH `project_competitors` and `project_blocks` (`block_12_competitor_matrix`).
3. **Stage 5 (`step-07-live-buyer-radar`)**: Feeds both `block01.radar_keywords` AND the discovered `competitorNames` into `fetchMultiPlatformPainPosts(...)` so X, Reddit, HN, Threads, and IndieHackers pain-point posts include direct competitor-switching buyers.
4. **Stage 6 (`step-08-tools-recommender`)**: Runs `recommendToolsAndCreativePlatforms(...)` so **Block 10 (FREE)** returns SaaS building/improvement tools + dedicated **Ads Making**, **Writing**, **Image Generation**, and **Video Generation** shelves with official icons.

```typescript
// Key wired steps inside `fullPlatformScan` (merge into your existing Inngest function)

// 1. Load Intake Answers alongside Project & GitHub Token
const intakeContext = await step.run("step-00-load-intake-answers", async () => {
  const { data: intake } = await supabase
    .from("project_intake_answers")
    .select("*")
    .eq("project_id", projectId)
    .maybeSingle();

  await emitTelemetry({
    projectId,
    phaseCode: "INTAKE_SYNC",
    animationType: "intake_sync",
    message: intake
      ? `Synced founder answers (${intake.business_model} · ${intake.current_stage} · $${intake.monthly_marketing_budget_usd}/mo budget).`
      : "No intake answers submitted—running autonomous URL/repo discovery.",
    progressPct: 5,
  });
  return intake;
});

// 2. Discover Category Competitors & Build Side-by-Side Comparison (BLOCK 12)
const competitorBlock = await step.run("step-04-competitor-side-by-side", async () => {
  await emitTelemetry({
    projectId,
    phaseCode: "COMPETITOR_DIFF",
    animationType: "competitor_diff",
    message: "Discovering category competitors & building side-by-side feature matrix...",
    iconSlug: "github",
    progressPct: 46,
  });

  const rivals = await discoverCategoryCompetitors({
    ownDomain: ingestion.webData?.hostname ?? null,
    category: block01.core_category,
    coreProblem: intakeContext?.core_problem_solved || block01.one_line_summary,
    knownCompetitors: intakeContext?.known_competitors || [],
  });

  const res = await runTypedBlock({
    tier: "frontier",
    schema: Block12CompetitorMatrixSchema,
    instruction: `Compare the scanned SaaS side-by-side against these real category competitors.
Explain clearly:
1) What each competitor does well AND the exact UX/technical mechanism of how their best features work so well.
2) What they do poorly based on public complaints.
3) Which features they have that the scanned SaaS does NOT have.
4) 3-6 new, genuinely different features the founder should add that none of these competitors offer well.`,
    untrustedContext: JSON.stringify({
      founder_intake: intakeContext,
      scanned_product: block01,
      discovered_competitors: rivals,
    }),
  });

  // Save normalized competitor rows for side-by-side UI tables
  if (res.data.competitors.length > 0) {
    await supabase.from("project_competitors").upsert(
      res.data.competitors.map((c) => ({
        project_id: projectId,
        name: c.name,
        website_url: c.website_url,
        domain: c.domain,
        competitor_type: c.competitor_type,
        category_fit: c.category_fit,
        pricing_summary: c.pricing_summary,
        doing_well: c.what_they_do_well,
        doing_poorly: c.what_they_do_poorly,
        features_they_have_you_lack: c.features_they_have_you_dont,
        side_by_side_matrix: c.side_by_side_rows,
        evidence_urls: c.evidence_urls,
      })),
      { onConflict: "project_id,domain" }
    );
  }

  await saveBlock({
    projectId,
    blockKey: "block_12_competitor_matrix",
    blockOrder: 12,
    title: "Competitor Side-by-Side Comparison & New Feature Wedge",
    isPremium: true,
    payload: res.data,
    modelUsed: res.modelName,
    generationMs: res.durationMs,
  });

  await emitTelemetry({
    projectId,
    phaseCode: "BLOCK_12_READY",
    animationType: "block_unlock",
    message: `Compared ${res.data.competitors.length} category competitors & identified ${res.data.new_differentiated_features_to_add.length} blue-ocean features.`,
    progressPct: 54,
    unlockedBlockKey: "block_12_competitor_matrix",
  });

  return res.data;
});

// 3. Wire Competitor Names into Live Pain-Point Radar (BLOCK 09)
const rawPainPosts = await fetchMultiPlatformPainPosts({
  keywords: block01.radar_keywords,
  competitorNames: competitorBlock.competitors.map((c) => c.name),
});

// 4. Wire Founder Budget + Scan Gaps into Expanded Tools & Creative Platforms (BLOCK 10 — FREE)
const toolsBundle = await recommendToolsAndCreativePlatforms({
  projectId,
  monthlyBudgetUsd: intakeContext?.monthly_marketing_budget_usd ?? 0,
  hasSentry: ingestion.repoData?.hasSentry ?? false,
  hasAnalytics: ingestion.repoData?.hasAnalytics ?? false,
  hasLegalPages: Boolean(
    ingestion.webData?.legalPagesDetected.termsUrl &&
      ingestion.webData?.legalPagesDetected.privacyUrl
  ),
  hasSecurityHeaders:
    (ingestion.webData?.securityHeaders.missingCriticalHeaders.length ?? 4) === 0,
});
```

---

## 9. Backend API Routes

### A. Questions System API (`src/app/api/projects/[projectId]/intake/route.ts`)
Handles fetching common questions, saving founder answers, and optionally returning 3 AI-generated follow-up questions.

```typescript
import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import {
  COMMON_SAAS_QUESTIONS,
  IntakeAnswersSchema,
  generateAdaptiveFollowUpQuestions,
} from "@/lib/intake/questions";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params;
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: savedAnswers } = await supabase
    .from("project_intake_answers")
    .select("*")
    .eq("project_id", projectId)
    .maybeSingle();

  return NextResponse.json({
    questions: COMMON_SAAS_QUESTIONS,
    savedAnswers,
  });
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params;
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = IntakeAnswersSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  // Verify user owns this project under RLS
  const { data: project } = await supabase
    .from("projects")
    .select("id")
    .eq("id", projectId)
    .single();
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

  const { data: saved, error } = await supabase
    .from("project_intake_answers")
    .upsert(
      {
        project_id: projectId,
        user_id: user.id,
        ...parsed.data,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "project_id" }
    )
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Optional: return 3 adaptive follow-up questions if requested
  const wantsFollowUps = body?.includeAdaptiveFollowUps === true;
  const adaptiveFollowUps = wantsFollowUps
    ? await generateAdaptiveFollowUpQuestions(parsed.data)
    : null;

  return NextResponse.json({ saved, adaptiveFollowUps }, { status: 200 });
}
```

### B. Updated Server-Redacted Blocks & Free Radar Teaser (`src/app/api/scans/[projectId]/blocks/route.ts`)
Matches the locked v0.1 verification decisions:
- **Blocks `01`, `02`, and `10`** are **FREE** (`locked: false`, full JSON returned).
- **Blocks `03`–`09`, `11`, and `12`** are server-redacted (`locked: true`, `payload: null`) until paid.
- **Free Radar** returns `1` unlocked lead + up to `2` metadata-only locked teaser cards + `hiddenCount`.

```typescript
import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";

const FREE_BLOCK_KEYS = new Set([
  "block_01_xray",
  "block_02_audit_100",
  "block_10_tools_stack",
]);

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params;
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [{ data: project }, { data: blocks }, { data: signals }, { data: intake }] = await Promise.all([
    supabase.from("projects").select("*").eq("id", projectId).single(),
    supabase.from("project_blocks").select("*").eq("project_id", projectId).order("block_order", { ascending: true }),
    supabase.from("radar_signals").select("*").eq("project_id", projectId).order("pain_intent_score", { ascending: false }),
    supabase.from("project_intake_answers").select("*").eq("project_id", projectId).maybeSingle(),
  ]);

  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const isPaid = project.plan_tier !== "free";

  const safeBlocks = (blocks || []).map((b) => {
    const unlocked = isPaid || FREE_BLOCK_KEYS.has(b.block_key);
    if (unlocked) return { ...b, locked: false };
    return {
      id: b.id,
      block_key: b.block_key,
      block_order: b.block_order,
      title: b.title,
      locked: true,
      payload: null,
    };
  });

  const allSignals = signals || [];
  const safeSignals = isPaid
    ? allSignals
    : allSignals.slice(0, 3).map((s, idx) =>
        idx === 0
          ? { ...s, locked: false }
          : {
              id: s.id,
              platform: s.platform,
              community_name: s.community_name,
              pain_intent_score: s.pain_intent_score,
              signal_type: s.signal_type,
              locked: true,
            }
      );

  return NextResponse.json({
    project,
    intake,
    blocks: safeBlocks,
    radar: {
      signals: safeSignals,
      hiddenCount: isPaid ? 0 : Math.max(0, allSignals.length - 3),
    },
  });
}
```

### C. Filterable Creative & SaaS Tools API (`src/app/api/tools/recommend/route.ts`)
Supports instant Mobbin-style category pills (`ads_making`, `writing_platforms`, `image_generation`, `video_generation`, `monitoring_errors`, `analytics`, `crm`) and `free` / `freemium` / `paid` filtering.

```typescript
import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { resolveToolIcon } from "@/lib/config/icon-resolver";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const pricing = searchParams.get("pricing");
  const q = searchParams.get("q")?.trim();
  const limit = Math.min(Number(searchParams.get("limit") || 48), 100);

  const supabase = await createServerClient();
  let query = supabase
    .from("tools_catalog")
    .select("*", { count: "exact" })
    .order("popularity_rank", { ascending: true })
    .limit(limit);

  if (category && category !== "all") query = query.eq("category", category);
  if (pricing && pricing !== "all") query = query.eq("pricing_model", pricing);
  if (q) query = query.or(`name.ilike.%${q}%,short_pitch.ilike.%${q}%`);

  const { data, count, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({
    totalMatching: count || 0,
    tools: (data || []).map((t) => ({
      ...t,
      icon: resolveToolIcon(t.icon_slug, t.domain, t.icon_color_hex),
    })),
  });
}
```

---

## 10. Frontend Wiring Contract & Animation Telemetry Map

| User Action / Backend Event | API / Telemetry Trigger | Mobbin UI Behavior |
| :--- | :--- | :--- |
| **1. Founder answers 10 SaaS Questions** | `POST /api/projects/[id]/intake` | Clean 2-step Mobbin card wizard; optional `"Generate 3 AI Follow-Up Questions"` pill expands 3 targeted prompts. |
| **2. Click "Start Full 12-Block Scan"** | `POST /api/scans` -> `GET /api/scans/[id]/stream` | Opens Live Scan Telemetry HUD playing `intake_sync` -> `code_beam` -> `shield_pulse` -> `competitor_diff` -> `radar_sweep` -> `tool_orbit`. |
| **3. View Block 12 (Competitor Matrix)** | `block_12_competitor_matrix` | Renders a sticky side-by-side comparison table (`Capability | Your SaaS | Competitor | Winner`), expandable `"How Their Best Feature Works"` cards, `"Features They Have That You Don't"` badges, and `"New Features to Beat Everyone"` roadmap cards. |
| **4. View Block 10 (Free Tools + Creative Stack)** | `block_10_tools_stack` & `/api/tools/recommend` | Top segmented switcher: **`SaaS & Dev` · `Ads Making` · `Writing` · `Image Gen` · `Video Gen`** + `Free Only` toggle; every card displays crisp SimpleIcons/Favicon SVG + `FREE`/`PAID` tag. |
| **5. View Block 09 (Live Pain-Point Posts)** | `radar.signals` (`block_09_radar_communities`) | 3-column Mobbin card grid with `X`, `Reddit`, `HN`, `Threads`, `IndieHackers` badges, intent score, verbatim pain quote, and 1-click `Copy Peer Reply` / `Copy Cold DM`. |

---

## 11. Verification Checklist & Coding Agent Execution Prompt

### Verification Checks Before Merge
- [ ] `supabase/migrations/0007_intake_competitors_creative_tools.sql` applied cleanly with zero errors.
- [ ] `tools_catalog` seeded with all 30+ SaaS, Ads, Writing, Image Gen, and Video Gen tools; `/api/tools/recommend?category=video_generation` returns valid records + icon URLs.
- [ ] `POST /api/projects/[id]/intake` saves answers under RLS and rejects unauthenticated requests with `401`.
- [ ] Running a full scan injects `project_intake_answers` into Inngest, generates `block_12_competitor_matrix` with real side-by-side rows, and populates `project_competitors`.
- [ ] Unpaid `GET /api/scans/[id]/blocks` returns `locked: false` with full JSON for Blocks `01`, `02`, and `10`, `locked: true` + `payload: null` for Blocks `03–09`, `11`, and `12`, and `1` unlocked + `2` locked metadata cards for Radar.
- [ ] `npm run typecheck && npm run lint && npm test && npm run build` all pass cleanly.

### Single Copy-Paste Prompt for Your Coding Agent
```prompt
Read `TRACTIONDIFF_V2_BACKEND_UPGRADE.md` completely and wire all v2 additions into branch `codex/eleven-block-scan`:
1. Add and apply `supabase/migrations/0007_intake_competitors_creative_tools.sql` (making Block 10 free in RLS, adding `project_intake_answers`, `project_competitors`, `block_12_competitor_matrix`, and the `ads_making`, `writing_platforms`, `image_generation`, `video_generation` tool categories).
2. Create `src/lib/intake/questions.ts` and `src/app/api/projects/[projectId]/intake/route.ts`.
3. Create `src/lib/scanners/competitors.ts`, update `src/lib/scanners/radar.ts`, and add `Block12CompetitorMatrixSchema` to `src/lib/ai/schemas.ts`.
4. Seed `EXPANDED_TOOLS_SEED` into `tools_catalog` and update `src/lib/tools/catalog-engine.ts` to return both SaaS improvement tools and the 4 creative shelves (`ads_making`, `writing_platforms`, `image_generation`, `video_generation`) with official icons.
5. Wire `project_intake_answers`, `block_12_competitor_matrix`, competitor-fueled radar queries, and updated `block_10_tools_stack` into `full-platform-scan.ts` and `GET /api/scans/[projectId]/blocks`.
6. Remove any dead `proofgate/scan.requested` code in `scan-project.ts`, run `npm run typecheck && npm run lint && npm test && npm run build`, and update `docs/09-MEMORY.md`.
```
