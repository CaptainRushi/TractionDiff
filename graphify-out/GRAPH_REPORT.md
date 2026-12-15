# Graph Report - TractionDiff  (2026-12-15)

## Corpus Check
- 336 files · ~319,175 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 23 file(s) not represented in the graph (top: (none) 14, .css 7, .example 1)

## Summary
- 1730 nodes · 4489 edges · 105 communities (76 shown, 29 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 102 edges (avg confidence: 0.87)
- Token cost: 72,033 input · 2,437 output

## Graph Freshness
- Built from commit: `006ef20d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Badge
- package.json
- Architecture Decisions & Rules
- System Architecture Overview
- Hacker News Scanner
- refresh-radar.ts
- Agent Reach Bridge Deps
- redact.ts
- Backend Architecture Concepts
- Website Scanning (Firecrawl)
- Agent Reach Client
- schemas.ts
- serper.ts
- [projectId]/page.tsx
- GitHub CI Workflow
- scraper-agent.ts
- Payments Webhook Tests
- v2-types.ts
- ElevenBlock Workspace
- project-blocks.ts
- GitHub Client
- utils.ts
- shadcn Config
- package.json
- next
- tactile-platform-showcase.tsx
- TypeScript Config
- lucide-react
- full-platform-scan.ts
- GlassSurface.jsx
- Instrumentation & Scrubbing
- models.ts
- Master Build Prompts
- Root Layout & Theme
- tokens.ts
- Workspace Showcase
- block-content.tsx
- MobbinLandingClient.tsx
- Repo Rules (AGENTS.md)
- catalog-engine.ts
- vitest
- report/page.tsx
- scan-telemetry-section.tsx
- Dev Dependencies
- Product Positioning & Principles
- tactile-hero-section.tsx
- read.ts
- Button
- Live Scan Telemetry Modal
- Database Tables & RLS
- symmetry-stack-section.tsx
- Radar Refresh Actions
- tools.ts
- Design System Rules
- Payments & Entitlements
- Build Plan & Launch Ops
- Environment Checks
- Design Check & QA
- sample-report.tsx
- Package Scripts
- Agent Reach Bridge
- RLS Verification Script
- Cost Limits & Budgets
- payments/route.test.ts
- app/page.tsx
- Feature Roadmap Status
- ScanBranchedTree.tsx
- redact.test.ts
- Working Model & Phases
- Product Rules
- Security Defences
- CI & Deployment
- Domain Types
- Core Feature Names
- Agent Rules & Review
- Security Test Plans
- Source Code Policy
- Agent Recovery Prompts
- Entitlements Module
- External Clients Boundary
- Waitlist Table
- retryRadar Action
- Guardrail Schema
- Intent Scores Schema
- Reply Draft Schema
- Route Map
- Visual Direction
- Data Deletion
- Debug Prompt
- Refactor Guard Prompt
- cn
- resend.ts
- Aurora.jsx
- BranchedMenu.d.ts
- text.ts
- Lightfall.jsx

## God Nodes (most connected - your core abstractions)
1. `react` - 84 edges
2. `lucide-react` - 55 edges
3. `next` - 48 edges
4. `zod` - 45 edges
5. `vitest` - 38 edges
6. `LIMITS` - 37 edges
7. `truncate()` - 36 edges
8. `getAuthUserId()` - 34 edges
9. `createClient()` - 34 edges
10. `Button()` - 33 edges

## Surprising Connections (you probably didn't know these)
- `Evidence Console Design World` --conceptually_related_to--> `The Curated GTM Library (Creative North Star)`  [AMBIGUOUS]
  .impeccable/review/finish-review.md → DESIGN.md
- `Mobbin Pinned Visual System` --semantically_similar_to--> `The Curated GTM Library (Creative North Star)`  [INFERRED] [semantically similar]
  .impeccable/surfaces/app-page-tsx.md → DESIGN.md
- `Read-Only Enforcement (No Posting Routes)` --semantically_similar_to--> `Human-in-the-Loop Reply Drafts`  [INFERRED] [semantically similar]
  services/agent-reach-bridge/README.md → PRODUCT.md
- `GalleryToolbar()` --indirect_call--> `field()`  [INFERRED]
  components/landing/GalleryToolbar.tsx → app/app/new/actions.ts
- `Serper/HN Algolia/Firecrawl/Jina Fallback` --conceptually_related_to--> `Live Pain-Point Radar (Block 09)`  [INFERRED]
  services/agent-reach-bridge/README.md → TRACTIONDIFF_V2_BACKEND_UPGRADE.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Non-Negotiable Engineering Rules** — agents_typed_model_calls, agents_cost_caps, agents_rls_security_boundary, agents_inngest_for_long_work, agents_fail_soft, agents_clients_boundary [EXTRACTED 1.00]
- **Durable 12-Step Scan Pipeline** — tractiondiff_backend_architecture_full_platform_scan, tractiondiff_backend_architecture_emit_telemetry, tractiondiff_backend_architecture_scan_github_repo, tractiondiff_backend_architecture_scan_website_and_security, tractiondiff_backend_architecture_run_typed_block, tractiondiff_backend_architecture_recommend_tools_for_project [EXTRACTED 1.00]
- **ProofGate v0.1 Shipped Feature Set** — proofgate_2_day_ai_agent_build_kit_prd_architecture_rules_phases_memory_deep_scanner, proofgate_2_day_ai_agent_build_kit_prd_architecture_rules_phases_memory_zero_buzzword_rewriter, proofgate_2_day_ai_agent_build_kit_prd_architecture_rules_phases_memory_channel_money_guardrail, proofgate_2_day_ai_agent_build_kit_prd_architecture_rules_phases_memory_live_buyer_radar, proofgate_2_day_ai_agent_build_kit_prd_architecture_rules_phases_memory_paywall [EXTRACTED 1.00]
- **Real-Time Animation Telemetry Loop** — tractiondiff_backend_architecture_emit_telemetry, tractiondiff_backend_architecture_scan_telemetry_table, tractiondiff_backend_architecture_sse_stream_endpoint, tractiondiff_backend_architecture_animation_event_bus, tractiondiff_backend_architecture_progressive_block_hydration [EXTRACTED 1.00]
- **Tool Recommendation Stack** — tractiondiff_backend_architecture_recommend_tools_for_project, tractiondiff_backend_architecture_match_tools_for_project, tractiondiff_backend_architecture_tools_catalog_table, tractiondiff_backend_architecture_resolve_tool_icon, tractiondiff_backend_architecture_project_tool_matches_table, tractiondiff_backend_architecture_pgvector_tool_matching [EXTRACTED 1.00]
- **12-Block Scan Pipeline** — tractiondiff_v2_backend_upgrade_questions_system, tractiondiff_v2_backend_upgrade_block_12_competitor_matrix, tractiondiff_v2_backend_upgrade_pain_point_radar, tractiondiff_v2_backend_upgrade_tools_creative_catalog, tractiondiff_v2_backend_upgrade_full_platform_scan [EXTRACTED 1.00]
- **Untrusted input defence** — docs_05_ai_prompt_spec_prompt_injection_defence, docs_12_security_prompt_injection, docs_12_security_source_code_handling, docs_05_ai_prompt_spec_context_trimming [INFERRED 0.75]
- **Defence-in-Depth Security Model** — proofgate_2_day_ai_agent_build_kit_prd_architecture_rules_phases_memory_rls_security_boundary, proofgate_2_day_ai_agent_build_kit_prd_architecture_rules_phases_memory_service_role_confinement, proofgate_2_day_ai_agent_build_kit_prd_architecture_rules_phases_memory_server_side_redaction, proofgate_2_day_ai_agent_build_kit_prd_architecture_rules_phases_memory_untrusted_source_wrapping, proofgate_2_day_ai_agent_build_kit_prd_architecture_rules_phases_memory_ssrf_protection, proofgate_2_day_ai_agent_build_kit_prd_architecture_rules_phases_memory_provider_token_storage [INFERRED 0.85]
- **Evidence-backed output chain** — docs_10_decisions_adr_010, docs_08_rules_product_rules, docs_05_ai_prompt_spec_feature_inventory_schema, docs_03_data_model_project_features, docs_00_prd_deep_scanner [INFERRED 0.85]
- **Mobbin-Inspired UI System** — design_curated_gtm_library, design_pill_geometry, design_monochrome_spine_rule, design_geist_typography, impeccable_surfaces_app_page_tsx_mobbin_pinned [INFERRED 0.85]
- **Server-side paywall redaction** — docs_01_architecture_server_side_redaction, docs_10_decisions_adr_006, docs_06_ui_spec_paywall, docs_19_modular_reports_read_report, docs_12_security_threat_model [INFERRED 0.85]
- **Two-Day Agent Build Workflow** — proofgate_2_day_ai_agent_build_kit_prd_architecture_rules_phases_memory_phase_plan_2day, proofgate_2_day_ai_agent_build_kit_prd_architecture_rules_phases_memory_scope_gates, proofgate_2_day_ai_agent_build_kit_prd_architecture_rules_phases_memory_definition_of_done, proofgate_2_day_ai_agent_build_kit_prd_architecture_rules_phases_memory_memory_file, proofgate_2_day_ai_agent_build_kit_prd_architecture_rules_phases_memory_agents_md_rules, proofgate_2_day_ai_agent_build_kit_prd_architecture_rules_phases_memory_agent_working_model [INFERRED 0.85]

## Communities (105 total, 29 thin omitted)

### Community 0 - "Badge"
Cohesion: 0.14
Nodes (34): NewProjectPage(), BREAKDOWN, CopyDiff(), Feature, FeatureInventory(), GROUPS, Guardrails(), SECTIONS (+26 more)

### Community 1 - "package.json"
Cohesion: 0.10
Nodes (19): @astryxdesign/cli@0.7.24, @astryxdesign/theme-neutral@0.7.24, @paper-design/shaders@^0.0.84, posthog-js@^1.458.0, react-dom@19.3.1, resend@^6.43.0, @supabase/ssr@^0.12.7, tw-animate-css@^1.4.0 (+11 more)

### Community 2 - "Architecture Decisions & Rules"
Cohesion: 0.06
Nodes (31): ADR Log (docs/10-DECISIONS.md), AGENTS.md Non-Negotiable Rules, AI SDK (generateText + Output.object), Channel & Money Guardrail (F3), Clarity Score (0-100), Per-Audit Cost Model, Deep Scanner (F1), ProofGate Document Set (+23 more)

### Community 3 - "System Architecture Overview"
Cohesion: 0.05
Nodes (34): Inngest v4 durable functions, Model routing per job, Observability stack, Nine-step scan pipeline, Supabase Postgres with RLS, System shape: Next.js + Supabase + Inngest, user_integrations table, createProject server action (+26 more)

### Community 4 - "Hacker News Scanner"
Cohesion: 0.17
Nodes (16): ERRORS, instant, IntentScore, LIMITS, QualifiedSignal, selectQualified(), hits, buildRadarQueries() (+8 more)

### Community 5 - "refresh-radar.ts"
Cohesion: 0.12
Nodes (26): GET, maxDuration, POST, PUT, POST(), INTENT_SYSTEM, AiUsageMetrics, OpenRouterMetaSchema (+18 more)

### Community 6 - "Agent Reach Bridge Deps"
Cohesion: 0.09
Nodes (13): _fetch_reddit_public_json(), health(), _parse_doctor_output(), RedditSearchRequest, _require_bearer_auth(), _sanitize_query(), scrape_reddit(), scrape_reddit_thread() (+5 more)

### Community 7 - "redact.ts"
Cohesion: 0.08
Nodes (26): ADR-0006, ChannelItemSchema, DeadZoneChannelSchema, JargonFlagSchema, MicroICPSchema, MoneyTrapSchema, ScoreBreakdownSchema, SpendRuleSchema (+18 more)

### Community 8 - "Backend Architecture Concepts"
Cohesion: 0.09
Nodes (31): Animation Event Bus, assertSafePublicUrl, BANNED_JARGON List, Block Separation Matrix, Server-Side Redacted Blocks Fetch Route (/api/scans/[projectId]/blocks), Eleven Typed Output Blocks, emitTelemetry, fetchLiveBuyerSignals (+23 more)

### Community 9 - "Website Scanning (Firecrawl)"
Cohesion: 0.15
Nodes (17): fetchJinaReader(), cleanText(), HEADER_NAMES, HOSTED_SUBDOMAINS, pageEvidence(), pinnedFetch(), probeUrlExists(), probeWebsite() (+9 more)

### Community 10 - "Agent Reach Client"
Cohesion: 0.20
Nodes (23): BridgeHealthSchema, BridgePostSchema, BridgeSearchResponseSchema, BridgeThreadResponseSchema, BridgeWebResponseSchema, callBridge(), checkHealth(), getBridgeConfig() (+15 more)

### Community 11 - "schemas.ts"
Cohesion: 0.06
Nodes (35): lib/inngest/functions, lib/supabase/admin.ts service role, key, GENERIC_CHANNELS, GuardrailValidation, isGenericChannel(), base, validateGuardrails() (+27 more)

### Community 12 - "serper.ts"
Cohesion: 0.36
Nodes (8): normalizeSerperResults(), platformForSite(), publishedAt(), requestSearch(), searchRecent(), searchWeb(), SerperError, SerperResponse

### Community 13 - "[projectId]/page.tsx"
Cohesion: 0.26
Nodes (10): instant, ProjectPage(), buildCheckoutUrl(), buildTwelveBlocksFromV01(), baseProject, baseSignals, redactCopy(), redactGuardrails() (+2 more)

### Community 14 - "GitHub CI Workflow"
Cohesion: 0.08
Nodes (24): env, runs-on, steps, timeout-minutes, concurrency, cancel-in-progress, group, NEXT_TELEMETRY_DISABLED (+16 more)

### Community 15 - "scraper-agent.ts"
Cohesion: 0.14
Nodes (20): findBuyerPain(), key, platforms, recentCandidates(), buildReplyPrompt(), REPLY_SYSTEM, buildExtractPrompt(), EXTRACT_SYSTEM (+12 more)

### Community 16 - "Payments Webhook Tests"
Cohesion: 0.18
Nodes (15): hmac(), LemonSchema, parseLemon(), parseStripe(), PaymentEvent, PaymentProvider, ProjectIdSchema, provider() (+7 more)

### Community 17 - "v2-types.ts"
Cohesion: 0.06
Nodes (64): GALLERY_CATEGORIES, GALLERY_SEGMENTS, GalleryCategory, GallerySegment, GallerySort, GalleryToolbar(), BlockCardGlyph(), PreviewFrame() (+56 more)

### Community 18 - "ElevenBlock Workspace"
Cohesion: 0.10
Nodes (20): AuditPayloadSchema, BlockContent(), BlockEnvelopeSchema, CopyDiffPayloadSchema, ElevenBlockResponse, ElevenBlockResponseSchema, ElevenBlockWorkspace(), ElevenBlockWorkspaceProps (+12 more)

### Community 19 - "project-blocks.ts"
Cohesion: 0.15
Nodes (15): Block02Audit100Schema, Block04GapsDiffSchema, BLOCK_SCHEMAS, BlockKey, BLOCKS, PILLAR_WEIGHTS, buildBlockPrompt(), firstValue (+7 more)

### Community 20 - "GitHub Client"
Cohesion: 0.16
Nodes (23): getGitHubOAuthToken(), client(), fetchRepoFiles(), GitHubAuthError, isAuthError(), isSafeRepoArtifact(), listRepoTree(), parseRepo() (+15 more)

### Community 21 - "utils.ts"
Cohesion: 0.15
Nodes (15): TractionDiffMark(), iso(), ISO_SOURCES, isoPath(), PILLAR_CARDS, SymmetryRoutingAndMatrixSections(), SECURITY_PILLARS, WORDMARK_LETTERS (+7 more)

### Community 22 - "shadcn Config"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 23 - "package.json"
Cohesion: 0.08
Nodes (26): dependencies, @ai-sdk/anthropic@^4.0.118, class-variance-authority@^0.7.1, @clerk/nextjs@^7.15.0, cn@^0.5.2, firecrawl@^4.58.0, framer-motion@^15.0.2, inngest@^4.27.0 (+18 more)

### Community 24 - "next"
Cohesion: 0.05
Nodes (71): DELETE(), access(), GET(), Params, POST(), GET(), GET(), POST() (+63 more)

### Community 25 - "tactile-platform-showcase.tsx"
Cohesion: 0.13
Nodes (15): AGENT_PIP_COLOR, MOOD_LABELS, MOOD_ORDER, PIP_PALETTES, PipAgentFace(), PipColor, PipMood, AGENTS (+7 more)

### Community 26 - "TypeScript Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 27 - "lucide-react"
Cohesion: 0.14
Nodes (18): featured, LandingIconRail(), rows, looksLikeRepo(), MobbinHero(), STRIP_LINE_ONE_EXTRA_IDS, STRIP_LINE_TWO_IDS, ToolBrandIcon() (+10 more)

### Community 28 - "full-platform-scan.ts"
Cohesion: 0.09
Nodes (43): AGGREGATORS, compareCompetitors(), CompetitorResearch, hostname(), key, own(), blocks, writeConversionCopy() (+35 more)

### Community 29 - "GlassSurface.jsx"
Cohesion: 0.09
Nodes (43): backdropNode(), bendShape(), blurGrid(), blurLine(), boxLine(), calmField(), CHANNELS, compileGlass() (+35 more)

### Community 30 - "Instrumentation & Scrubbing"
Cohesion: 0.18
Nodes (9): onRequestError, register(), ALLOWED_CONTEXTS, ScrubbableEvent, scrubSentryEvent(), ScrubUser, sentryOptions(), @sentry/nextjs@^11.24.0 (+1 more)

### Community 31 - "models.ts"
Cohesion: 0.13
Nodes (25): createOpenRouterClient(), DEFAULT_CHEAP_MODEL, DEFAULT_COPY_MODEL, DEFAULT_EMBED_MODEL, DEFAULT_EXTRACT_MODEL, embeddingModel(), FALLBACK_PAIRS, getFallbackModels() (+17 more)

### Community 32 - "Master Build Prompts"
Cohesion: 0.22
Nodes (17): TractionDiff Master Build Prompts, Prompt 02 - SaaS Discovery Questions System, Prompt 04 - Category Competitor Engine, Prompt 06 - Tools Catalog & Brand Icons, Prompt 07 - 12-Block Zod Schemas & Anti-Slop Prompts, Prompt 08 - Inngest Orchestrator & SSE Stream, Prompt 09 - Paywall Redaction & Payment Webhooks, Prompt 13 - 12-Block Workspace UI (+9 more)

### Community 33 - "Root Layout & Theme"
Cohesion: 0.13
Nodes (15): AppClerkProvider, bricolageDisplay, jetbrainsMono, metadata, newsreaderSerif, RootLayout(), saansFallback, PaperGrainFilter() (+7 more)

### Community 34 - "tokens.ts"
Cohesion: 0.11
Nodes (19): ShortcutPillButton(), QUADRANT_PIECES, AGENT_PIPELINE_STEPS, DemoTarget, EXIT_VARIANTS, ExitDirection, POINTER_COORDS, SAMPLE_LEADS (+11 more)

### Community 35 - "Workspace Showcase"
Cohesion: 0.19
Nodes (11): PreviewTab, SAMPLE_FEATURES, SAMPLE_RADAR, SourceMode, WorkspaceShowcase(), BrandMark(), FooterStage(), LETTERS (+3 more)

### Community 36 - "block-content.tsx"
Cohesion: 0.26
Nodes (21): AdsPlaybook(), AiPlaybookBlock(), Audit(), BlockContent(), Communities(), Competitors(), CopyDiffBlock(), GrowthRetentionBlock() (+13 more)

### Community 37 - "MobbinLandingClient.tsx"
Cohesion: 0.07
Nodes (43): AuditInspectorModal(), AuditInspectorModalProps, defaultBlockForVariant(), INSPECTOR_BLOCKS, POST_TABS, PostChannel, AuditPreviewCard(), AuditPreviewCardProps (+35 more)

### Community 38 - "Repo Rules (AGENTS.md)"
Cohesion: 0.14
Nodes (3): AGENTS.md Repository Rules, MVP v0.1 Launch Status, Prompt 00 - Master Agent Rules & Mobbin Design Tokens

### Community 39 - "catalog-engine.ts"
Cohesion: 0.13
Nodes (14): AdaptiveQuestionsSchema, Block10ToolsStackSchema, CreativeToolCategorySchema, BusinessModel, COMMON_SAAS_QUESTIONS, Intake, Stage, Database (+6 more)

### Community 40 - "vitest"
Cohesion: 0.27
Nodes (3): BANNED_TERMS, flagJargon(), vitest

### Community 41 - "report/page.tsx"
Cohesion: 0.38
Nodes (6): Loading(), ReportPreview(), ReportPreviewContent(), ThemeToggle(), Skeleton(), sampleReport()

### Community 42 - "scan-telemetry-section.tsx"
Cohesion: 0.12
Nodes (20): ScanTelemetrySection(), ScanTelemetrySectionProps, TelemetryFrame, Animation, ScanTelemetryStage(), CopyDraftButton(), SuggestedPostsShowcase(), SuggestedPostsShowcaseProps (+12 more)

### Community 43 - "Dev Dependencies"
Cohesion: 0.11
Nodes (19): eslintConfig, devDependencies, eslint@^10, eslint-config-next@16.5.1, tailwindcss@4.3.3, @tailwindcss/turbopack@4.3.3, @types/node@^22.20.7, @types/react@^19 (+11 more)

### Community 44 - "Product Positioning & Principles"
Cohesion: 0.18
Nodes (10): Direction Contract, Code-Grounded GTM Diagnostics, Shipped, Stuck Persona, ProofGate Product Blueprint, 14-Day MVP Build Plan, Channel Truth & Money Guardrails, Competitor Gap Matrix, Pricing Tripwire ($0 / $29 / $59) (+2 more)

### Community 45 - "tactile-hero-section.tsx"
Cohesion: 0.39
Nodes (6): driftStyle(), PaperSculpture(), riseStyle(), SymWashButton(), TactileHeroSection(), TactileRadarCard()

### Community 46 - "read.ts"
Cohesion: 0.39
Nodes (6): getRadarTeasers(), readReport(), redactBlocks(), redactRadar(), isWithinDays(), now

### Community 47 - "Button"
Cohesion: 0.17
Nodes (13): DeleteAccountButton(), setSignalStatus(), CopyButton(), RadarFeed(), GlobalError(), SubmitButton(), AuroraProps, Button() (+5 more)

### Community 48 - "Live Scan Telemetry Modal"
Cohesion: 0.14
Nodes (15): formatElapsed(), LiveScanTelemetryModal(), LiveScanTelemetryModalProps, ORBIT_TOOLS, PIPELINE_STAGES, ScanTelemetryEvent, ScanTelemetryEventSchema, TelemetryAnimationType (+7 more)

### Community 49 - "Database Tables & RLS"
Cohesion: 0.18
Nodes (9): channel_guardrails table, competitors table, copy_audits table, project_features table, projects table, radar_signals table, scan_events table, RLS matrix (+1 more)

### Community 50 - "symmetry-stack-section.tsx"
Cohesion: 0.39
Nodes (7): FIELD_ROW_1, FIELD_ROW_2, gfxIso(), gfxPath(), GraphicsStageScene(), STACK_CARDS, StackCardItem()

### Community 51 - "Radar Refresh Actions"
Cohesion: 0.26
Nodes (10): queueRadarRefresh(), retryRadar(), RetryRadarSchema, SetStatusSchema, hasValidationPass(), isPaymentBypassed(), isUnlimitedAccount(), canTransition() (+2 more)

### Community 52 - "tools.ts"
Cohesion: 0.10
Nodes (24): GET(), Input, createAgentTools(), postPaths, postSites, queryInput, RepoArtifact, ResearchLink (+16 more)

### Community 54 - "Payments & Entitlements"
Cohesion: 0.22
Nodes (7): entitlements table, payments table, POST /api/webhooks/payments, Payment provider environment config, Happy paths HP-1 to HP-5, End-to-end verification prompt, block_regeneration_requests

### Community 55 - "Build Plan & Launch Ops"
Cohesion: 0.22
Nodes (7): Agent working model, Nine-phase two-day build plan, Scope gates G1-G6, First 72-hour decision rules, Launch-day sequence, Post-launch backlog order, 24-hours-before launch checklist

### Community 56 - "Environment Checks"
Cohesion: 0.25
Nodes (7): Environment setup order, buildTime, has(), optional, runtime, runtimeRequired, show()

### Community 57 - "Design Check & QA"
Cohesion: 0.25
Nodes (8): Playwright Design Check Script, axe-core WCAG 2.2 AA Audit, /design-check Fixture Routes, Finish Review Verdict, Material Fixes (Truth, Contrast, Hit Areas, DESIGN.md), Interaction Check Script, Keyboard Navigation Verification, Light-Theme Contrast Audit

### Community 58 - "sample-report.tsx"
Cohesion: 0.19
Nodes (15): Posts(), IntentMeter(), HeroReport(), sampleCopy, SampleReport(), ScoreRing(), Alert(), AlertDescription() (+7 more)

### Community 59 - "Package Scripts"
Cohesion: 0.22
Nodes (9): scripts, build, check:env, dev, lint, start, test, typecheck (+1 more)

### Community 60 - "Agent Reach Bridge"
Cohesion: 0.25
Nodes (6): Live Buyer & Pain-Point Radar, Agent Reach Bridge README, Serper/HN Algolia/Firecrawl/Jina Fallback, Bridge Python Dependencies, Prompt 05 - Multi-Platform Pain Radar, Live Pain-Point Radar (Block 09)

### Community 61 - "RLS Verification Script"
Cohesion: 0.28
Nodes (7): admin, check(), passwordA, passwordB, readDenied(), stamp, writeDenied()

### Community 62 - "Cost Limits & Budgets"
Cohesion: 0.25
Nodes (8): regenerateReply server action, Context trimming limits, Rate limits and abuse controls, Firecrawl capacity, Gross-margin measurement, LIMITS cost guard object, Per-audit request budget, Spend alarms

### Community 63 - "payments/route.test.ts"
Cohesion: 0.40
Nodes (3): body, { record, send, after, revalidatePath }, signature

### Community 64 - "app/page.tsx"
Cohesion: 0.18
Nodes (24): AuthAwareNavbar(), Home(), AuthAwareNavbar(), instant, PricingPage(), WAITLIST_MSG, AuthAwareNavbar(), ToolsPage() (+16 more)

### Community 65 - "Feature Roadmap Status"
Cohesion: 0.33
Nodes (3): Live Buyer Radar + Reply Composer (F4), Validation Pass pricing tier, Paywall card

### Community 66 - "ScanBranchedTree.tsx"
Cohesion: 0.23
Nodes (9): BLOCK_ICONS, ScanPipelineStage, STAGE_ICONS, BranchedMenu(), DEFAULT_ITEMS, renderIcon(), toSet(), @hugeicons/core-free-icons@^4.5.0 (+1 more)

### Community 67 - "redact.test.ts"
Cohesion: 0.29
Nodes (5): audit, CopyRow, GuardrailRow, guardrails, SignalRow

### Community 68 - "Working Model & Phases"
Cohesion: 0.33
Nodes (6): Agent Working Model (single branch vs worktrees), Definition of Done (feature / phase / MVP), Launch Checklist, docs/09-MEMORY.md Persistent Memory, Two-Day Phase Plan (Phases 0-9), Scope Gates G1-G6

### Community 69 - "Product Rules"
Cohesion: 0.40
Nodes (3): Channel & Money Guardrail (F3), Shipped, Stuck persona, TractionDiff product

### Community 71 - "CI & Deployment"
Cohesion: 0.50
Nodes (4): Branch protection, Deployment flow, Pull-request CI checks, Rollback plan

### Community 96 - "cn"
Cohesion: 0.13
Nodes (12): ToolIcon(), Tools(), Input(), Select(), SelectContent(), SelectItem(), SelectScrollDownButton(), SelectScrollUpButton() (+4 more)

### Community 97 - "resend.ts"
Cohesion: 0.23
Nodes (13): getUserEmailById(), captureServerEvent(), auditReadyEmail(), client(), EmailError, EmailMessage, escapeHtml(), from() (+5 more)

### Community 99 - "Aurora.jsx"
Cohesion: 0.52
Nodes (6): Aurora(), clamp(), compile(), link(), toOklch(), unwrapHues()

### Community 102 - "BranchedMenu.d.ts"
Cohesion: 0.33
Nodes (5): BranchedMenuChildItem, BranchedMenuItem, BranchedMenuProps, @hugeicons/react@^1.1.11, @hugeicons/react

### Community 103 - "text.ts"
Cohesion: 0.30
Nodes (8): client(), FirecrawlQuotaError, isQuotaError(), mapSite(), scrapePages(), deriveHeroCopy(), firstHeading(), SECRET_PATTERNS

### Community 104 - "Lightfall.jsx"
Cohesion: 0.70
Nodes (4): clamp(), compile(), Lightfall(), link()

## Ambiguous Edges - Review These
- `The Curated GTM Library (Creative North Star)` → `Evidence Console Design World`  [AMBIGUOUS]
  .impeccable/review/finish-review.md · relation: conceptually_related_to

## Knowledge Gaps
- **86 isolated node(s):** `ADR-0006`, `lib/supabase/admin.ts service role`, `Clarity Score (0-100)`, `Ten Dogfood Audits`, `HN Algolia Search` (+81 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 563 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **29 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Button` to `Badge`, `package.json`, `v2-types.ts`, `ElevenBlock Workspace`, `utils.ts`, `package.json`, `next`, `tactile-platform-showcase.tsx`, `lucide-react`, `GlassSurface.jsx`, `Root Layout & Theme`, `tokens.ts`, `Workspace Showcase`, `block-content.tsx`, `MobbinLandingClient.tsx`, `report/page.tsx`, `scan-telemetry-section.tsx`, `tactile-hero-section.tsx`, `Live Scan Telemetry Modal`, `symmetry-stack-section.tsx`, `sample-report.tsx`, `app/page.tsx`, `ScanBranchedTree.tsx`, `cn`, `Aurora.jsx`, `BranchedMenu.d.ts`, `Lightfall.jsx`?**
  _High betweenness centrality (0.129) - this node is a cross-community bridge._
- **What connects `ADR-0006`, `lib/supabase/admin.ts service role`, `Clarity Score (0-100)` to the rest of the system?**
  _86 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Badge` be split into smaller, more focused modules?**
  _Cohesion score 0.14153561517113783 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `schemas.ts` to `Badge`, `package.json`, `Hacker News Scanner`, `refresh-radar.ts`, `redact.ts`, `Agent Reach Client`, `serper.ts`, `scraper-agent.ts`, `Payments Webhook Tests`, `ElevenBlock Workspace`, `project-blocks.ts`, `GitHub Client`, `package.json`, `next`, `full-platform-scan.ts`, `models.ts`, `block-content.tsx`, `catalog-engine.ts`, `scan-telemetry-section.tsx`, `Live Scan Telemetry Modal`, `Radar Refresh Actions`, `tools.ts`, `resend.ts`?**
  _High betweenness centrality (0.087) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._
- **Why does `next` connect `next` to `Badge`, `package.json`, `refresh-radar.ts`, `[projectId]/page.tsx`, `v2-types.ts`, `ElevenBlock Workspace`, `utils.ts`, `package.json`, `tactile-platform-showcase.tsx`, `lucide-react`, `Root Layout & Theme`, `tokens.ts`, `Workspace Showcase`, `block-content.tsx`, `MobbinLandingClient.tsx`, `report/page.tsx`, `tactile-hero-section.tsx`, `Button`, `Live Scan Telemetry Modal`, `symmetry-stack-section.tsx`, `Radar Refresh Actions`, `app/page.tsx`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `The Curated GTM Library (Creative North Star)` and `Evidence Console Design World`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._