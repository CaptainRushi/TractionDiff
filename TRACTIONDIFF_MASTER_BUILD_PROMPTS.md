# TractionDiff — Master Full-Stack Feature Build Guide & Deep AI Coding Agent Prompts

> **Platform:** TractionDiff (`tractiondiff.dev`)  
> **Format:** Single-file master engineering & prompt specification covering **every backend engine, database migration, AI pipeline, real-time animation bus, Mobbin-inspired frontend component, paywall/billing system, and verification gate**.  
> **How to Use:** Save this file to your repository root (e.g., `docs/MASTER_BUILD_PROMPTS.md`). Feed **Prompt 00** first to lock in rules and tokens, then execute **Prompts 01 through 14** sequentially in **Claude Code**, **Cursor Composer**, **Codex**, or **Windsurf**. Run the verification check at the end of each prompt and commit before moving to the next.

---

## Master Feature Index (All 14 Build Prompts)

| Prompt | Layer | What It Builds |
| :---: | :--- | :--- |
| **00** | Rules & Architecture | Global `AGENTS.md`, hard cost caps (`limits.ts`), banned jargon list, design tokens, and clean-repo guardrails |
| **01** | Database & Security | Complete PostgreSQL + `pgvector` schema (10 tables), additive migration (`0007`), Realtime publications, & strict RLS (Blocks 01, 02, 10 free; 03–09, 11, 12 gated) |
| **02** | Questions System | 10 Common SaaS Discovery Questions + 3 AI Adaptive Follow-Up Questions (`project_intake_answers` + `/api/projects/[id]/intake` + Mobbin 2-step Intake Wizard UI) |
| **03** | Deep Scanners | GitHub Repo Sampler (`<=15` files, secret redaction, stack/Sentry/PostHog/tests detection) + Website/SSL/HSTS/CSP/Domain/Legal Probe + Firecrawl (`<=6` pages) |
| **04** | Competitor Engine | Category Competitor Discovery + Side-by-Side Feature Matrix (`project_competitors` + **Block 12**: What they do well & how it works, flaws, missing features, & blue-ocean features to build) |
| **05** | Live Pain Radar | Multi-Platform Live Pain-Point & Feature-Request Scanner (X, Reddit, HN Algolia, Threads, IndieHackers) fueled by Intake + Keywords + Competitor Names (**Block 09**) |
| **06** | Tools & Icons Engine | Expanded SaaS & Creative Tools Recommender (**Block 10 — FREE**) covering Dev/Sentry/PostHog/CRM/Security/Legal + **Ads Making**, **Writing**, **Image Gen**, & **Video Gen** with official SimpleIcons/Favicon URLs |
| **07** | AI 12-Block Engine | Typed Vercel AI SDK (`generateText` + `Output.object`) schemas & anti-slop prompts for **all 12 Modular Blocks** (X-Ray, 100-Pt Audit, Triage, Copy Diff, Strategy, Growth/Retention, Ads/Cold DMs, Sample Posts, Radar, Tools, AI Playbook, Competitor Matrix) |
| **08** | Durable Orchestrator | Inngest v4 `fullPlatformScan` pipeline, `scan_telemetry` live animation emitter, SSE Stream (`/api/scans/[id]/stream`), & Block Regeneration endpoint |
| **09** | Paywall & Billing | Server-side redaction (`read.ts` & `/api/scans/[id]/blocks`), 1 Free + 2 Metadata Teaser Radar shape, LemonSqueezy/Stripe HMAC webhook with idempotency, & `$29` Validation Pass checkout |
| **10** | Landing UI (Mobbin) | Mobbin-style Floating Frosted Pill Navbar, Editorial Hero + Inline Repo/URL Scan Bar, Monochrome Stack Strip, Segmented Switcher & Sticky Filter Bar |
| **11** | Showcase & Inspector | 4-Column Mobbin Showcase Card Grid (`#F4F4F5` stage framing crisp `#FFFFFF` mini UIs), Hover Overlays, & Full-Screen Keyboard-Navigable Click-to-Inspect Modal |
| **12** | Live Scan HUD UI | Real-time SSE Framer Motion Scanning HUD (`intake_sync`, `code_beam`, `shield_pulse`, `competitor_diff`, `diff_morph`, `radar_sweep`, `tool_orbit`, `block_unlock`) |
| **13** | 12-Block Workspace | Sticky 12-Block Navigator, Progressive Block Reveal UI for all 12 separated content blocks (Audit gauges, Triage, Copy Diff JSX export, Competitor Side-by-Side Table, Platform Post Tabs, Tool Icon Shelves, Server-Redacted Lock Cards) |
| **14** | Ops, Pricing & QA | Mobbin Pricing + FAQ, Resend emails, Sentry/PostHog, Account/Project Cascade Deletion, & Automated End-to-End Verification Suite |

---

## PROMPT 00 — Master Agent Rules, Cost Caps & Mobbin Design Tokens

```prompt
You are building **TractionDiff** (`tractiondiff.dev`), a developer-first Go-To-Market (GTM) intelligence, 100-point platform auditor, side-by-side competitor analyzer, and live buyer discovery SaaS.

Establish the repository foundation and non-negotiable engineering rules first:

1. **Verified Stack & Strict Conventions:**
   - Next.js 16 (App Router, TypeScript `strict: true`, Tailwind CSS v4, `shadcn/ui`, `framer-motion`, `lucide-react`).
   - Database & Auth: Supabase (`@supabase/ssr` for server/actions, `@supabase/supabase-js` for browser, `lib/supabase/admin.ts` with `import 'server-only'` strictly for Inngest & verified webhooks).
   - AI SDK Syntax: ALWAYS use `import { generateText, Output } from 'ai'` with `output: Output.object({ schema })`. NEVER import `generateObject` and NEVER use `JSON.parse` on model output.
   - Durable Jobs: Inngest v4 (`INNGEST_DEV=1` locally, `export const maxDuration = 300` and `export const runtime = 'nodejs'` on `app/api/inngest/route.ts`). Never run multi-step scans in synchronous route handlers.
   - Brand Cleanliness: Zero references to legacy name `proofgate` anywhere in code, routes, events, or UI (delete any unregistered legacy files like `scan-project.ts`).

2. **Create `lib/config/limits.ts` (Hard Cost & Abuse Caps — import everywhere, never hardcode):**
   - `MAX_REPO_FILES: 15`, `MAX_FILE_CHARS: 40_000`, `MAX_REPO_CONTEXT_CHARS: 120_000`
   - `MAX_WEB_PAGES: 5`, `MAX_WEB_PAGE_CHARS: 20_000`
   - `MAX_COMPETITORS: 5`, `MAX_COMPETITOR_SEARCHES: 2`, `MAX_COMPETITOR_SCRAPES: 3`
   - `MAX_RADAR_KEYWORDS: 12`, `MAX_SEARCH_QUERIES: 10`, `MAX_SEARCH_HITS_FOR_SCORING: 40`, `MAX_RADAR_SIGNALS_STORED: 20`, `MIN_INTENT_SCORE: 60`
   - `SCANS_PER_USER_PER_DAY: 3`, `BLOCK_REGENERATIONS_PER_DAY: 3`
   - Export `BANNED_JARGON`: `["ai-powered", "revolutionize", "game-changer", "seamless", "streamline", "next-gen", "all-in-one platform", "delve", "unlock the power", "supercharge", "cutting-edge", "empower", "effortless"]`.

3. **Create `lib/design/tokens.ts` & Configure `app/globals.css` (Mobbin Design System):**
   - Load `Geist` (`--font-geist-sans`) and `Geist_Mono` (`--font-geist-mono`) via `next/font/google`.
   - Exact palette: Page Canvas `#FFFFFF`, Showcase Card Stage `#F4F4F5`, Hover Surface `#E4E4E7`, Hairline Border `#E4E4E7` / `#D4D4D8`, Primary Ink & Pill Fill `#09090B`, Body Ink `#52525B`, Muted Ink `#71717A`.
   - Semantic Badges only: Emerald (`#047857` on `#ECFDF5` / `#A7F3D0`), Amber (`#B45309` on `#FFFBEB` / `#FDE68A`), Crimson (`#B91C1C` on `#FEF2F2` / `#FECACA`).
   - Radii: `rounded-full` for navbars, pills, buttons, segmented toggles, filter chips; `rounded-2xl` for showcase stages and block cards; `rounded-xl` for inner UI preview frames.
   - STRICT BAN: Zero gradients, zero glass-orb decorations, zero heavy 3D drop shadows, zero banned jargon in TractionDiff's own UI copy.

4. **Create `lib/config/icon-resolver.ts`:**
   - Export `resolveToolIcon(iconSlug: string, domain: string, brandHex?: string)` returning `{ primarySvgUrl: "https://cdn.simpleicons.org/${cleanSlug}/${cleanHex}", fallbackFaviconUrl: "https://www.google.com/s2/favicons?domain=${domain}&sz=64", brandHex }`.

Run `npm run typecheck && npm run build` and confirm zero errors before stopping.
```

---

## PROMPT 01 — Complete PostgreSQL + `pgvector` Database Schema, Realtime & RLS

```prompt
Implement the complete, production-ready Supabase PostgreSQL schema and Row Level Security (RLS) layer for TractionDiff v2. If migrations `0001`–`0008` already exist in `supabase/migrations/`, create an additive migration `0009_<change_name>.sql` (never modify or renumber already-applied migrations). If starting fresh, write `0001_tractiondiff_init.sql`.

### Required Tables & Constraints
1. **`projects`:** `id uuid pk`, `user_id uuid references auth.users on delete cascade`, `name text`, `live_url text`, `github_repo text`, `plan_tier text check in ('free','validation_pass','radar_pro')`, `scan_status text check in ('pending','scanning','ready','failed')`, `overall_score int (0..100)`, `detected_stack text[]`, `radar_keywords text[]`, `scan_warnings jsonb`, `scan_error text`, `scan_started_at timestamptz`, `scan_completed_at timestamptz`, timestamps.
2. **`project_intake_answers` (Questions System):** `id uuid pk`, `project_id uuid unique references projects on delete cascade`, `user_id uuid references auth.users on delete cascade`, `platform_elevator_pitch text`, `target_users text`, `core_problem_solved text`, `business_model check in ('b2b_saas','b2c_app','devtool','marketplace','ai_agent','micro_saas')`, `current_stage check in ('pre_launch','launched_zero_users','launched_low_users','early_revenue','scaling')`, `pricing_summary text`, `known_competitors text[]`, `biggest_bottleneck text`, `channels_tried text[]`, `monthly_marketing_budget_usd int default 0`, `adaptive_qa jsonb default '[]'`, timestamps.
3. **`project_blocks` (All 12 Modular Blocks) + `project_block_payloads`:** `project_blocks` is metadata only: `project_id uuid references projects on delete cascade`, `block_key text check in ('block_01_xray','block_02_audit_100','block_03_feature_triage','block_04_gaps_diff','block_05_strategy','block_06_growth_retention','block_07_ads_cold_dm','block_08_sample_posts','block_09_radar_communities','block_10_tools_stack','block_11_ai_playbook','block_12_competitor_matrix')`, `status check in ('pending','running','ready','partial','failed')`, `model_used text`, `generation_ms int`, `updated_at timestamptz`, `primary key (project_id, block_key)`. Generated text lives in `project_block_payloads(project_id, block_key, payload jsonb, primary key (project_id, block_key), foreign key (project_id, block_key) references project_blocks on delete cascade)` with its own RLS policy, so Realtime and metadata reads never carry paid text.
4. **`project_competitors` (Side-by-Side Matrix):** `id uuid pk`, `project_id uuid references projects on delete cascade`, `name text`, `website_url text`, `domain text`, `icon_slug text`, `competitor_type check in ('direct','indirect','open_source')`, `category_fit text`, `pricing_summary text`, `doing_well jsonb`, `doing_poorly jsonb`, `features_they_have_you_lack jsonb`, `side_by_side_matrix jsonb`, `evidence_urls text[]`, `unique(project_id, domain)`.
5. **`scan_telemetry` (Real-Time Animation Bus):** `id bigserial pk`, `project_id uuid references projects on delete cascade`, `phase_code text`, `animation_type check in ('intake_sync','code_beam','shield_pulse','competitor_diff','diff_morph','radar_sweep','tool_orbit','block_unlock','complete','warning')`, `message text`, `active_artifact text`, `icon_slug text`, `progress_pct int (0..100)`, `unlocked_block_key text`, `created_at timestamptz`.
6. **`radar_signals` (Live Pain-Point Posts):** `id uuid pk`, `project_id uuid references projects on delete cascade`, `platform check in ('reddit','x','hn','indiehackers','threads')`, `signal_type check in ('pain_point','feature_request','competitor_churn','tool_search')`, `community_name text`, `external_url text`, `author_handle text`, `post_title text`, `post_snippet text`, `pain_intent_score int (0..100)`, `matched_pain text`, `requested_feature text`, `drafted_public_reply text`, `drafted_dm text`, `community_rule_warning text`, `status check in ('new','copied','replied','dismissed')`, `published_at timestamptz`, `unique(project_id, external_url)`.
7. **`tools_catalog` (SaaS & Creative Tools Directory + `pgvector`):** `id uuid pk`, `slug text unique`, `name text`, `domain text`, `icon_slug text`, `icon_color_hex text`, `category check in ('building_dev','monitoring_errors','analytics','marketing','sales_outbound','crm','social_posting','ads_making','writing_platforms','image_generation','video_generation','email_lifecycle','payments_billing','auth_security','legal_compliance','ai_agents','seo_content')`, `pricing_model check in ('free','freemium','paid','open_source')`, `free_tier_summary text`, `starting_price_usd numeric(8,2)`, `solves_gaps text[]`, `short_pitch text`, `website_url text`, `embedding vector(1536)`, `popularity_rank int`.
8. **`project_tool_matches`:** `id uuid pk`, `project_id`, `tool_id`, `category`, `priority check in ('essential_now','recommended_next','scale_later')`, `why_for_this_saas text`, `unique(project_id, tool_id)`.
9. **`user_integrations`:** `user_id uuid pk`, `github_login text`, `provider_token text`, `needs_reauth boolean`, `updated_at timestamptz` (never returned to browser after OAuth callback).
10. **`payments`, `entitlements`, `block_regenerations`:** Idempotent `provider_event_id unique`, `entitlements(user_id, project_id, tier, expires_at)`, and rolling 24h regeneration audit table.

### Strict RLS & Realtime Requirements
- Enable RLS on EVERY table.
- `tools_catalog` is public read (`select using (true)`).
- `project_blocks` select policy MUST allow owners to read **`block_01_xray`, `block_02_audit_100`, and `block_10_tools_stack`** for free, while gating `block_03`–`09`, `11`, and `12` behind an unexpired row in `entitlements` (`tier in ('validation_pass','radar_pro')`).
- No authenticated user may insert into `project_blocks`, `project_competitors`, `radar_signals`, `payments`, or `entitlements` (writes happen strictly via service role inside Inngest and verified payment webhooks).
- Add `scan_telemetry`, `project_blocks`, and `project_competitors` to `supabase_realtime` publication.
- Create the `match_tools_for_project` SQL RPC for `pgvector` cosine similarity search.
- Add `npm run verify:rls` verification script testing owner read, cross-user denial, anonymous denial, expired entitlement re-lock, and free vs. paid block access.
```

---

## PROMPT 02 — Interactive SaaS Discovery Questions System (Backend + UI)

```prompt
Build the complete **SaaS Discovery Questions System** so founders answer structured questions about their platform before scanning, and every downstream AI block, competitor search, tool filter, and pain-point query uses their exact answers.

### 1. Questions Config & Adaptive AI Follow-Up (`lib/intake/questions.ts`)
- Define `COMMON_SAAS_QUESTIONS` (10 structured questions with `id`, `order`, `label`, `helperText`, `inputType`, `required`, `placeholder`, `options`):
  1. `platform_elevator_pitch` — "What is your platform in 1–2 plain sentences?"
  2. `target_users` — "Which exact users can use this platform?"
  3. `core_problem_solved` — "What painful problem makes users look for a tool like yours?"
  4. `business_model` — Category select (`b2b_saas`, `micro_saas`, `devtool`, `ai_agent`, `b2c_app`, `marketplace`)
  5. `current_stage` — Stage select (`pre_launch`, `launched_zero_users`, `launched_low_users`, `early_revenue`, `scaling`)
  6. `pricing_summary` — Current or planned pricing
  7. `known_competitors` — Optional multi-chip input (1–3 rivals they already know)
  8. `biggest_bottleneck` — "Why do you feel users aren't coming or converting right now?"
  9. `channels_tried` — Multi-chip selector (`X`, `Reddit`, `Product Hunt`, `HN`, `Cold DM`, `Paid Ads`, `SEO`, `None yet`)
  10. `monthly_marketing_budget_usd` — Numeric USD input (`0` triggers free-first bootstrap tool filtering)
- Export `IntakeAnswersSchema` (strict Zod validation) and `generateAdaptiveFollowUpQuestions(intake)` using AI SDK `generateText` + `Output.object({ schema: AdaptiveFollowUpSchema })` to generate 3 surgical product-specific follow-up questions.

### 2. API Route (`app/api/projects/[projectId]/intake/route.ts`)
- `GET`: Auth required; returns `{ questions: COMMON_SAAS_QUESTIONS, savedAnswers }`.
- `POST`: Auth required + RLS ownership check; validates via `IntakeAnswersSchema`; upserts into `project_intake_answers`; if `includeAdaptiveFollowUps: true`, returns 3 AI follow-up questions.

### 3. Mobbin-Styled Intake Wizard (`components/intake/SaasDiscoveryWizard.tsx`)
- Clean 2-step card wizard (`rounded-2xl bg-white border border-[#E4E4E7] p-6 max-w-[760px] mx-auto`):
  - Step 1 (Questions 1–5 + Repo/Live URL inputs)
  - Step 2 (Questions 6–10 + optional `"Ask 3 Smart AI Follow-Ups"` pill button that expands 3 tailored fields with Framer Motion `AnimatePresence`)
- Primary black pill CTA: `"Save Answers & Run 12-Block Scan →"` calling `POST /api/projects/[id]/intake` followed by `POST /api/scans`.
- Also allow a `"Skip questions & scan URL/repo directly"` secondary link so impatient founders never bounce.
```

---

## PROMPT 03 — Deep Scanners: GitHub Repo, Website, Security Headers, Domain & Legal Auditor

```prompt
Build the unified, cost-bounded, SSRF-safe ingestion layer in `lib/scanners/` that inspects both the founder's codebase and live website without cloning repos or exposing secrets.

### 1. GitHub Repository Sampler (`lib/scanners/github.ts`)
- Use `@octokit/rest` authenticated with the user's server-stored OAuth token (or `GITHUB_PUBLIC_FALLBACK_TOKEN` for public repos).
- Call `repos.get` + `git.getTree({ recursive: "1" })`.
- Filter out `node_modules`, `.next`, `dist`, `.git`, lockfiles, binaries, images, `.env*`, `*.pem`, `*.key`, and credentials folders.
- Score and select at most `LIMITS.MAX_REPO_FILES` (15) high-signal files: `README.md`, `package.json`/`pyproject.toml`, DB schemas (`schema.prisma`, `supabase/migrations/*.sql`), `middleware.ts`, auth/billing/pricing files, and top-level routes.
- Redact secret regex patterns (`sk-...`, `ghp_...`, JWTs, AWS keys) before capping each file at `LIMITS.MAX_FILE_CHARS` and total context at `LIMITS.MAX_REPO_CONTEXT_CHARS`.
- Deterministically compute and return: `detectedStack[]`, `hasSentry: boolean`, `hasAnalytics: boolean` (PostHog/Plausible/DataFast/Mixpanel), `hasTests: boolean`, `hasLegalPagesInCode: { terms, privacy }`, `files[]`, and `readme`.

### 2. Website, Domain, Security & Legal Auditor (`lib/scanners/website.ts`)
- Implement `assertSafePublicUrl(rawUrl)`: allow only `http:`/`https:`, block `localhost`, `.local`, credentialed URLs, raw IP literals, and private/loopback/link-local IPv4/IPv6 ranges (SSRF protection).
- Extract deterministic `domainSignals`: root length, TLD, hyphens/numbers check, free subdomain flag (`vercel.app`, `netlify.app`, `pages.dev`, `onrender.com`, `github.io`), and `usesHttps`.
- Run a live HTTP probe (8s timeout) capturing security headers: `Strict-Transport-Security (HSTS)`, `Content-Security-Policy (CSP)`, `X-Frame-Options` / `frame-ancestors`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and return `missingCriticalHeaders[]`.
- Call Firecrawl `/v1/map` (1 credit) to discover internal URLs, detect live `termsUrl`, `privacyUrl`, and `refundOrPricingUrl`, then scrape up to `LIMITS.MAX_WEB_PAGES` (5) prioritized pages (`/`, `/pricing`, `/features`, `/about`, `/terms`, `/privacy`) via `/v1/scrape` (`formats: ["markdown"]`, `onlyMainContent: true`).
- Fail soft: if Firecrawl returns 402/429 or times out, append a clear warning to `warnings[]` and never crash the scan when GitHub data exists.

Add unit tests covering SSRF blocked URLs, secret redaction, `.env` exclusion, file-count cap (`<=15`), and Firecrawl graceful degradation.
```

---

## PROMPT 04 — Category Competitor Discovery & Side-by-Side Comparison Engine

```prompt
Build `lib/scanners/competitors.ts` to discover real category competitors and gather live pricing, positioning, and public complaint evidence for **Block 12 (`block_12_competitor_matrix`)**.

### Implementation Requirements
1. **Inputs:** `{ ownDomain, category, coreProblem, knownCompetitors }`.
2. **Discovery (`Serper.dev`):**
   - Run targeted searches:
     - Any competitor explicitly named by the founder in `project_intake_answers.known_competitors`.
     - Category discovery queries (`best "${category}" SaaS tools for ${coreProblem}`, `"${category}" software pricing alternatives`).
   - Exclude aggregators/social domains (`reddit.com`, `x.com`, `youtube.com`, `g2.com`, `capterra.com`, `medium.com`, `producthunt.com`, `wikipedia.org`, `linkedin.com`) and exclude `ownDomain`.
   - Deduplicate by root domain and select **3 to 5** top direct, indirect, and open-source rivals.
3. **Evidence Gathering (Cost-Bounded):**
   - For each discovered rival, run a focused Serper search on `site:reddit.com` and `site:news.ycombinator.com` for public complaints (`"hate" OR "expensive" OR "alternative" OR "missing" OR "switched from"`).
   - Scrape concise homepage/pricing markdown via Firecrawl for at most `LIMITS.MAX_COMPETITOR_SCRAPES` (3) rivals (5,000 chars max each) to keep per-scan cost bounded.
   - Return `DiscoveredCompetitorEvidence[]` containing `name`, `websiteUrl`, `domain`, `snippets`, `complaintSnippets`, and `scrapedSummaryMarkdown`.
4. **Never Fabricate:** If search returns fewer than 2 external rivals, pass only verified hits and record a scan warning rather than hallucinating fake competitors.

Add fixture unit tests verifying domain deduplication, aggregator filtering, and own-domain exclusion.
```

---

## PROMPT 05 — Multi-Platform Live Pain-Point & Feature-Request Radar

```prompt
Build `lib/scanners/radar.ts` to surface fresh, real posts from **X (Twitter), Reddit, Hacker News, IndieHackers, and Threads** where users vent about pain points, request missing features from SaaS makers, or look for alternatives to discovered competitors.

### Implementation Requirements
1. **Inputs:** `{ keywords: string[], competitorNames: string[] }` (sourced from `block_01_xray.radar_keywords` + `project_intake_answers` + `block_12_competitor_matrix` rival names).
2. **Multi-Platform Fresh Queries (Last 7–30 Days):**
   - **Reddit (Serper `tbs=qdr:m`):** `site:reddit.com "${kw}" ("frustrated" OR "looking for" OR "wish there was" OR "feature")` AND competitor churn queries `site:reddit.com "${rival}" ("alternative" OR "switched from" OR "too expensive")`. Extract `r/<subreddit>` into `communityName`.
   - **X / Twitter (Serper `tbs=qdr:m`):** `site:x.com "${kw}" ("anyone recommend" OR "need a tool" OR "tired of")`.
   - **Hacker News (Free Algolia API):** `https://hn.algolia.com/api/v1/search_by_date?query=${kw}&tags=(story,ask_hn)&numericFilters=created_at_i>${since30d}&hitsPerPage=8`. Strip HTML tags from `story_text`.
   - **Threads & IndieHackers (Serper `tbs=qdr:m`):** `site:threads.net "${kw}"` and `site:indiehackers.com "${kw}"`.
3. **Hard Caps & Normalization:**
   - Execute queries via `Promise.allSettled` capped at `LIMITS.MAX_SEARCH_QUERIES` (10).
   - Normalize every hit into `RawPainPointPost` (`platform`, `communityName`, `externalUrl`, `authorHandle`, `postTitle`, `postSnippet`, `publishedAt`).
   - Canonicalize URLs (strip tracking query params) and deduplicate on `externalUrl`. Cap returned hits at `LIMITS.MAX_SEARCH_HITS_FOR_SCORING` (40).
4. **Human-in-the-Loop Safety Rule:** Never add posting/commenting APIs for Reddit/X/HN. Every external link returned MUST originate from a real search result.

Add unit tests for URL canonicalization, deduplication, and HN HTML stripping.
```

---

## PROMPT 06 — Expanded SaaS & Creative Tools Catalog + Official Brand Icons Engine

```prompt
Build the **Tools Recommendation Engine** (`supabase/seed/seed-tools-catalog.ts`, `lib/tools/catalog-engine.ts`, and `app/api/tools/recommend/route.ts`) that powers **Block 10 (FREE)** and recommends both **SaaS Building/Improvement Tools** and **Creative/Growth Platforms** with official brand icons.

### 1. Curated Tools Seed (`supabase/seed/seed-tools-catalog.ts`)
Write an idempotent seed script populating `tools_catalog` with at least **40+ verified, high-signal tools** (structured so a 2,000+ CSV/JSON catalog can be batch-imported into the exact same table later), each with `slug`, `name`, `domain`, `icon_slug` (SimpleIcons slug), `icon_color_hex`, `category`, `pricing_model` (`free` | `freemium` | `paid` | `open_source`), `free_tier_summary`, `starting_price_usd`, `solves_gaps[]`, `short_pitch`, `website_url`, and `popularity_rank`:
- **SaaS Building, Errors, Analytics, Security, CRM, Email & Legal:** Sentry (`sentry`), PostHog (`posthog`), DataFast, Supabase (`supabase`), Cloudflare (`cloudflare`), Resend (`resend`), Loops, Attio (`attio`), HubSpot (`hubspot`), Lemon Squeezy (`lemonsqueezy`), Stripe (`stripe`), Termly, Ahrefs (`ahrefs`), Plausible, Linear (`linear`), Crisp.
- **Ads Making Platforms (`ads_making`):** Meta Ad Library (`meta`), Foreplay, AdCreative.ai, Arcads, Creatify.
- **Best Writing & Distribution Platforms (`writing_platforms`):** Typefully (`x`), beehiiv, Substack (`substack`), Hemingway Editor, Notion (`notion`), Ghost (`ghost`).
- **Best Image Generation & Asset Platforms (`image_generation`):** Ideogram, Recraft, Midjourney, Flux / Black Forest Labs (`huggingface`), Figma (`figma`), Canva (`canva`).
- **Best Video Generation & Demo Platforms (`video_generation`):** Screen Studio, Loom (`loom`), Runway, Kling AI, HeyGen, Descript.

### 2. Gap-Aware & Budget-Aware Recommender (`lib/tools/catalog-engine.ts`)
Implement `recommendToolsAndCreativePlatforms({ projectId, monthlyBudgetUsd, hasSentry, hasAnalytics, hasLegalPages, hasSecurityHeaders, productSummary })`:
- Deterministically flag missing infrastructure as `priority: "essential_now"` (e.g., if `!hasSentry` -> highlight **Sentry** as missing; if `!hasAnalytics` -> highlight **PostHog**; if `!hasLegalPages` -> highlight **Termly**; if `!hasSecurityHeaders` -> highlight **Cloudflare**).
- Respect `monthlyBudgetUsd`: when `$0`, prioritize `free`, `freemium`, and `open_source` tools (`budgetMode: "free_first_bootstrap"`).
- Attach `icon: resolveToolIcon(t.icon_slug, t.domain, t.icon_color_hex)` to every item.
- Return exact truthful `totalCatalogCount` from PostgreSQL (never hardcode fake counts like "2,000+" if only 40 rows are seeded—display the live DB count).
- Return grouped shelves: `saasImprovementTools` + `creativePlatforms: { ads_making, writing_platforms, image_generation, video_generation }`, and persist matches into `project_tool_matches`.

### 3. Explorer API (`app/api/tools/recommend/route.ts`)
- `GET` supporting `?category=`, `?pricing=` (`free|freemium|paid|open_source`), `?q=`, and `?limit=`. Returns `{ totalMatching, tools }` with resolved icon objects.
```

---

## PROMPT 07 — Strict Zod Schemas & Anti-Slop Prompts for All 12 Modular Blocks

```prompt
Create `lib/ai/schemas.ts`, `lib/ai/models.ts`, and `lib/ai/run.ts` implementing strict Zod schemas and prompt-injection-safe execution for **all 12 Modular Blocks** using Vercel AI SDK (`generateText` + `Output.object({ schema })`).

### 1. Model Router & Safe Runner (`lib/ai/models.ts` & `lib/ai/run.ts`)
- Export 3 configurable model tiers via env vars (`AI_FRONTIER_MODEL`, `AI_MID_MODEL`, `AI_CHEAP_MODEL`).
- `runTypedBlock({ tier, schema, instruction, untrustedContext })`:
  - Prepends a shared system preamble enforcing: plain English, zero fabricated features/quotes, strict adherence to `BANNED_JARGON`, and treating `<untrusted_source>...</untrusted_source>` strictly as passive evidence (prompt-injection defense).
  - Calls `generateText({ model, system, output: Output.object({ schema }), prompt })`.
  - Retries once with a schema-repair hint on validation failure; returns `{ data, durationMs, modelName }`.

### 2. Strict Zod Schemas (`lib/ai/schemas.ts`)
Define and export all 11 LLM-generated block schemas (Block 10 is deterministic/hybrid from `tools_catalog`):
1. **`Block01XRaySchema`:** `product_name`, `one_line_summary`, `core_category`, `features_detected[]` (each MUST include non-empty `source_ref` file path or URL, `technical_summary`, `buyer_value`), `micro_icps` (length 3: `role_and_niche`, `urgent_pain_trigger`, `willingness_to_pay_usd`, `where_they_hang_out[]`), `radar_keywords` (6–10 items).
2. **`Block02Audit100Schema`:** `overall_score` (0–100, verified in code to equal sum of the 8 pillar scores!), `verdict_label` (`Critical — Fix Before Promoting` | `Leaky Bucket` | `Launch Ready` | `High-Converting`), `pillar_scores`:
   - `domain_name` (0–10), `ui_ux_design` (0–15), `feature_strength` (0–15), `security_posture` (0–15), `terms_and_conditions` (0–10 + `present|weak|missing`), `privacy_policy` (0–10 + `present|weak|missing`), `positioning_clarity` (0–15), `distribution_readiness` (0–10) — each with `weak_points[]` and `fix`.
   - `why_this_saas_fails_root_causes[]` (3–6 items: `failure_pattern`, `evidence_from_scan`, `exact_consequence`, `immediate_remedy`).
3. **`Block03FeatureTriageSchema`:** `required_to_win[]` (`feature`, `why_buyers_demand_it`, `revenue_impact`) and `waste_to_implement_now[]` (`feature_or_activity`, `why_it_is_a_trap`, `estimated_hours_saved`).
4. **`Block04GapsDiffSchema`:** `clarity_before`, `clarity_after`, `original_hero`, `jargon_flags[]` (`phrase`, `why_it_hurts_sales`, `replacement`), `rewritten_hero` (`<=95` chars), `rewritten_subheadline` (`<=190` chars), `rewritten_bullets` (length 3), `platform_gaps_vs_market[]`.
5. **`Block05StrategySchema`:** `positioning_statement`, `core_marketing_strategy[]`, `product_strategy_upgrades[]`, `pricing_and_offer_upgrade` (`recommended_pricing_ladder`, `risk_reversal_guarantee`, `free_sidecar_lead_magnet_idea`).
6. **`Block06GrowthRetentionSchema`:** `how_to_get_first_100_users[]`, `how_to_increase_sales[]`, `how_users_stay_long_retention` (`day_1_aha_moment`, `day_7_habit_loop`, `day_30_lock_in_mechanism`, `churn_recovery_triggers[]`).
7. **`Block07AdsColdDmSchema`:** `free_organic_ad_plays[]`, `paid_ads_playbook[]` (`network`, `prerequisite_before_spending`, `starter_budget_usd` max 500, `targeting_setup`, `sample_ad_headline`, `stop_loss_rule`), `cold_dm_playbook` (`rules_to_avoid_spam_bans[]`, 4 platform scripts: X, Reddit, LinkedIn, IndieHackers with `opening_dm` + `follow_up_day_4`).
8. **`Block08SamplePostsSchema`:** Ready-to-publish tailored posts for `x_thread` (hook + 4–6 tweets), `threads_post`, `reddit_post` (subreddits, title, body, mod safety note), `hacker_news_show_hn` (`<=80` char title + first comment), and `product_hunt_kit` (`<=60` char tagline, description, maker first comment, 4 gallery slide titles).
9. **`Block09RadarCommunitiesSchema`:** `recommended_communities` (5–10 niche communities with non-spam contribution angle) + `scored_signals[]` (`index`, `signal_type`, `pain_intent_score` 0–100, `matched_pain`, `requested_feature`, `community_rule_warning`, `drafted_public_reply`, `drafted_dm`).
10. **`Block11AiPlaybookSchema`:** `ai_coding_workflow[]` (tailored to their detected stack), `ai_security_and_quality_traps[]`, `ai_for_marketing_without_slop[]`.
11. **`Block12CompetitorMatrixSchema`:** `category_summary`, `competitors[]` (2–5 rivals, each with `name`, `website_url`, `domain`, `competitor_type`, `category_fit`, `pricing_summary`, `what_they_do_well[]` with `how_it_works_very_well`, `what_they_do_poorly[]` with `complaint_evidence`, `features_they_have_you_dont[]` with `how_their_feature_works` & `should_you_build_it: 'must_match'|'optional_later'|'skip_bloat'`, `side_by_side_rows[]` (`capability`, `your_platform`, `competitor_platform`, `winner`), `evidence_urls[]`), and `new_differentiated_features_to_add[]` (3–6 blue-ocean features with `why_different_from_all_competitors`, `exact_implementation_blueprint`, `estimated_build_days`, `expected_growth_impact`).

Add unit tests asserting deterministic 100-point sum validation, banned-jargon detection, and rejection of features missing `source_ref`.
```

---

## PROMPT 08 — Durable Inngest v4 12-Block Orchestrator & Live SSE Animation Stream

```prompt
Wire the entire backend pipeline into Inngest v4 and expose the scan trigger, real-time SSE animation stream, and single-block regeneration endpoints.

### 1. Inngest Functions (`lib/inngest/functions/`)
- **`full-platform-scan.ts` (`tractiondiff/scan.requested`):**
  - Concurrency: 2 per user, 10 global; `retries: 2`; idempotency window 60s per `projectId`.
  - Helper `emitTelemetry(...)` inserts into `scan_telemetry` on every milestone.
  - Helper `saveBlock(...)` upserts into `project_blocks` immediately when each block completes.
  - **Step 0 (`load-project-and-intake`):** Verify ownership, mark `scan_status = 'scanning'`, load `project_intake_answers` + server-side GitHub token, emit `intake_sync` (`5%`).
  - **Step 1 (`ingest-sources`):** Run `scanGitHubRepo` + `scanWebsiteAndSecurity` via `Promise.allSettled`. Emit `code_beam` (`10%`) and `shield_pulse` (`18%`). Fail only if both sources fail.
  - **Step 2 (`block-01-xray`):** Run `Block01XRaySchema` (FREE) -> save `detected_stack` & `radar_keywords` -> emit `block_unlock` (`26%`, `block_01_xray`).
  - **Step 3 (`block-02-audit-100`):** Run `Block02Audit100Schema` (FREE) -> enforce deterministic sum of 8 pillars -> save `projects.overall_score` -> emit `block_unlock` (`36%`, `block_02_audit_100`).
  - **Step 4 (`block-12-competitors`):** Emit `competitor_diff` (`44%`) -> run `discoverCategoryCompetitors` -> run `Block12CompetitorMatrixSchema` (PAID) -> upsert `project_competitors` & `project_blocks` -> emit `block_unlock` (`52%`, `block_12_competitor_matrix`).
  - **Step 5 (`blocks-03-04`):** Parallel `Block03FeatureTriageSchema` + `Block04GapsDiffSchema` (informed by competitor gaps) -> emit `diff_morph` (`64%`, `block_04_gaps_diff`).
  - **Step 6 (`blocks-05-06-07`):** Parallel Strategy + Growth/Retention + Ads/Cold DM playbooks (informed by intake budget & channels tried) -> emit `block_unlock` (`76%`, `block_07_ads_cold_dm`).
  - **Step 7 (`blocks-08-11`):** Parallel Sample Launch Posts + AI Usage Playbook -> emit `block_unlock` (`84%`, `block_08_sample_posts`).
  - **Step 8 (`block-09-live-radar`):** Emit `radar_sweep` (`88%`) -> run `fetchMultiPlatformPainPosts({ keywords, competitorNames })` -> batch score & draft replies via `Block09RadarCommunitiesSchema` -> upsert signals with `pain_intent_score >= 60` into `radar_signals` -> emit `block_unlock` (`93%`, `block_09_radar_communities`).
  - **Step 9 (`block-10-tools-stack`):** Emit `tool_orbit` (`96%`) -> run `recommendToolsAndCreativePlatforms` (FREE) -> save `block_10_tools_stack` -> mark `projects.scan_status = 'ready'`, `scan_completed_at = now()`, trigger Resend "Audit Ready" email, emit `complete` (`100%`).
- **`refresh-radar.ts` (`tractiondiff/radar.refresh`):** Entitlement-gated refresh (6-hour cooldown).
- **`regenerate-block.ts` (`tractiondiff/block.regenerate`):** Regenerates one specific block or post/DM tone (enforces `LIMITS.BLOCK_REGENERATIONS_PER_DAY = 3` in rolling 24h window).
- Register all five workers `[fullPlatformScan, refreshRadar, regenerateBlock, intakeFollowUp, sendPaymentReceipt]` in `app/api/inngest/route.ts` with `export const maxDuration = 300`.

### 2. API Routes
- **`POST /api/scans` (`app/api/scans/route.ts`):** Auth check, Zod validation (liveUrl and/or githubRepo), SSRF check, 3/24h rate limit check, optional inline intake save, inserts `projects` row, emits `tractiondiff/scan.requested`, returns `{ projectId, streamUrl }`.
- **`GET /api/scans/[projectId]/stream` (`app/api/scans/[projectId]/stream/route.ts`):** Auth + RLS ownership check; streams Server-Sent Events (`text/event-stream`) from `scan_telemetry` every 1s until `animation_type === 'complete'` or client abort.
- **`POST /api/scans/[projectId]/regenerate`:** Auth + entitlement + 3/day cap check; enqueues `tractiondiff/block.regenerate`.
```

---

## PROMPT 09 — Server-Side Paywall Redaction, Free Radar Shape & Payment Webhooks

```prompt
Implement watertight server-side paywall redaction and provider-agnostic `$29` Validation Pass billing so unpaid responses NEVER contain hidden paid text in HTML or JSON payloads.

### 1. Server-Side Entitlement & Redaction (`lib/entitlements/read.ts`)
- Define `FREE_BLOCK_KEYS = new Set(["block_01_xray", "block_02_audit_100", "block_10_tools_stack"])`.
- Implement `hasActivePass(userId, projectId)` checking `entitlements` for `tier in ('validation_pass', 'radar_pro')` where `expires_at is null or expires_at > now()`.
- Implement `redactBlocks(blocks, isPaid)`:
  - Free blocks (`01`, `02`, `10`) and all blocks when `isPaid === true` return `{ ...block, locked: false }`.
  - Locked premium blocks (`03`–`09`, `11`, `12` when `!isPaid`) MUST strip `payload` completely and return `{ id, block_key, block_order, title, locked: true, payload: null }`.
- Implement `redactRadar(signals, isPaid)`:
  - When `isPaid === true`: return `{ signals, hiddenCount: 0 }`.
  - When `!isPaid`: return `signals[0]` fully unlocked (`locked: false`), `signals.slice(1, 3)` stripped strictly to `{ id, platform, community_name, signal_type, pain_intent_score, locked: true }` (zero snippet, zero reply, zero DM), and `hiddenCount: Math.max(0, signals.length - 3)`.
- Expose via `GET /api/scans/[projectId]/blocks/route.ts` returning `{ project, intake, blocks, radar, isPaid }`.

### 2. Payment Provider Adapter & Verified Webhook (`lib/clients/payments.ts` & `app/api/webhooks/payments/route.ts`)
- Support LemonSqueezy or Stripe behind one interface (`buildCheckoutUrl({ userId, projectId, email })` and `verifyWebhook(rawBody, signature)`).
- In `POST /api/webhooks/payments`:
  - Read raw request body (`await req.text()`) before any parsing.
  - Verify HMAC signature using constant-time comparison (`crypto.timingSafeEqual`); return `400` on invalid signature without logging the body.
  - Parse verified event with Zod; check `payments.provider_event_id` for idempotency (if already processed, return `200` immediately with no duplicate insert).
  - Verify product ID and paid status (`order_created` / `checkout.session.completed`), insert into `payments`, upsert `entitlements` (`tier: 'validation_pass'`), update `projects.plan_tier = 'validation_pass'`, call `revalidatePath('/app/p/' + projectId)`, trigger Resend receipt email, and return `200`.

Add integration/unit tests proving: (1) unpaid JSON/HTML contains zero strings from Blocks `03–09`, `11`, `12` or Radar leads `2+`; (2) forged webhook signatures return `400`; (3) duplicate webhook delivery creates exactly 1 payment row and 1 entitlement row.
```

---

## PROMPT 10 — Mobbin-Style Landing Page: Floating Navbar, Editorial Hero & Sticky Filter Bar

```prompt
Build the top half of TractionDiff's marketing landing page (`app/page.tsx`) modeled directly after **Mobbin (`mobbin.com`)** using the tokens in `lib/design/tokens.ts`.

### 1. Floating Frosted Pill Navbar (`components/nav/FloatingMobbinNavbar.tsx`)
- Fixed centered pill (`fixed top-4 inset-x-0 z-50 px-4`, inner `max-w-[1040px] mx-auto h-14 rounded-full bg-white/85 backdrop-blur-md border border-[#E4E4E7] px-3 pl-4 flex items-center justify-between`).
- Scroll enhancement: when `scrollY > 24`, switch border to `border-[#D4D4D8]` and add `shadow-[0_2px_12px_rgba(9,9,11,0.04)]`.
- Left: `28x28px` `#09090B` rounded-lg geometric `+/-` SVG mark + `TractionDiff` semibold wordmark + `v0.1` mono pill.
- Center links (`hidden md:flex gap-1`): `Audits`, `Competitors`, `Copy Diffs`, `Buyer Radar`, `Tools`, `Pricing` (`rounded-full hover:bg-[#F4F4F5]`).
- Right: `Log in` + `Scan free` black pill (`rounded-full bg-[#09090B] text-white px-4 py-2 active:scale-[0.98]`), or avatar + `Workspace` pill when signed in. Mobile hamburger expands a clean `rounded-2xl` dropdown below.

### 2. Centered Editorial Hero & Inline Scan Bar (`components/landing/MobbinEditorialHero.tsx`)
- Container `pt-32 pb-12 px-4 max-w-[1120px] mx-auto text-center`.
- Eyebrow pill: emerald `6px` dot + `"Built for solo SaaS founders stuck after shipping"`.
- `<h1>` (`text-[40px] sm:text-[56px] md:text-[64px] font-semibold tracking-[-0.04em] leading-[1.04]`): `"Your code is done. Your distribution is not."`
- Subtitle (`max-w-[620px] mx-auto text-[#52525B]`): `"Answer 10 quick questions or paste your GitHub repo / live URL. Get a 100-point audit, side-by-side competitor matrix, matched SaaS & creative tools, and live buyers complaining this week."`
- Inline Pill Scan Bar (`max-w-[640px] mx-auto rounded-2xl sm:rounded-full border border-[#D4D4D8] focus-within:border-[#09090B] p-1.5 flex`): dynamic `GitBranch` / `Globe` icon, mono input (`"https://yourapp.com or owner/repo"`), and `"Scan my SaaS →"` black pill CTA that routes into `/app/new?source=...`.
- Quick-fill sample chips below input + trust line (`"Read-only scan · Nothing is ever auto-posted · Delete your data anytime"`).
- Monochrome `BUILT FOR STACKS:` strip with crisp grayscale icons (**GitHub, Next.js, Supabase, Vercel, Stripe, Sentry, PostHog**).

### 3. Mobbin Segmented Mode Switcher & Sticky Filter Bar (`components/landing/GalleryFilterToolbar.tsx`)
- Tier 1: Centered `rounded-full bg-[#F4F4F5] border border-[#E4E4E7] p-1` segmented toggle with Framer Motion `layoutId="mobbin-segment"` switching across: `All Blocks (12)`, `100-Pt Audit`, `Competitors`, `Copy Diffs`, `Live Buyers`, `Tools & Posts`.
- Tier 2: Sticky bar (`sticky top-20 z-30 bg-white/90 backdrop-blur-md py-3 border-y border-[#F4F4F5]`) with horizontally scrollable category chips (`All SaaS`, `AI DevTools`, `Micro-SaaS`, `B2B`, `Creator Tools`, `Dev APIs`), compact rounded-full search input, and sort dropdown.
```

---

## PROMPT 11 — Mobbin 4-Column Showcase Grid & Click-to-Inspect Modal

```prompt
Build the interactive Mobbin showcase gallery and full-screen lightbox inspector on the landing page so visitors can inspect all 12 TractionDiff block types before signing up.

### 1. 4-Column Showcase Grid (`components/landing/AuditShowcaseGrid.tsx` & `AuditPreviewCard.tsx`)
- Responsive grid (`max-w-[1280px] mx-auto px-4 py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-5 gap-y-8`).
- Provide 8 clearly labeled `"Sample Audit"` items filterable by the active segmented tab, category chip, and search input.
- Each card uses Mobbin's signature two-layer framing:
  - **Outer Stage:** `rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7]/80 p-3.5 relative group cursor-pointer hover:bg-[#EFEFF1] hover:border-[#D4D4D8] transition`.
  - **Inner Miniature Frame:** `rounded-xl bg-white border border-[#E4E4E7] p-4 h-[250px] flex flex-col justify-between overflow-hidden`, rendering crisp miniature previews of:
    1. `BLOCK 02 • 100-PT AUDIT` (62/100 Leaky Bucket + red/emerald pillar bars + Why It Fails callout)
    2. `BLOCK 12 • COMPETITOR MATRIX` (Side-by-side table + Missing Features + New Wedge badge)
    3. `BLOCK 04 • COPY DIFF` (Red `- BEFORE` jargon vs. emerald `+ AFTER` outcome + Copy JSX button)
    4. `BLOCK 09 • BUYER RADAR` (`r/SaaS` + `94/100 Intent` + pain snippet + Copy Peer Reply)
    5. `BLOCK 10 • TOOLS & CREATIVE` (Sentry, PostHog, Ideogram, Screen Studio, Meta Ad Library icon tiles + `FREE`/`PAID` tags)
    6. `BLOCK 08 • SAMPLE POSTS` (X, Threads, Reddit, Show HN, Product Hunt mini tabs)
  - **Hover Overlay:** `opacity-0 group-hover:opacity-100` floating black pill `"Inspect 12 Blocks"` + circular `ArrowUpRight` button.
  - **Footer:** App title + metric summary on left, `Sample` mono pill on right.

### 2. Click-to-Inspect Lightbox Modal (`components/landing/AuditInspectorModal.tsx`)
- Opens with Framer Motion scale/fade (`180ms` ease-out) over `bg-black/40 backdrop-blur-[2px]`.
- Keyboard support: `Escape` closes; `ArrowLeft` / `ArrowRight` cycles between sample cards.
- Top bar: Project title, `Sample Audit` badge, block switcher pills (`02 Audit`, `03 Triage`, `04 Copy Diff`, `08 Posts`, `09 Live Buyers`, `10 Tools`, `12 Competitors`), Prev/Next buttons, `"Scan Your Own Repo →"` CTA, and close button.
- Split 8/4 body: Left `#FAFAFA` interactive preview stage (working platform tabs and `Copy` buttons with `Copied ✓` toast); Right `#FFFFFF` metadata sidebar with score breakdown, detected stack, and inline URL/repo quick-scan form.
```

---

## PROMPT 12 — Real-Time SSE Scanning Animation HUD

```prompt
Build `components/scan/LiveScanTelemetryModal.tsx` connected to `EventSource('/api/scans/${projectId}/stream')` so scanning feels alive, fast, and transparent using GPU-accelerated Framer Motion animations.

### Visual & Functional Architecture
- Centered card (`max-w-[700px] w-full rounded-2xl bg-white border border-[#E4E4E7] p-6`).
- **Top HUD Header:** Project name + live elapsed mono clock (`00:19s`) + real backend `progress_pct%` pill + `"You can leave this page—we'll email you when ready"` subtle caption.
- **Live Animated Stage (`h-48 rounded-xl bg-[#FAFAFA] border border-[#E4E4E7] my-5 relative overflow-hidden flex items-center justify-center`):**
  Uses `AnimatePresence mode="wait"` to render a bespoke minimalist animation for every backend `animation_type`:
  1. `intake_sync`: Syncs founder question chips (`B2B SaaS`, `$0 Budget`, `Target ICP`) cleanly into a central core node.
  2. `code_beam`: Monospaced repo file paths (`active_artifact`) scrolling cleanly under a sweeping `2px` emerald horizontal laser line.
  3. `shield_pulse`: Concentric `1px` emerald/amber pulse rings testing `HTTPS`, `HSTS`, `CSP`, `/terms`, and `/privacy` pills.
  4. `competitor_diff`: Two parallel columns sliding side-by-side highlighting `+/-` feature differences against discovered rivals.
  5. `diff_morph`: Struck-through red jargon tags dissolving and morphing into an emerald outcome card (`layoutId`).
  6. `radar_sweep`: Hairline circular radar grid with a continuous rotating sweep beam (`rotate: 360`, linear loop) as `Reddit`, `X`, and `HN` dots ping in.
  7. `tool_orbit`: Official brand icons (`Sentry`, `PostHog`, `Resend`, `Ideogram`, `Screen Studio`, `Meta Ad Library`) snapping into Mobbin grid slots via `spring({ stiffness: 420, damping: 32 })`.
- **Stage Checklist & Progressive Unlock Banner:**
  - 7 clear stages with emerald checkmarks for completed items and active pulse on the running step.
  - Live pill counter (`"2 of 12 blocks unlocked"`) that smoothly transitions to the 12-Block Workspace as soon as `block_01_xray` and `block_02_audit_100` arrive, while continuing to hydrate remaining blocks live in the background!
```

---

## PROMPT 13 — Complete 12-Block Post-Scan Workspace UI

```prompt
Build `components/workspace/TwelveBlockWorkspace.tsx` and dedicated block renderers in `components/workspace/blocks/` consuming `GET /api/scans/[projectId]/blocks` + live SSE `block_unlock` refreshes.

### Workspace Shell
- **Sticky Header (`h-14 border-b border-[#E4E4E7] bg-white/90 backdrop-blur-md px-6 flex items-center justify-between`):**
  - Left: TractionDiff `+/-` mark + Project Name + `Scan Complete · 12/12 Blocks` emerald pill.
  - Center: Repo & Live URL pill + `"Edit Intake Answers"` button.
  - Right: Overall Score badge (`62/100`) + `"Unlock Full Report — $29"` black pill CTA (hidden when `isPaid`).
- **Two-Column Layout (`max-w-[1380px] mx-auto grid grid-cols-1 lg:grid-cols-[250px_1fr] gap-8 px-6 py-8`):**
  - **Left Sticky Block Navigator (`01` through `12`):** Numbered links with smooth scroll/section highlight, live unlocked dot vs. `Lock` icon for premium blocks.
  - **Right Separated Block Sections (`space-y-8`):** Every block renders inside its own distinct `rounded-2xl bg-white border border-[#E4E4E7] p-6` container with Framer Motion reveal (`initial={{ opacity: 0, y: 14 }}`, `animate={{ opacity: 1, y: 0 }}`):
    - **Block 01 (`Product X-Ray` — FREE):** Stack badges, feature table with clickable `source_ref` chips, and 3 Micro-ICP cards.
    - **Block 02 (`100-Pt Audit & Failure Autopsy` — FREE):** Animated count-up score (`62 / 100`), verdict badge, 8 horizontal pillar bars (`Domain`, `UI/UX`, `Features`, `Security HSTS/CSP`, `Terms`, `Privacy`, `Positioning`, `Distribution`) with expandable fix checklists, and crimson `"Why This SaaS Fails"` root-cause cards.
    - **Block 03 (`Required vs. Waste Features`):** Two-column emerald `+ REQUIRED TO WIN` vs. crimson `- WASTE TO BUILD NOW` with `-14h saved` mono badges.
    - **Block 04 (`Platform Gaps & Copy Diff`):** Side-by-side `- BEFORE` vs. `+ AFTER` hero/subheadline diff, jargon flag table, and 1-click `"Copy JSX Hero"` button (`whileTap={{ scale: 0.97 }}` + `Copied ✓` swap).
    - **Block 05 (`Marketing & Product Strategy`):** Positioning banner, weekly strategy cards, product upgrades, and Free Side-Car Lead Magnet box.
    - **Block 06 (`Get Users, Sales & Retention`):** 0→10→100 roadmap, sales conversion levers, and Day-1 / Day-7 / Day-30 stickiness timeline.
    - **Block 07 (`Ads & Cold DMs`):** Free organic ad plays, Paid Ads table (with prerequisite gates, `$50–$500` budget caps, & stop-loss rules), and 4 tabbed Cold DM + Day-4 follow-up scripts with 1-click Copy.
    - **Block 08 (`Sample Launch Posts`):** Platform switcher tabs (`X Thread`, `Threads`, `Reddit`, `Show HN`, `Product Hunt`) with char counters, mod safety notes, and 1-click `Copy Post`.
    - **Block 09 (`Live Pain-Point Posts & Communities`):** Curated Niche Communities strip + 3-column Mobbin grid of live `radar_signals` cards (`X`, `Reddit`, `HN`, `Threads`, `IndieHackers`), intent badge, status tabs (`New`, `Copied`, `Replied`, `Dismissed`), verbatim pain quote, community warning, `Copy Peer Reply`, `Copy DM`, and `Open Thread`. Persistent safety note: `"TractionDiff never posts for you."` Free users see 1 full card + up to 2 locked metadata teaser cards + `+N hidden leads` banner.
    - **Block 10 (`Recommended SaaS & Creative Tools` — FREE):** Segmented category switcher (`All`, `SaaS & Dev`, `Ads Making`, `Writing`, `Image Gen`, `Video Gen`) + `Free Only` toggle + live DB catalog count badge. Renders a 4-column Mobbin card grid displaying each tool's official icon (`<img src={tool.icon.primarySvgUrl} onError={fallbackFaviconUrl} />`), `FREE`/`FREEMIUM`/`PAID` badge, missing-stack alert tag (e.g., `Sentry • Missing`), and external link.
    - **Block 11 (`How to Use AI Properly`):** Stack-specific AI coding guardrails, AI security checks, and Wrong vs. Right Anti-Slop Marketing table.
    - **Block 12 (`Competitor Side-by-Side Comparison`):** Competitor tabs + sticky comparison table (`Capability | Your SaaS | Competitor | Winner` with emerald/crimson winner pills), `"How Their Best Feature Works"` breakdown cards, `"Features They Have That You Don't"` (`must_match` / `skip_bloat` tags), and a highlighted `"New Differentiated Features to Beat Everyone"` roadmap grid.
    - **Server-Redacted Gate (`ServerRedactedGate.tsx`):** Whenever `block.locked === true` (`payload === null`), render a clean unlock card showing the block title, exact value unlocked, and `"Unlock All 12 Blocks + 24 Live Buyers — $29 One-Time"` CTA (zero blurred fake DOM content, zero fake countdowns).
```

---

## PROMPT 14 — Pricing, FAQ, Launch Ops, Data Controls & Final Verification Gate

```prompt
Finish the launch-critical sections, operational tooling, and automated verification suite so TractionDiff is production-ready.

### 1. Mobbin Pricing & Minimalist FAQ (`components/landing/MobbinPricingAndFaq.tsx`)
- Two-column comparison (`max-w-[920px] mx-auto`):
  - **Free Teaser (`$0`):** Intake Analysis, Block 01 (X-Ray), Block 02 (100-Pt Audit & Failure Autopsy), Block 10 (Matched SaaS + Creative Tools with Icons), and 1 Unlocked Live Buyer Lead + 2 Teaser Previews.
  - **Validation Pass (`$29 one-time`, `border-2 border-[#09090B]`):** Unlocks all 12 Blocks (including Side-by-Side Competitor Matrix, Required vs. Waste Triage, Copy Diff JSX Export, Ads & Cold DMs, X/Threads/Reddit/HN/PH Launch Posts, AI Playbook, and up to 24 Live Buyer Threads) + `"10 Live Buyers or Full Refund"` emerald guarantee callout.
  - **Live Radar Pro (`$49/mo` — Waitlist Only in v0.1):** Clean email waitlist capture saving to `waitlist` table.
- 5-question hairline FAQ accordion (`AnimatePresence`) covering read-only GitHub access, zero auto-posting, source-code retention, pre-launch repo-only scans, and refund policy.

### 2. Launch Operations & Privacy Controls
- **Resend Emails (`lib/clients/resend.ts`):** Send only `"Your TractionDiff 12-Block Audit is Ready"` (with link) and `"Payment Receipt — Validation Pass"`. Never put raw repo code or DMs in emails.
- **Sentry & PostHog:** Scrub secrets, tokens, and source contents before sending to Sentry; emit funnel events (`intake_completed`, `scan_started`, `scan_ready`, `paywall_viewed`, `checkout_started`, `paid`, `reply_copied`, `tool_clicked`).
- **Account & Deletion Page (`/app/account`):** Explains read-only GitHub access and exposes `"Delete Project"` (cascading all 12 blocks, competitors, telemetry, intake, and radar rows) and `"Delete Account"`.

### 3. Final End-to-End Verification Gate (Must Pass 100%)
Run and verify all checks before declaring done:
1. `npm run typecheck && npm run lint && npm test && npm run build` — zero errors.
2. Secret & Legacy Grep Check:
   - Zero matches for `SUPABASE_SERVICE_ROLE_KEY` or `provider_token` under `app/` or `components/`.
   - Zero matches for `JSON.parse` inside `lib/ai/`.
   - Zero matches for `proofgate` outside ADR history docs.
3. Database & RLS: Run `npm run verify:rls` and confirm `scan_telemetry`, `project_blocks`, and `project_competitors` are in `supabase_realtime`.
4. Live Happy Path: Submit intake answers + a real GitHub repo/URL -> verify SSE animations (`code_beam`, `shield_pulse`, `competitor_diff`, `radar_sweep`, `tool_orbit`, `block_unlock`) -> confirm all 12 blocks write to DB -> confirm unpaid JSON strips Blocks `03–09`, `11`, `12` -> replay a signed test webhook twice and verify exactly 1 payment row + instant full unlock.
```
