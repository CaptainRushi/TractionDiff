# Graph Report - TractionDiff  (2026-12-12)

## Corpus Check
- 231 files · ~257,607 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 17 file(s) not represented in the graph (top: (none) 14, .example 1, .ico 1)

## Summary
- 1045 nodes · 2575 edges · 66 communities (46 shown, 20 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 10 edges (avg confidence: 0.89)
- Token cost: 72,033 input · 2,437 output

## Graph Freshness
- Built from commit: `61b3bb39`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- [projectId]/page.tsx
- payments.ts
- createClient
- TractionDiff v2 — Complete Wired Backend Architecture (Questions System, Competitor Side-by-Side Engine, Creative & SaaS Tools Stack, & Pain-Point Radar)
- MobbinLandingClient.tsx
- dependencies
- shadcn component config
- TypeScript config
- schemas.ts
- Dev dependencies
- Product documentation set
- Package scripts
- Design System: TractionDiff
- Env checker script
- eslint.config.mjs
- Domain types
- refresh-radar.ts
- Agent guidelines
- UI spec doc
- Rules doc
- Build memory log
- Decision log
- Env setup doc
- Security doc
- QA test plan
- Launch checklist
- CI/CD doc
- Agent commands doc
- Definition of done
- Build kit PRD
- Product blueprint
- report-brief.tsx
- TractionDiff — Complete Backend Architecture & Full Working Implementation Guide
- radar-list.tsx
- block-content.tsx
- scrub.ts
- ai/guardrails.ts
- project-blocks.ts
- lucide-react
- steps
- full-platform-scan.ts
- TractionDiff
- app/layout.tsx
- dependencies
- Platform redesign
- TractionDiff — Master Full-Stack Feature Build Guide & Deep AI Coding Agent Prompts
- catalog-engine.ts
- competitors.ts
- report-workspace.tsx
- verify-rls.ts
- Button
- ElevenBlockWorkspace.tsx
- pricing/page.tsx
- website-probe.ts
- wrapUntrusted
- full-platform-scan.ts
- read-sources.ts
- TractionDiff — Implementation & Verification Report
- report/page.tsx
- serper.ts
- scan-progress.tsx
- firecrawl.ts
- Surface Brief: TractionDiff Platform (Mobbin Visual System)

## God Nodes (most connected - your core abstractions)
1. `Button()` - 51 edges
2. `createClient()` - 41 edges
3. `lucide-react` - 39 edges
4. `next` - 39 edges
5. `Badge()` - 37 edges
6. `zod` - 37 edges
7. `react` - 33 edges
8. `ProjectPage()` - 28 edges
9. `LIMITS` - 25 edges
10. `vitest` - 25 edges

## Surprising Connections (you probably didn't know these)
- `Storage and access` --references--> `readReport()`  [INFERRED]
  docs/19-MODULAR-REPORTS.md → lib/blocks/read.ts
- `Gaps between the suite and the code` --references--> `readReport()`  [INFERRED]
  docs/20-VERIFICATION-REPORT.md → lib/blocks/read.ts
- `How the Animation Event Bus Works` --references--> `emitTelemetry()`  [INFERRED]
  TRACTIONDIFF_BACKEND_ARCHITECTURE.md → lib/inngest/functions/project-blocks.ts
- `What the QA gates show` --references--> `redactBlocks()`  [INFERRED]
  docs/20-VERIFICATION-REPORT.md → lib/blocks/read.ts
- `POST()` --calls--> `createClient()`  [EXTRACTED]
  app/api/scans/[projectId]/regenerate/route.ts → lib/supabase/server.ts

## Import Cycles
- None detected.

## Communities (66 total, 20 thin omitted)

### Community 0 - "[projectId]/page.tsx"
Cohesion: 0.17
Nodes (33): BREAKDOWN, CopyDiff(), Feature, FeatureInventory(), GROUPS, Guardrails(), SECTIONS, Paywall() (+25 more)

### Community 1 - "payments.ts"
Cohesion: 0.13
Nodes (20): POST(), body, { record, send, after, revalidatePath }, signature, buildCheckoutUrl(), hmac(), IdSchema, LemonSchema (+12 more)

### Community 2 - "createClient"
Cohesion: 0.17
Nodes (14): GET(), GET(), deleteProject(), DeleteProjectSchema, appOrigin(), GET(), stringOrNull(), POST() (+6 more)

### Community 3 - "TractionDiff v2 — Complete Wired Backend Architecture (Questions System, Competitor Side-by-Side Engine, Creative & SaaS Tools Stack, & Pain-Point Radar)"
Cohesion: 0.10
Nodes (20): 10. Frontend Wiring Contract & Animation Telemetry Map, 11. Verification Checklist & Coding Agent Execution Prompt, 1. Connected End-to-End Architecture, 2. Additive Database Migration, 3. Common & Adaptive SaaS Questions System, 4. Competitor Discovery & Side-by-Side Comparison Scanner, 5. Live Pain-Point Posts Scanner, 6. Expanded Tools & Creative Platforms Catalog (+12 more)

### Community 4 - "MobbinLandingClient.tsx"
Cohesion: 0.05
Nodes (60): Home(), AuditInspectorModal(), AuditInspectorModalProps, defaultBlockForVariant(), INSPECTOR_BLOCKS, POST_TABS, PostChannel, AuditPreviewCard() (+52 more)

### Community 5 - "dependencies"
Cohesion: 0.12
Nodes (15): @octokit/rest@^22.0.1, posthog-js@^1.458.0, react-dom@19.3.1, resend@^6.43.0, server-only@^0.0.1, shadcn@^4.24.1, name, private (+7 more)

### Community 6 - "shadcn component config"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 7 - "TypeScript config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 8 - "schemas.ts"
Cohesion: 0.05
Nodes (41): Block03FeatureTriageSchema, Block07AdsColdDmSchema, Block08SamplePostsSchema, Block09RadarCommunitiesSchema, ChannelItemSchema, CompetitorCandidatesSchema, CopyAudit, CopyAuditSchema (+33 more)

### Community 9 - "Dev dependencies"
Cohesion: 0.14
Nodes (14): devDependencies, tailwindcss@4.3.3, @tailwindcss/turbopack@4.3.3, @types/node@^22.20.7, @types/react@^19, @types/react-dom@^19, typescript@^5, vitest@^5.1.2 (+6 more)

### Community 10 - "Product documentation set"
Cohesion: 0.12
Nodes (15): Docs 00 Prd, Docs 01 Architecture, Docs 02 Repo Structure, Docs 03 Data Model, Docs 04 Api Contracts, Docs 05 Ai Prompt Spec, Docs 07 Phases 2Day, Docs 15 Cost Model (+7 more)

### Community 11 - "Package scripts"
Cohesion: 0.22
Nodes (9): scripts, build, check:env, dev, lint, start, test, typecheck (+1 more)

### Community 12 - "Design System: TractionDiff"
Cohesion: 0.08
Nodes (23): Buttons, Cards / Containers, Chips & Badges, Colors, Components, Design System: TractionDiff, Do:, Do's and Don'ts (+15 more)

### Community 13 - "Env checker script"
Cohesion: 0.33
Nodes (6): buildTime, has(), optional, runtime, runtimeRequired, show()

### Community 14 - "eslint.config.mjs"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^10, eslint-config-next@16.5.1, eslint, eslint-config-next

### Community 16 - "refresh-radar.ts"
Cohesion: 0.14
Nodes (22): buildReplyPrompt(), REPLY_SYSTEM, buildIntentPrompt(), INTENT_SYSTEM, IntentScore, HnHit, normalizeHnHits(), searchHN() (+14 more)

### Community 34 - "report-brief.tsx"
Cohesion: 0.10
Nodes (31): errors, Field(), models, NewProjectPage(), pricePoints, Select(), sourceDefaults(), stages (+23 more)

### Community 35 - "TractionDiff — Complete Backend Architecture & Full Working Implementation Guide"
Cohesion: 0.06
Nodes (31): 10. Durable 12-Step Inngest Orchestrator, 11. Backend API Routes, 12. Frontend Progressive Block Hydration & Framer Motion Animation Contract, 13. Environment Variables & Deployment Checklist, 1. System Architecture & Modular Block Blueprint, 2. Real-Time Scanning & Action Animation Architecture, 3. Complete Directory Structure, 4. PostgreSQL + `pgvector` Database Schema & RLS (+23 more)

### Community 36 - "radar-list.tsx"
Cohesion: 0.13
Nodes (21): queueRadarRefresh(), retryRadar(), RetryRadarSchema, setSignalStatus(), SetStatusSchema, CopyButton(), platforms, Props (+13 more)

### Community 37 - "block-content.tsx"
Cohesion: 0.16
Nodes (26): AdsPlaybook(), Audit(), BlockContent(), Communities(), CopyDiffBlock(), label(), Posts(), StructuredContent() (+18 more)

### Community 38 - "scrub.ts"
Cohesion: 0.21
Nodes (10): onRouterTransitionStart, onRequestError, register(), ALLOWED_CONTEXTS, ScrubbableEvent, scrubSentryEvent(), ScrubUser, sentryOptions() (+2 more)

### Community 39 - "ai/guardrails.ts"
Cohesion: 0.31
Nodes (7): GENERIC_CHANNELS, GuardrailValidation, isGenericChannel(), base, validateGuardrails(), Guardrails, GuardrailSchema

### Community 40 - "project-blocks.ts"
Cohesion: 0.13
Nodes (17): sections, AnimationTypeSchema, Block02Audit100Schema, Block04GapsDiffSchema, BLOCK_SCHEMAS, BlockKey, BLOCKS, PILLAR_WEIGHTS (+9 more)

### Community 41 - "lucide-react"
Cohesion: 0.17
Nodes (15): instant, IntentMeter(), HeroReport(), sampleCopy, SampleReport(), ScoreRing(), ThemeToggle(), WorkspaceNav() (+7 more)

### Community 42 - "steps"
Cohesion: 0.08
Nodes (24): env, runs-on, steps, timeout-minutes, concurrency, cancel-in-progress, group, NEXT_TELEMETRY_DISABLED (+16 more)

### Community 43 - "full-platform-scan.ts"
Cohesion: 0.18
Nodes (18): DELETE(), GET, maxDuration, POST, PUT, buildGuardrailsPrompt(), GUARDRAILS_SYSTEM, inngest (+10 more)

### Community 44 - "TractionDiff"
Cohesion: 0.18
Nodes (10): Brand Commitments, Capabilities and Constraints, Evidence on Hand, Operating Context, Platform, Positioning, Product, Product Principles (+2 more)

### Community 45 - "app/layout.tsx"
Cohesion: 0.22
Nodes (9): geistMono, geistSans, metadata, RootLayout(), ThemeProvider(), Toaster(), sonner@^2.0.8, next-themes (+1 more)

### Community 46 - "dependencies"
Cohesion: 0.10
Nodes (21): dependencies, ai@^7.1.3, @ai-sdk/anthropic@^4.0.118, class-variance-authority@^0.7.1, cn@^0.5.2, firecrawl@^4.58.0, inngest@^4.27.0, lucide-react@^1.89.0 (+13 more)

### Community 48 - "TractionDiff — Master Full-Stack Feature Build Guide & Deep AI Coding Agent Prompts"
Cohesion: 0.11
Nodes (17): Master Feature Index (All 14 Build Prompts), PROMPT 00 — Master Agent Rules, Cost Caps & Mobbin Design Tokens, PROMPT 01 — Complete PostgreSQL + `pgvector` Database Schema, Realtime & RLS, PROMPT 02 — Interactive SaaS Discovery Questions System (Backend + UI), PROMPT 03 — Deep Scanners: GitHub Repo, Website, Security Headers, Domain & Legal Auditor, PROMPT 04 — Category Competitor Discovery & Side-by-Side Comparison Engine, PROMPT 05 — Multi-Platform Live Pain-Point & Feature-Request Radar, PROMPT 06 — Expanded SaaS & Creative Tools Catalog + Official Brand Icons Engine (+9 more)

### Community 49 - "catalog-engine.ts"
Cohesion: 0.12
Nodes (22): GET(), Input, categoryLabel(), categoryNames, creative, pricingLabels, priority, shelves (+14 more)

### Community 50 - "competitors.ts"
Cohesion: 0.19
Nodes (13): languageModel(), MODELS, requireEnv(), runStructured(), SearchResponse, searchTavily(), intakeFollowUp, AGGREGATORS (+5 more)

### Community 51 - "report-workspace.tsx"
Cohesion: 0.15
Nodes (14): POST(), currentSection(), defaultSection(), orderedKeys, sections, subscribeToSection(), BlockKeySchema, TelemetrySchema (+6 more)

### Community 52 - "verify-rls.ts"
Cohesion: 0.28
Nodes (7): admin, check(), passwordA, passwordB, readDenied(), stamp, writeDenied()

### Community 53 - "Button"
Cohesion: 0.17
Nodes (15): DeleteAccountButton(), DeleteProjectButton(), AppPage(), GlobalError(), PreviewTab, SAMPLE_FEATURES, SAMPLE_RADAR, SourceMode (+7 more)

### Community 54 - "ElevenBlockWorkspace.tsx"
Cohesion: 0.10
Nodes (20): AuditPayloadSchema, BlockContent(), BlockEnvelopeSchema, CopyDiffPayloadSchema, ElevenBlockResponse, ElevenBlockResponseSchema, ElevenBlockWorkspace(), ElevenBlockWorkspaceProps (+12 more)

### Community 55 - "pricing/page.tsx"
Cohesion: 0.20
Nodes (11): AppLayout(), instant, instant, waitlistMessage, WorkspaceShowcase(), BrandMark(), FooterStage(), LETTERS (+3 more)

### Community 56 - "website-probe.ts"
Cohesion: 0.22
Nodes (9): HEADER_NAMES, HOSTED_SUBDOMAINS, pageEvidence(), probeWebsite(), readWebsite(), isPrivateAddress(), isPublicHttpUrl(), PAGE_SCORES (+1 more)

### Community 57 - "wrapUntrusted"
Cohesion: 0.28
Nodes (8): buildExtractPrompt(), EXTRACT_SYSTEM, wrapUntrusted(), SYSTEM_PREAMBLE, buildCopyPrompt(), COPY_SYSTEM, BLOCK_SYSTEM, INSTRUCTIONS

### Community 58 - "full-platform-scan.ts"
Cohesion: 0.05
Nodes (46): access(), GET(), Params, POST(), GET(), maxDuration, mock, params (+38 more)

### Community 59 - "read-sources.ts"
Cohesion: 0.31
Nodes (12): client(), fetchRepoFiles(), GitHubAuthError, isAuthError(), listRepoTree(), parseRepo(), PATH_SCORES, RepoFile (+4 more)

### Community 60 - "TractionDiff — Implementation & Verification Report"
Cohesion: 0.15
Nodes (12): Decisions for you, Gaps between the suite and the code, In short, Sources, TractionDiff — Implementation & Verification Report, Uncommitted work, What is built, What the QA gates show (+4 more)

### Community 61 - "report/page.tsx"
Cohesion: 0.42
Nodes (6): Loading(), ReportPreview(), ReportPreviewContent(), Logo(), Skeleton(), sampleReport()

### Community 62 - "serper.ts"
Cohesion: 0.31
Nodes (9): normalizeSerperResults(), platformForSite(), publishedAt(), requestSearch(), searchRecent(), searchWeb(), SerperError, SerperResponse (+1 more)

### Community 63 - "scan-progress.tsx"
Cohesion: 0.40
Nodes (4): ProjectProgress, STAGES, StatusResponse, track()

### Community 64 - "firecrawl.ts"
Cohesion: 0.80
Nodes (5): client(), FirecrawlQuotaError, isQuotaError(), mapSite(), scrapePages()

## Knowledge Gaps
- **19 isolated node(s):** `Docs 02 Repo Structure`, `Docs 03 Data Model`, `Docs 05 Ai Prompt Spec`, `Docs 15 Cost Model`, `Readme` (+14 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 404 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **20 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `zod` connect `report-workspace.tsx` to `[projectId]/page.tsx`, `payments.ts`, `createClient`, `report-brief.tsx`, `radar-list.tsx`, `block-content.tsx`, `MobbinLandingClient.tsx`, `dependencies`, `schemas.ts`, `project-blocks.ts`, `full-platform-scan.ts`, `dependencies`, `refresh-radar.ts`, `catalog-engine.ts`, `competitors.ts`, `ElevenBlockWorkspace.tsx`, `full-platform-scan.ts`, `serper.ts`?**
  _High betweenness centrality (0.102) - this node is a cross-community bridge._
- **What connects `Docs 02 Repo Structure`, `Docs 03 Data Model`, `Docs 05 Ai Prompt Spec` to the rest of the system?**
  _19 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `payments.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12923076923076923 - nodes in this community are weakly interconnected._
- **Why does `next` connect `createClient` to `[projectId]/page.tsx`, `payments.ts`, `report-brief.tsx`, `radar-list.tsx`, `MobbinLandingClient.tsx`, `dependencies`, `project-blocks.ts`, `lucide-react`, `app/layout.tsx`, `dependencies`, `catalog-engine.ts`, `report-workspace.tsx`, `Button`, `ElevenBlockWorkspace.tsx`, `pricing/page.tsx`, `full-platform-scan.ts`, `report/page.tsx`, `scan-progress.tsx`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Should `TractionDiff v2 — Complete Wired Backend Architecture (Questions System, Competitor Side-by-Side Engine, Creative & SaaS Tools Stack, & Pain-Point Radar)` be split into smaller, more focused modules?**
  _Cohesion score 0.09523809523809523 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `[projectId]/page.tsx`, `report-brief.tsx`, `radar-list.tsx`, `block-content.tsx`, `MobbinLandingClient.tsx`, `dependencies`, `project-blocks.ts`, `app/layout.tsx`, `dependencies`, `catalog-engine.ts`, `report-workspace.tsx`, `Button`, `ElevenBlockWorkspace.tsx`, `pricing/page.tsx`, `scan-progress.tsx`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **Should `MobbinLandingClient.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05136986301369863 - nodes in this community are weakly interconnected._