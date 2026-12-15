# Graph Report - TractionDiff  (2026-12-13)

## Corpus Check
- 299 files · ~362,057 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 18 file(s) not represented in the graph (top: (none) 15, .example 1, .ico 1)

## Summary
- 1395 nodes · 3681 edges · 89 communities (67 shown, 22 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 22 edges (avg confidence: 0.87)
- Token cost: 72,033 input · 2,437 output

## Graph Freshness
- Built from commit: `d00bb2eb`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- sample-report.tsx
- payments.ts
- [projectId]/page.tsx
- TractionDiff v2 — Complete Wired Backend Architecture (Questions System, Competitor Side-by-Side Engine, Creative & SaaS Tools Stack, & Pain-Point Radar)
- MobbinLandingClient.tsx
- tokens.ts
- shadcn component config
- TypeScript config
- schemas.ts
- Dev dependencies
- Product documentation set
- Package scripts
- Design System: TractionDiff
- Env checker script
- AuditPreviewCard.tsx
- Domain types
- scraper-agent.ts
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
- dialog.tsx
- TractionDiff — Complete Backend Architecture & Full Working Implementation Guide
- createAgentTools
- redact.ts
- scrub.ts
- [projectId]/actions.ts
- runtime.ts
- website.ts
- steps
- next
- TractionDiff
- app/layout.tsx
- package.json
- Platform redesign
- TractionDiff — Master Full-Stack Feature Build Guide & Deep AI Coding Agent Prompts
- full-platform-scan.ts
- SaasDiscoveryWizard.tsx
- limits.ts
- verify-rls.ts
- tools.ts
- ElevenBlockWorkspace.tsx
- main.py
- website-probe.ts
- models.ts
- getAuthUserId
- MobbinScanTelemetryHud.tsx
- TractionDiff — Implementation & Verification Report
- agent-reach.ts
- text.ts
- block-content.tsx
- zod
- Surface Brief: TractionDiff Platform (Mobbin Visual System)
- AuditInspectorModal.tsx
- v2-types.ts
- session.ts
- view.ts
- workspace-showcase.tsx
- ReportWorkspace
- react
- lucide-react
- tools-catalog.ts
- LiveScanTelemetryModal.tsx
- MobbinEditorialHero.tsx
- v2-adapter.test.ts
- openrouter.ts
- TractionDiff Agent Reach Bridge
- resend.ts
- TwelveBlockWorkspace.tsx
- payments/route.ts
- utils.ts
- firecrawl.ts
- payments/route.test.ts
- redact.test.ts
- MobbinHero.tsx
- TOOL-CATALOG-SOURCES.md

## God Nodes (most connected - your core abstractions)
1. `react` - 55 edges
2. `lucide-react` - 50 edges
3. `zod` - 43 edges
4. `next` - 42 edges
5. `LIMITS` - 39 edges
6. `truncate()` - 36 edges
7. `vitest` - 36 edges
8. `getAuthUserId()` - 34 edges
9. `createClient()` - 34 edges
10. `Button()` - 32 edges

## Surprising Connections (you probably didn't know these)
- `Storage and access` --references--> `readReport()`  [INFERRED]
  docs/19-MODULAR-REPORTS.md → lib/blocks/read.ts
- `Gaps between the suite and the code` --references--> `readReport()`  [INFERRED]
  docs/20-VERIFICATION-REPORT.md → lib/blocks/read.ts
- `How the Animation Event Bus Works` --references--> `emitTelemetry()`  [INFERRED]
  TRACTIONDIFF_BACKEND_ARCHITECTURE.md → lib/inngest/functions/project-blocks.ts
- `What the QA gates show` --references--> `redactBlocks()`  [INFERRED]
  docs/20-VERIFICATION-REPORT.md → lib/blocks/read.ts
- `GalleryToolbar()` --indirect_call--> `field()`  [INFERRED]
  components/landing/GalleryToolbar.tsx → app/app/new/actions.ts

## Import Cycles
- None detected.

## Communities (89 total, 22 thin omitted)

### Community 0 - "sample-report.tsx"
Cohesion: 0.15
Nodes (15): IntentMeter(), HeroReport(), sampleCopy, SampleReport(), ScoreRing(), badgeVariants, Tabs(), TabsContent() (+7 more)

### Community 1 - "payments.ts"
Cohesion: 0.18
Nodes (15): hmac(), LemonSchema, parseLemon(), parseStripe(), PaymentEvent, PaymentProvider, ProjectIdSchema, provider() (+7 more)

### Community 2 - "[projectId]/page.tsx"
Cohesion: 0.28
Nodes (12): instant, ProjectPage(), ProjectWorkspaceClient(), readReport(), buildCheckoutUrl(), buildTwelveBlocksFromV01(), hasValidationPass(), isPaymentBypassed() (+4 more)

### Community 3 - "TractionDiff v2 — Complete Wired Backend Architecture (Questions System, Competitor Side-by-Side Engine, Creative & SaaS Tools Stack, & Pain-Point Radar)"
Cohesion: 0.10
Nodes (20): 10. Frontend Wiring Contract & Animation Telemetry Map, 11. Verification Checklist & Coding Agent Execution Prompt, 1. Connected End-to-End Architecture, 2. Additive Database Migration, 3. Common & Adaptive SaaS Questions System, 4. Competitor Discovery & Side-by-Side Comparison Scanner, 5. Live Pain-Point Posts Scanner, 6. Expanded Tools & Creative Platforms Catalog (+12 more)

### Community 4 - "MobbinLandingClient.tsx"
Cohesion: 0.21
Nodes (14): GalleryFilterToolbar(), GalleryFilterToolbarProps, SHOWCASE_CATEGORIES, SHOWCASE_SEGMENTS, ShowcaseCategory, ShowcaseSortOption, MobbinLandingClient(), MobbinLandingClientProps (+6 more)

### Community 5 - "tokens.ts"
Cohesion: 0.12
Nodes (17): FAQ_ITEMS, FREE_FEATURES, PASS_FEATURES, FAQS, MOBBIN_CARD_STAGE, MOBBIN_COLORS, MOBBIN_EASE, MOBBIN_INNER_FRAME (+9 more)

### Community 6 - "shadcn component config"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 7 - "TypeScript config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 8 - "schemas.ts"
Cohesion: 0.06
Nodes (35): GENERIC_CHANNELS, GuardrailValidation, isGenericChannel(), base, validateGuardrails(), AgentToolTraceSchema, AnimationTypeSchema, Block03FeatureTriageSchema (+27 more)

### Community 9 - "Dev dependencies"
Cohesion: 0.11
Nodes (19): eslintConfig, devDependencies, eslint@^10, eslint-config-next@16.5.1, tailwindcss@4.3.3, @tailwindcss/turbopack@4.3.3, @types/node@^22.20.7, @types/react@^19 (+11 more)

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
Cohesion: 0.29
Nodes (6): buildTime, has(), optional, runtime, runtimeRequired, show()

### Community 14 - "AuditPreviewCard.tsx"
Cohesion: 0.30
Nodes (10): AuditInspectorModalProps, AuditPreviewCard(), AuditPreviewCardProps, AuditVariantFrame(), CopyVariantFrame(), RadarVariantFrame(), ToolsVariantFrame(), AuditShowcaseGrid() (+2 more)

### Community 16 - "scraper-agent.ts"
Cohesion: 0.12
Nodes (26): key, platforms, recentCandidates(), AgentToolName, buildReplyPrompt(), REPLY_SYSTEM, buildExtractPrompt(), EXTRACT_SYSTEM (+18 more)

### Community 34 - "dialog.tsx"
Cohesion: 0.36
Nodes (10): DeleteConfirmationControls(), Dialog(), DialogContent(), DialogDescription(), DialogFooter(), DialogHeader(), DialogOverlay(), DialogPortal() (+2 more)

### Community 35 - "TractionDiff — Complete Backend Architecture & Full Working Implementation Guide"
Cohesion: 0.06
Nodes (31): 10. Durable 12-Step Inngest Orchestrator, 11. Backend API Routes, 12. Frontend Progressive Block Hydration & Framer Motion Animation Contract, 13. Environment Variables & Deployment Checklist, 1. System Architecture & Modular Block Blueprint, 2. Real-Time Scanning & Action Animation Architecture, 3. Complete Directory Structure, 4. PostgreSQL + `pgvector` Database Schema & RLS (+23 more)

### Community 36 - "createAgentTools"
Cohesion: 0.21
Nodes (12): createAgentTools(), tools(), normalizeSerperResults(), platformForSite(), publishedAt(), requestSearch(), searchRecent(), searchWeb() (+4 more)

### Community 37 - "redact.ts"
Cohesion: 0.10
Nodes (18): ChannelItemSchema, DeadZoneChannelSchema, JargonFlagSchema, MoneyTrapSchema, ScoreBreakdownSchema, SpendRuleSchema, ToolStackItemSchema, ChannelItem (+10 more)

### Community 38 - "scrub.ts"
Cohesion: 0.21
Nodes (10): onRouterTransitionStart, onRequestError, register(), ALLOWED_CONTEXTS, ScrubbableEvent, scrubSentryEvent(), ScrubUser, sentryOptions() (+2 more)

### Community 39 - "[projectId]/actions.ts"
Cohesion: 0.27
Nodes (7): queueRadarRefresh(), retryRadar(), RetryRadarSchema, SetStatusSchema, canTransition(), SignalStatus, TRANSITIONS

### Community 40 - "runtime.ts"
Cohesion: 0.13
Nodes (19): Block02Audit100Schema, Block04GapsDiffSchema, BLOCK_SCHEMAS, BlockKey, BLOCKS, PILLAR_WEIGHTS, BLOCK_SYSTEM, buildBlockPrompt() (+11 more)

### Community 41 - "website.ts"
Cohesion: 0.17
Nodes (14): fetchJinaReader(), cleanText(), HEADER_NAMES, HOSTED_SUBDOMAINS, pageEvidence(), probeWebsite(), DEFAULT_READER_DEPS, scanWebsite() (+6 more)

### Community 42 - "steps"
Cohesion: 0.08
Nodes (24): env, runs-on, steps, timeout-minutes, concurrency, cancel-in-progress, group, NEXT_TELEMETRY_DISABLED (+16 more)

### Community 43 - "next"
Cohesion: 0.23
Nodes (14): AuthAwareNavbar(), Home(), AuthAwareNavbar(), instant, PricingPage(), WAITLIST_MSG, AuthAwareNavbar(), ToolsPage() (+6 more)

### Community 44 - "TractionDiff"
Cohesion: 0.18
Nodes (10): Brand Commitments, Capabilities and Constraints, Evidence on Hand, Operating Context, Platform, Positioning, Product, Product Principles (+2 more)

### Community 45 - "app/layout.tsx"
Cohesion: 0.20
Nodes (10): geistMono, metadata, RootLayout(), saansFallback, ThemeProvider(), Toaster(), @clerk/ui@^1.47.5, next-themes@^0.4.6 (+2 more)

### Community 46 - "package.json"
Cohesion: 0.07
Nodes (35): dependencies, ai@^7.1.3, @ai-sdk/anthropic@^4.0.118, class-variance-authority@^0.7.1, @clerk/nextjs@^7.15.0, cn@^0.5.2, firecrawl@^4.58.0, inngest@^4.27.0 (+27 more)

### Community 48 - "TractionDiff — Master Full-Stack Feature Build Guide & Deep AI Coding Agent Prompts"
Cohesion: 0.11
Nodes (17): Master Feature Index (All 14 Build Prompts), PROMPT 00 — Master Agent Rules, Cost Caps & Mobbin Design Tokens, PROMPT 01 — Complete PostgreSQL + `pgvector` Database Schema, Realtime & RLS, PROMPT 02 — Interactive SaaS Discovery Questions System (Backend + UI), PROMPT 03 — Deep Scanners: GitHub Repo, Website, Security Headers, Domain & Legal Auditor, PROMPT 04 — Category Competitor Discovery & Side-by-Side Comparison Engine, PROMPT 05 — Multi-Platform Live Pain-Point & Feature-Request Radar, PROMPT 06 — Expanded SaaS & Creative Tools Catalog + Official Brand Icons Engine (+9 more)

### Community 49 - "full-platform-scan.ts"
Cohesion: 0.10
Nodes (40): AGGREGATORS, compareCompetitors(), CompetitorResearch, hostname(), key, own(), blocks, writeConversionCopy() (+32 more)

### Community 50 - "SaasDiscoveryWizard.tsx"
Cohesion: 0.23
Nodes (14): POST(), createProject(), field(), AdaptiveQuestion, CATEGORIES, CHANNELS, SaasDiscoveryWizard(), ScanSubmitButton() (+6 more)

### Community 51 - "limits.ts"
Cohesion: 0.13
Nodes (17): HnHit, normalizeHnHits(), searchHN(), stripHtml(), hits, buildRadarQueries(), dedupeHits(), normalizeExternalUrl() (+9 more)

### Community 52 - "verify-rls.ts"
Cohesion: 0.28
Nodes (7): admin, check(), passwordA, passwordB, readDenied(), stamp, writeDenied()

### Community 53 - "tools.ts"
Cohesion: 0.11
Nodes (23): GET(), Input, key, postPaths, postSites, queryInput, RepoArtifact, ResearchLink (+15 more)

### Community 54 - "ElevenBlockWorkspace.tsx"
Cohesion: 0.10
Nodes (20): AuditPayloadSchema, BlockContent(), BlockEnvelopeSchema, CopyDiffPayloadSchema, ElevenBlockResponse, ElevenBlockResponseSchema, ElevenBlockWorkspace(), ElevenBlockWorkspaceProps (+12 more)

### Community 55 - "main.py"
Cohesion: 0.08
Nodes (18): canonical_url(), directory_icon(), main(), slug_for(), sql(), _fetch_reddit_public_json(), health(), _parse_doctor_output() (+10 more)

### Community 56 - "website-probe.ts"
Cohesion: 0.17
Nodes (21): getGitHubOAuthToken(), client(), fetchRepoFiles(), GitHubAuthError, isAuthError(), isSafeRepoArtifact(), listRepoTree(), parseRepo() (+13 more)

### Community 57 - "models.ts"
Cohesion: 0.18
Nodes (19): createOpenRouterClient(), DEFAULT_CHEAP_MODEL, DEFAULT_COPY_MODEL, DEFAULT_EMBED_MODEL, DEFAULT_EXTRACT_MODEL, embeddingModel(), FALLBACK_PAIRS, getFallbackModels() (+11 more)

### Community 58 - "getAuthUserId"
Cohesion: 0.11
Nodes (18): GET(), GET(), maxDuration, mock, params, AccountPage(), instant, DeleteProjectButton() (+10 more)

### Community 59 - "MobbinScanTelemetryHud.tsx"
Cohesion: 0.12
Nodes (21): GALLERY_CATEGORIES, GALLERY_SEGMENTS, GalleryCategory, GallerySegment, GallerySort, GalleryToolbar(), BlockCardGlyph(), PreviewFrame() (+13 more)

### Community 60 - "TractionDiff — Implementation & Verification Report"
Cohesion: 0.15
Nodes (12): Decisions for you, Gaps between the suite and the code, In short, Sources, TractionDiff — Implementation & Verification Report, Uncommitted work, What is built, What the QA gates show (+4 more)

### Community 61 - "agent-reach.ts"
Cohesion: 0.21
Nodes (22): BridgeHealthSchema, BridgePostSchema, BridgeSearchResponseSchema, BridgeThreadResponseSchema, BridgeWebResponseSchema, callBridge(), checkHealth(), getBridgeConfig() (+14 more)

### Community 62 - "text.ts"
Cohesion: 0.47
Nodes (3): deriveHeroCopy(), firstHeading(), SECRET_PATTERNS

### Community 63 - "block-content.tsx"
Cohesion: 0.19
Nodes (27): AD_ICONS, AdsPlaybook(), AiPlaybookBlock(), Audit(), BlockContent(), Communities(), CompetitorMatrixBlock(), CopyDiffBlock() (+19 more)

### Community 64 - "zod"
Cohesion: 0.11
Nodes (29): GET, maxDuration, POST, PUT, access(), GET(), Params, POST() (+21 more)

### Community 66 - "AuditInspectorModal.tsx"
Cohesion: 0.24
Nodes (8): AuditInspectorModal(), defaultBlockForVariant(), INSPECTOR_BLOCKS, POST_TABS, PostChannel, AuditCardVariant, InspectorBlockId, SAMPLE_AUDITS

### Community 67 - "v2-types.ts"
Cohesion: 0.08
Nodes (27): CATEGORY_SYMBOL, ADR-0006, MicroICPSchema, ToolCatalogItem, FeatureRow, MicroIcpArraySchema, ProjectRow, AuditCategoryBar (+19 more)

### Community 68 - "session.ts"
Cohesion: 0.13
Nodes (25): DELETE(), GET(), deleteAccountData(), deleteProject(), DeleteProjectSchema, AppLayout(), instant, ClerkSignInCard() (+17 more)

### Community 69 - "view.ts"
Cohesion: 0.22
Nodes (7): BlockView, BlockViewSchema, RadarCardSchema, ReportSnapshot, ReportSnapshotSchema, isWithinDays(), now

### Community 70 - "workspace-showcase.tsx"
Cohesion: 0.19
Nodes (11): PreviewTab, SAMPLE_FEATURES, SAMPLE_RADAR, SourceMode, WorkspaceShowcase(), BrandMark(), FooterStage(), LETTERS (+3 more)

### Community 71 - "ReportWorkspace"
Cohesion: 0.15
Nodes (26): ERRORS, instant, NewProjectPage(), BREAKDOWN, CopyDiff(), Feature, FeatureInventory(), GROUPS (+18 more)

### Community 72 - "react"
Cohesion: 0.19
Nodes (15): DeleteAccountButton(), setSignalStatus(), CopyButton(), RadarFeed(), age(), PLATFORMS, RadarFilters, STATUSES (+7 more)

### Community 73 - "lucide-react"
Cohesion: 0.15
Nodes (17): BLOCK_ICONS, readSummaryStats(), ReportWorkspace(), Loading(), PREVIEW_STATES, ReportPreview(), ReportPreviewContent(), ActiveAgents() (+9 more)

### Community 74 - "tools-catalog.ts"
Cohesion: 0.12
Nodes (18): featured, rows, PRICING_FILTERS, ECOSYSTEM_PLATFORMS, EcosystemBrandItem, TOOL_DIRECTORY_CATEGORIES, TOOL_SHELVES, ToolDirectoryCategory (+10 more)

### Community 75 - "LiveScanTelemetryModal.tsx"
Cohesion: 0.25
Nodes (8): formatElapsed(), LiveScanTelemetryModal(), LiveScanTelemetryModalProps, ORBIT_TOOLS, PIPELINE_STAGES, ScanTelemetryEvent, ScanTelemetryEventSchema, TelemetryAnimationType

### Community 76 - "MobbinEditorialHero.tsx"
Cohesion: 0.47
Nodes (5): detectSourceKind(), MobbinEditorialHero(), MobbinEditorialHeroProps, SAMPLE_SOURCES, StackLogo()

### Community 78 - "openrouter.ts"
Cohesion: 0.24
Nodes (11): resolveOpenRouterApiKey(), InvalidAgentEvidence, model(), Request, researchWithOpenRouter(), synthesizeWithOpenRouter(), call, chat (+3 more)

### Community 79 - "TractionDiff Agent Reach Bridge"
Cohesion: 0.40
Nodes (4): Local Development, Rules & Security, TractionDiff Agent Reach Bridge, VPS / Railway / Render Deployment

### Community 80 - "resend.ts"
Cohesion: 0.29
Nodes (10): auditReadyEmail(), client(), EmailError, EmailMessage, escapeHtml(), from(), receiptEmail(), sendEmail() (+2 more)

### Community 81 - "TwelveBlockWorkspace.tsx"
Cohesion: 0.28
Nodes (17): ShowcaseInspectorModal(), Block01XRay(), Block02Audit(), Block03RequiredWaste(), Block04CopyDiff(), Block05Strategy(), Block06GrowthRetention(), Block07AdsColdDms() (+9 more)

### Community 82 - "payments/route.ts"
Cohesion: 0.46
Nodes (4): POST(), logEvent(), sanitizeLogFields(), recordValidationPayment()

### Community 83 - "utils.ts"
Cohesion: 0.22
Nodes (8): CopyPillButton(), Tab, PLATFORM_LABEL, PLATFORM_PILLS, platformIconProps(), STATUS_PILLS, Block09Payload, sonner

### Community 84 - "firecrawl.ts"
Cohesion: 0.80
Nodes (5): client(), FirecrawlQuotaError, isQuotaError(), mapSite(), scrapePages()

### Community 85 - "payments/route.test.ts"
Cohesion: 0.40
Nodes (3): body, { record, send, after, revalidatePath }, signature

### Community 87 - "redact.test.ts"
Cohesion: 0.29
Nodes (5): audit, CopyRow, GuardrailRow, guardrails, SignalRow

### Community 91 - "MobbinHero.tsx"
Cohesion: 0.60
Nodes (3): LandingIconRail(), looksLikeRepo(), MobbinHero()

## Knowledge Gaps
- **20 isolated node(s):** `ADR-0006`, `Docs 02 Repo Structure`, `Docs 03 Data Model`, `Docs 05 Ai Prompt Spec`, `Docs 15 Cost Model` (+15 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 511 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `zod` connect `zod` to `payments.ts`, `schemas.ts`, `scraper-agent.ts`, `createAgentTools`, `redact.ts`, `[projectId]/actions.ts`, `runtime.ts`, `package.json`, `full-platform-scan.ts`, `limits.ts`, `tools.ts`, `ElevenBlockWorkspace.tsx`, `website-probe.ts`, `models.ts`, `getAuthUserId`, `agent-reach.ts`, `block-content.tsx`, `session.ts`, `view.ts`, `lucide-react`, `LiveScanTelemetryModal.tsx`, `openrouter.ts`?**
  _High betweenness centrality (0.093) - this node is a cross-community bridge._
- **What connects `ADR-0006`, `Docs 02 Repo Structure`, `Docs 03 Data Model` to the rest of the system?**
  _20 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `TractionDiff v2 — Complete Wired Backend Architecture (Questions System, Competitor Side-by-Side Engine, Creative & SaaS Tools Stack, & Pain-Point Radar)` be split into smaller, more focused modules?**
  _Cohesion score 0.09523809523809523 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `sample-report.tsx`, `[projectId]/page.tsx`, `MobbinLandingClient.tsx`, `tokens.ts`, `AuditPreviewCard.tsx`, `dialog.tsx`, `next`, `app/layout.tsx`, `package.json`, `SaasDiscoveryWizard.tsx`, `ElevenBlockWorkspace.tsx`, `MobbinScanTelemetryHud.tsx`, `block-content.tsx`, `AuditInspectorModal.tsx`, `v2-types.ts`, `session.ts`, `workspace-showcase.tsx`, `ReportWorkspace`, `lucide-react`, `tools-catalog.ts`, `LiveScanTelemetryModal.tsx`, `MobbinEditorialHero.tsx`, `TwelveBlockWorkspace.tsx`, `utils.ts`, `MobbinHero.tsx`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Should `tokens.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11578947368421053 - nodes in this community are weakly interconnected._
- **Why does `next` connect `session.ts` to `[projectId]/page.tsx`, `MobbinLandingClient.tsx`, `tokens.ts`, `[projectId]/actions.ts`, `next`, `app/layout.tsx`, `package.json`, `SaasDiscoveryWizard.tsx`, `ElevenBlockWorkspace.tsx`, `getAuthUserId`, `MobbinScanTelemetryHud.tsx`, `zod`, `AuditInspectorModal.tsx`, `workspace-showcase.tsx`, `ReportWorkspace`, `react`, `lucide-react`, `tools-catalog.ts`, `MobbinEditorialHero.tsx`, `TwelveBlockWorkspace.tsx`, `payments/route.ts`, `MobbinHero.tsx`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Should `shadcn component config` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._