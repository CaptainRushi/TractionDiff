# Graph Report - TractionDiff  (2026-12-14)

## Corpus Check
- 310 files · ~270,202 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 17 file(s) not represented in the graph (top: (none) 14, .example 1, .ico 1)

## Summary
- 1389 nodes · 3357 edges · 96 communities (70 shown, 26 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 92 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Block Workspace UI
- App Pages & Routes
- Architecture Decisions & Rules
- System Architecture Overview
- Hacker News Scanner
- API Route Handlers
- Agent Reach Bridge Deps
- Workspace Blocks & Adapter
- Backend Architecture Concepts
- Website Scanning (Firecrawl)
- Agent Reach Client
- Block Zod Schemas
- Stream & Account Routes
- Project Page & Blocks Routes
- GitHub CI Workflow
- Agent Prompt Builders
- Payments Webhook Tests
- Showcase Inspector & Blocks
- ElevenBlock Workspace
- Block Schema Registry
- GitHub Client
- UI Primitives & Errors
- shadcn Config
- Runtime Dependencies
- Auth Pages & Layout
- Redaction Schemas
- TypeScript Config
- Landing Hero & Tools
- AI SDK Dependencies
- Showcase Gallery Toolbar
- Instrumentation & Scrubbing
- AI Model Routing
- Master Build Prompts
- Root Layout & Theme
- Pricing FAQ & Tokens
- Workspace Showcase
- AI Run & Usage Metrics
- Audit Preview Cards
- Repo Rules (AGENTS.md)
- Intake Questions Flow
- Scan & Project Creation
- Scan Telemetry HUD
- Sample Payloads
- Dev Dependencies
- Product Positioning & Principles
- Redaction Tests & Client
- Showcase Gallery Grid
- Delete Actions & App Page
- Live Scan Telemetry Modal
- Database Tables & RLS
- Tool Icon Resolver
- Radar Refresh Actions
- Serper Search Client
- Design System Rules
- Payments & Entitlements
- Build Plan & Launch Ops
- Environment Checks
- Design Check & QA
- Guardrail Validation
- Package Scripts
- Agent Reach Bridge
- RLS Verification Script
- Cost Limits & Budgets
- Audit Inspector Modal
- Editorial Hero
- Feature Roadmap Status
- ESLint Config
- Schema Tests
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

## God Nodes (most connected - your core abstractions)
1. `react` - 53 edges
2. `lucide-react` - 44 edges
3. `next` - 42 edges
4. `zod` - 35 edges
5. `getAuthUserId()` - 34 edges
6. `createClient()` - 34 edges
7. `Button()` - 32 edges
8. `vitest` - 32 edges
9. `truncate()` - 30 edges
10. `Badge()` - 25 edges

## Surprising Connections (you probably didn't know these)
- `Evidence Console Design World` --conceptually_related_to--> `The Curated GTM Library (Creative North Star)`  [AMBIGUOUS]
  .impeccable/review/finish-review.md → DESIGN.md
- `Mobbin Pinned Visual System` --semantically_similar_to--> `The Curated GTM Library (Creative North Star)`  [INFERRED] [semantically similar]
  .impeccable/surfaces/app-page-tsx.md → DESIGN.md
- `Read-Only Enforcement (No Posting Routes)` --semantically_similar_to--> `Human-in-the-Loop Reply Drafts`  [INFERRED] [semantically similar]
  services/agent-reach-bridge/README.md → PRODUCT.md
- `GlobalError()` --calls--> `Button()`  [EXTRACTED]
  app/global-error.tsx → components/ui/button.tsx
- `Serper/HN Algolia/Firecrawl/Jina Fallback` --conceptually_related_to--> `Live Pain-Point Radar (Block 09)`  [INFERRED]
  services/agent-reach-bridge/README.md → TRACTIONDIFF_V2_BACKEND_UPGRADE.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **ProofGate v0.1 Shipped Feature Set** — proofgate_2_day_ai_agent_build_kit_prd_architecture_rules_phases_memory_deep_scanner, proofgate_2_day_ai_agent_build_kit_prd_architecture_rules_phases_memory_zero_buzzword_rewriter, proofgate_2_day_ai_agent_build_kit_prd_architecture_rules_phases_memory_channel_money_guardrail, proofgate_2_day_ai_agent_build_kit_prd_architecture_rules_phases_memory_live_buyer_radar, proofgate_2_day_ai_agent_build_kit_prd_architecture_rules_phases_memory_paywall [EXTRACTED 1.00]
- **Two-Day Agent Build Workflow** — proofgate_2_day_ai_agent_build_kit_prd_architecture_rules_phases_memory_phase_plan_2day, proofgate_2_day_ai_agent_build_kit_prd_architecture_rules_phases_memory_scope_gates, proofgate_2_day_ai_agent_build_kit_prd_architecture_rules_phases_memory_definition_of_done, proofgate_2_day_ai_agent_build_kit_prd_architecture_rules_phases_memory_memory_file, proofgate_2_day_ai_agent_build_kit_prd_architecture_rules_phases_memory_agents_md_rules, proofgate_2_day_ai_agent_build_kit_prd_architecture_rules_phases_memory_agent_working_model [INFERRED 0.85]
- **Defence-in-Depth Security Model** — proofgate_2_day_ai_agent_build_kit_prd_architecture_rules_phases_memory_rls_security_boundary, proofgate_2_day_ai_agent_build_kit_prd_architecture_rules_phases_memory_service_role_confinement, proofgate_2_day_ai_agent_build_kit_prd_architecture_rules_phases_memory_server_side_redaction, proofgate_2_day_ai_agent_build_kit_prd_architecture_rules_phases_memory_untrusted_source_wrapping, proofgate_2_day_ai_agent_build_kit_prd_architecture_rules_phases_memory_ssrf_protection, proofgate_2_day_ai_agent_build_kit_prd_architecture_rules_phases_memory_provider_token_storage [INFERRED 0.85]
- **Durable 12-Step Scan Pipeline** — tractiondiff_backend_architecture_full_platform_scan, tractiondiff_backend_architecture_emit_telemetry, tractiondiff_backend_architecture_scan_github_repo, tractiondiff_backend_architecture_scan_website_and_security, tractiondiff_backend_architecture_run_typed_block, tractiondiff_backend_architecture_recommend_tools_for_project [EXTRACTED 1.00]
- **Real-Time Animation Telemetry Loop** — tractiondiff_backend_architecture_emit_telemetry, tractiondiff_backend_architecture_scan_telemetry_table, tractiondiff_backend_architecture_sse_stream_endpoint, tractiondiff_backend_architecture_animation_event_bus, tractiondiff_backend_architecture_progressive_block_hydration [EXTRACTED 1.00]
- **Tool Recommendation Stack** — tractiondiff_backend_architecture_recommend_tools_for_project, tractiondiff_backend_architecture_match_tools_for_project, tractiondiff_backend_architecture_tools_catalog_table, tractiondiff_backend_architecture_resolve_tool_icon, tractiondiff_backend_architecture_project_tool_matches_table, tractiondiff_backend_architecture_pgvector_tool_matching [EXTRACTED 1.00]
- **12-Block Scan Pipeline** — tractiondiff_v2_backend_upgrade_questions_system, tractiondiff_v2_backend_upgrade_block_12_competitor_matrix, tractiondiff_v2_backend_upgrade_pain_point_radar, tractiondiff_v2_backend_upgrade_tools_creative_catalog, tractiondiff_v2_backend_upgrade_full_platform_scan [EXTRACTED 1.00]
- **Mobbin-Inspired UI System** — design_curated_gtm_library, design_pill_geometry, design_monochrome_spine_rule, design_geist_typography, impeccable_surfaces_app_page_tsx_mobbin_pinned [INFERRED 0.85]
- **Non-Negotiable Engineering Rules** — agents_typed_model_calls, agents_cost_caps, agents_rls_security_boundary, agents_inngest_for_long_work, agents_fail_soft, agents_clients_boundary [EXTRACTED 1.00]
- **Server-side paywall redaction** — docs_01_architecture_server_side_redaction, docs_10_decisions_adr_006, docs_06_ui_spec_paywall, docs_19_modular_reports_read_report, docs_12_security_threat_model [INFERRED 0.85]
- **Evidence-backed output chain** — docs_10_decisions_adr_010, docs_08_rules_product_rules, docs_05_ai_prompt_spec_feature_inventory_schema, docs_03_data_model_project_features, docs_00_prd_deep_scanner [INFERRED 0.85]
- **Untrusted input defence** — docs_05_ai_prompt_spec_prompt_injection_defence, docs_12_security_prompt_injection, docs_12_security_source_code_handling, docs_05_ai_prompt_spec_context_trimming [INFERRED 0.75]

## Communities (96 total, 26 thin omitted)

### Community 0 - "Block Workspace UI"
Cohesion: 0.07
Nodes (71): setSignalStatus(), AdsPlaybook(), Audit(), BlockContent(), Communities(), CopyDiffBlock(), label(), Posts() (+63 more)

### Community 1 - "App Pages & Routes"
Cohesion: 0.09
Nodes (37): AccountPage(), instant, ERRORS, instant, NewProjectPage(), AuthAwareNavbar(), Home(), AuthAwareNavbar() (+29 more)

### Community 2 - "Architecture Decisions & Rules"
Cohesion: 0.06
Nodes (31): ADR Log (docs/10-DECISIONS.md), AGENTS.md Non-Negotiable Rules, AI SDK (generateText + Output.object), Channel & Money Guardrail (F3), Clarity Score (0-100), Per-Audit Cost Model, Deep Scanner (F1), ProofGate Document Set (+23 more)

### Community 3 - "System Architecture Overview"
Cohesion: 0.05
Nodes (34): Inngest v4 durable functions, Model routing per job, Observability stack, Nine-step scan pipeline, Supabase Postgres with RLS, System shape: Next.js + Supabase + Inngest, user_integrations table, createProject server action (+26 more)

### Community 4 - "Hacker News Scanner"
Cohesion: 0.10
Nodes (23): IntentScore, HnHit, normalizeHnHits(), searchHN(), stripHtml(), LIMITS, baseProject, baseSignals (+15 more)

### Community 5 - "API Route Handlers"
Cohesion: 0.13
Nodes (29): GET, maxDuration, POST, PUT, POST(), getUserEmailById(), captureServerEvent(), auditReadyEmail() (+21 more)

### Community 6 - "Agent Reach Bridge Deps"
Cohesion: 0.09
Nodes (13): _fetch_reddit_public_json(), health(), _parse_doctor_output(), RedditSearchRequest, _require_bearer_auth(), _sanitize_query(), scrape_reddit(), scrape_reddit_thread() (+5 more)

### Community 7 - "Workspace Blocks & Adapter"
Cohesion: 0.08
Nodes (28): CATEGORY_SYMBOL, ADR-0006, MicroICPSchema, ToolCatalogItem, FeatureRow, MicroIcpArraySchema, ProjectRow, AuditCategoryBar (+20 more)

### Community 8 - "Backend Architecture Concepts"
Cohesion: 0.09
Nodes (31): Animation Event Bus, assertSafePublicUrl, BANNED_JARGON List, Block Separation Matrix, Server-Side Redacted Blocks Fetch Route (/api/scans/[projectId]/blocks), Eleven Typed Output Blocks, emitTelemetry, fetchLiveBuyerSignals (+23 more)

### Community 9 - "Website Scanning (Firecrawl)"
Cohesion: 0.14
Nodes (19): client(), FirecrawlQuotaError, isQuotaError(), mapSite(), scrapePages(), cleanText(), HEADER_NAMES, HOSTED_SUBDOMAINS (+11 more)

### Community 10 - "Agent Reach Client"
Cohesion: 0.18
Nodes (24): BridgeHealthSchema, BridgePostSchema, BridgeSearchResponseSchema, BridgeThreadResponseSchema, BridgeWebResponseSchema, callBridge(), checkHealth(), getBridgeConfig() (+16 more)

### Community 11 - "Block Zod Schemas"
Cohesion: 0.07
Nodes (24): lib/inngest/functions, lib/supabase/admin.ts service role, Block03FeatureTriageSchema, Block05StrategySchema, Block06GrowthRetentionSchema, Block07AdsColdDmSchema, Block08SamplePostsSchema, Block09RadarCommunitiesSchema (+16 more)

### Community 12 - "Stream & Account Routes"
Cohesion: 0.17
Nodes (18): DELETE(), GET(), GET(), maxDuration, mock, params, GET(), Input (+10 more)

### Community 13 - "Project Page & Blocks Routes"
Cohesion: 0.18
Nodes (18): GET(), POST(), instant, ProjectPage(), MobbinScanTelemetryHud(), ProjectWorkspaceClient(), readReport(), redactBlocks() (+10 more)

### Community 14 - "GitHub CI Workflow"
Cohesion: 0.08
Nodes (24): env, runs-on, steps, timeout-minutes, concurrency, cancel-in-progress, group, NEXT_TELEMETRY_DISABLED (+16 more)

### Community 15 - "Agent Prompt Builders"
Cohesion: 0.18
Nodes (16): buildReplyPrompt(), REPLY_SYSTEM, buildExtractPrompt(), EXTRACT_SYSTEM, wrapUntrusted(), buildGuardrailsPrompt(), GUARDRAILS_SYSTEM, SYSTEM_PREAMBLE (+8 more)

### Community 16 - "Payments Webhook Tests"
Cohesion: 0.13
Nodes (18): body, { record, send, after, revalidatePath }, signature, hmac(), LemonSchema, parseLemon(), parseStripe(), PaymentEvent (+10 more)

### Community 17 - "Showcase Inspector & Blocks"
Cohesion: 0.29
Nodes (16): ShowcaseInspectorModal(), CopyPillButton(), Block01XRay(), Block02Audit(), Block03RequiredWaste(), Block04CopyDiff(), Block05Strategy(), Block06GrowthRetention() (+8 more)

### Community 18 - "ElevenBlock Workspace"
Cohesion: 0.10
Nodes (20): AuditPayloadSchema, BlockContent(), BlockEnvelopeSchema, CopyDiffPayloadSchema, ElevenBlockResponse, ElevenBlockResponseSchema, ElevenBlockWorkspace(), ElevenBlockWorkspaceProps (+12 more)

### Community 19 - "Block Schema Registry"
Cohesion: 0.17
Nodes (16): AnimationTypeSchema, Block02Audit100Schema, Block04GapsDiffSchema, Block12CompetitorMatrixSchema, BLOCK_SCHEMAS, BlockKey, BLOCKS, PILLAR_WEIGHTS (+8 more)

### Community 20 - "GitHub Client"
Cohesion: 0.19
Nodes (18): getGitHubOAuthToken(), client(), fetchRepoFiles(), GitHubAuthError, isAuthError(), listRepoTree(), parseRepo(), PATH_SCORES (+10 more)

### Community 21 - "UI Primitives & Errors"
Cohesion: 0.18
Nodes (9): GlobalError(), Tab, PLATFORM_LABEL, PLATFORM_PILLS, platformIconProps(), STATUS_PILLS, Block09Payload, lucide-react (+1 more)

### Community 22 - "shadcn Config"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 23 - "Runtime Dependencies"
Cohesion: 0.10
Nodes (21): dependencies, class-variance-authority@^0.7.1, @clerk/nextjs@^7.15.0, cn@^0.5.2, firecrawl@^4.58.0, inngest@^4.27.0, lucide-react@^1.89.0, next@16.5.1 (+13 more)

### Community 24 - "Auth Pages & Layout"
Cohesion: 0.17
Nodes (15): AppLayout(), instant, ClerkSignInCard(), LoginPage(), RedirectIfSignedIn(), ClerkSignUpCard(), RedirectIfSignedIn(), SignUpPage() (+7 more)

### Community 25 - "Redaction Schemas"
Cohesion: 0.10
Nodes (18): ChannelItemSchema, DeadZoneChannelSchema, JargonFlagSchema, MoneyTrapSchema, ScoreBreakdownSchema, SpendRuleSchema, ToolStackItemSchema, ChannelItem (+10 more)

### Community 26 - "TypeScript Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 27 - "Landing Hero & Tools"
Cohesion: 0.19
Nodes (13): FEATURED_TOOL_IDS, looksLikeRepo(), MobbinHero(), ToolBrandIcon(), PRICING_FILTERS, ECOSYSTEM_PLATFORMS, EcosystemBrandItem, TOOL_DIRECTORY_CATEGORIES (+5 more)

### Community 28 - "AI SDK Dependencies"
Cohesion: 0.11
Nodes (17): ai@^7.1.3, @ai-sdk/anthropic@^4.0.118, @octokit/rest@^22.0.1, posthog-js@^1.458.0, react-dom@19.3.1, server-only@^0.0.1, shadcn@^4.24.1, name (+9 more)

### Community 29 - "Showcase Gallery Toolbar"
Cohesion: 0.21
Nodes (14): AuditShowcaseGrid(), GalleryFilterToolbar(), GalleryFilterToolbarProps, SHOWCASE_CATEGORIES, SHOWCASE_SEGMENTS, ShowcaseSortOption, MobbinLandingClient(), MobbinLandingClientProps (+6 more)

### Community 30 - "Instrumentation & Scrubbing"
Cohesion: 0.21
Nodes (10): onRouterTransitionStart, onRequestError, register(), ALLOWED_CONTEXTS, ScrubbableEvent, scrubSentryEvent(), ScrubUser, sentryOptions() (+2 more)

### Community 31 - "AI Model Routing"
Cohesion: 0.25
Nodes (14): createOpenRouterClient(), DEFAULT_CHEAP_MODEL, DEFAULT_COPY_MODEL, DEFAULT_EMBED_MODEL, DEFAULT_EXTRACT_MODEL, embeddingModel(), FALLBACK_PAIRS, getFallbackModels() (+6 more)

### Community 32 - "Master Build Prompts"
Cohesion: 0.22
Nodes (17): TractionDiff Master Build Prompts, Prompt 02 - SaaS Discovery Questions System, Prompt 04 - Category Competitor Engine, Prompt 06 - Tools Catalog & Brand Icons, Prompt 07 - 12-Block Zod Schemas & Anti-Slop Prompts, Prompt 08 - Inngest Orchestrator & SSE Stream, Prompt 09 - Paywall Redaction & Payment Webhooks, Prompt 13 - 12-Block Workspace UI (+9 more)

### Community 33 - "Root Layout & Theme"
Cohesion: 0.17
Nodes (12): geistMono, metadata, RootLayout(), saansFallback, ThemeProvider(), Toaster(), @clerk/ui@^1.47.5, next-themes@^0.4.6 (+4 more)

### Community 34 - "Pricing FAQ & Tokens"
Cohesion: 0.13
Nodes (14): FAQ_ITEMS, FREE_FEATURES, PASS_FEATURES, MOBBIN_CARD_STAGE, MOBBIN_COLORS, MOBBIN_EASE, MOBBIN_INNER_FRAME, MOBBIN_MOTION (+6 more)

### Community 35 - "Workspace Showcase"
Cohesion: 0.19
Nodes (11): PreviewTab, SAMPLE_FEATURES, SAMPLE_RADAR, SourceMode, WorkspaceShowcase(), BrandMark(), FooterStage(), LETTERS (+3 more)

### Community 36 - "AI Run & Usage Metrics"
Cohesion: 0.21
Nodes (10): AiUsageMetrics, OpenRouterMetaSchema, parseUsageMetrics(), recordUsageEvent(), runStructured(), UsageSchema, intakeFollowUp, deriveHeroCopy() (+2 more)

### Community 37 - "Audit Preview Cards"
Cohesion: 0.24
Nodes (12): AuditPreviewCard(), AuditPreviewCardProps, AuditVariantFrame(), CopyVariantFrame(), RadarVariantFrame(), ToolsVariantFrame(), AuditShowcaseGridProps, ShowcaseCategory (+4 more)

### Community 38 - "Repo Rules (AGENTS.md)"
Cohesion: 0.14
Nodes (3): AGENTS.md Repository Rules, MVP v0.1 Launch Status, Prompt 00 - Master Agent Rules & Mobbin Design Tokens

### Community 39 - "Intake Questions Flow"
Cohesion: 0.20
Nodes (11): access(), GET(), Params, POST(), AdaptiveQuestionsSchema, BusinessModel, COMMON_SAAS_QUESTIONS, Intake (+3 more)

### Community 40 - "Scan & Project Creation"
Cohesion: 0.35
Nodes (9): POST(), createProject(), field(), IntakeSchema, createScan(), CreateScanSchema, ReservationError, normalizeGithubRepoInput() (+1 more)

### Community 41 - "Scan Telemetry HUD"
Cohesion: 0.16
Nodes (11): AnimationStage(), ScanProjectInfo, StatusResponse, V01_STAGE_INDEX, SHOWCASE_SAMPLE_CARDS, TELEMETRY_SCRIPT, WORKSPACE_BLOCK_METAS, ScanAnimationType (+3 more)

### Community 42 - "Sample Payloads"
Cohesion: 0.15
Nodes (9): BlockKeySchema, firstValue, refs, SAMPLE_PAYLOADS, BlockView, BlockViewSchema, RadarCardSchema, ReportSnapshot (+1 more)

### Community 43 - "Dev Dependencies"
Cohesion: 0.14
Nodes (14): devDependencies, tailwindcss@4.3.3, @tailwindcss/turbopack@4.3.3, @types/node@^22.20.7, @types/react@^19, @types/react-dom@^19, typescript@^5, vitest@^5.1.2 (+6 more)

### Community 44 - "Product Positioning & Principles"
Cohesion: 0.18
Nodes (10): Direction Contract, Code-Grounded GTM Diagnostics, Shipped, Stuck Persona, ProofGate Product Blueprint, 14-Day MVP Build Plan, Channel Truth & Money Guardrails, Competitor Gap Matrix, Pricing Tripwire ($0 / $29 / $59) (+2 more)

### Community 45 - "Redaction Tests & Client"
Cohesion: 0.18
Nodes (8): audit, CopyRow, GuardrailRow, guardrails, SignalRow, Database, Json, TableDef

### Community 46 - "Showcase Gallery Grid"
Cohesion: 0.27
Nodes (10): GALLERY_CATEGORIES, GALLERY_SEGMENTS, GalleryCategory, GallerySegment, GallerySort, GalleryToolbar(), BlockCardGlyph(), PreviewFrame() (+2 more)

### Community 47 - "Delete Actions & App Page"
Cohesion: 0.27
Nodes (6): DeleteAccountButton(), DeleteProjectButton(), AppPage(), instant, nextConfig, next

### Community 48 - "Live Scan Telemetry Modal"
Cohesion: 0.20
Nodes (10): formatElapsed(), LiveScanTelemetryModal(), LiveScanTelemetryModalProps, ORBIT_TOOLS, PIPELINE_STAGES, ScanTelemetryEvent, ScanTelemetryEventSchema, TelemetryAnimationType (+2 more)

### Community 49 - "Database Tables & RLS"
Cohesion: 0.18
Nodes (9): channel_guardrails table, competitors table, copy_audits table, project_features table, projects table, radar_signals table, scan_events table, RLS matrix (+1 more)

### Community 50 - "Tool Icon Resolver"
Cohesion: 0.24
Nodes (9): Block01XRaySchema, Block10ToolsStackSchema, CreativeToolCategorySchema, ToolSchema, resolveToolIcon(), rankTools(), recommendTools(), Tool (+1 more)

### Community 51 - "Radar Refresh Actions"
Cohesion: 0.27
Nodes (7): queueRadarRefresh(), retryRadar(), RetryRadarSchema, SetStatusSchema, canTransition(), SignalStatus, TRANSITIONS

### Community 52 - "Serper Search Client"
Cohesion: 0.36
Nodes (8): normalizeSerperResults(), platformForSite(), publishedAt(), requestSearch(), searchRecent(), searchWeb(), SerperError, SerperResponse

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

### Community 58 - "Guardrail Validation"
Cohesion: 0.31
Nodes (7): GENERIC_CHANNELS, GuardrailValidation, isGenericChannel(), base, validateGuardrails(), Guardrails, GuardrailSchema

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

### Community 63 - "Audit Inspector Modal"
Cohesion: 0.33
Nodes (6): AuditInspectorModal(), AuditInspectorModalProps, defaultBlockForVariant(), INSPECTOR_BLOCKS, POST_TABS, PostChannel

### Community 64 - "Editorial Hero"
Cohesion: 0.47
Nodes (5): detectSourceKind(), MobbinEditorialHero(), MobbinEditorialHeroProps, SAMPLE_SOURCES, StackLogo()

### Community 65 - "Feature Roadmap Status"
Cohesion: 0.33
Nodes (3): Live Buyer Radar + Reply Composer (F4), Validation Pass pricing tier, Paywall card

### Community 66 - "ESLint Config"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^10, eslint-config-next@16.5.1, eslint, eslint-config-next

### Community 67 - "Schema Tests"
Cohesion: 0.33
Nodes (4): CopyAuditSchema, FeatureInventorySchema, copyAudit, valid

### Community 68 - "Working Model & Phases"
Cohesion: 0.33
Nodes (6): Agent Working Model (single branch vs worktrees), Definition of Done (feature / phase / MVP), Launch Checklist, docs/09-MEMORY.md Persistent Memory, Two-Day Phase Plan (Phases 0-9), Scope Gates G1-G6

### Community 69 - "Product Rules"
Cohesion: 0.40
Nodes (3): Channel & Money Guardrail (F3), Shipped, Stuck persona, TractionDiff product

### Community 71 - "CI & Deployment"
Cohesion: 0.50
Nodes (4): Branch protection, Deployment flow, Pull-request CI checks, Rollback plan

## Ambiguous Edges - Review These
- `The Curated GTM Library (Creative North Star)` → `Evidence Console Design World`  [AMBIGUOUS]
  .impeccable/review/finish-review.md · relation: conceptually_related_to

## Knowledge Gaps
- **86 isolated node(s):** `ADR-0006`, `Micro-ICP`, `Scope Gates G1-G6`, `Agent Working Model (single branch vs worktrees)`, `Launch Checklist` (+81 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 464 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **26 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `zod` connect `Stream & Account Routes` to `Block Workspace UI`, `Hacker News Scanner`, `API Route Handlers`, `Agent Reach Client`, `Block Zod Schemas`, `Project Page & Blocks Routes`, `Agent Prompt Builders`, `Payments Webhook Tests`, `ElevenBlock Workspace`, `Block Schema Registry`, `GitHub Client`, `Runtime Dependencies`, `Redaction Schemas`, `AI SDK Dependencies`, `AI Run & Usage Metrics`, `Intake Questions Flow`, `Scan & Project Creation`, `Sample Payloads`, `Live Scan Telemetry Modal`, `Tool Icon Resolver`, `Radar Refresh Actions`, `Serper Search Client`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **What connects `ADR-0006`, `Micro-ICP`, `Scope Gates G1-G6` to the rest of the system?**
  _86 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Block Workspace UI` be split into smaller, more focused modules?**
  _Cohesion score 0.0702970297029703 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Delete Actions & App Page` to `Block Workspace UI`, `App Pages & Routes`, `API Route Handlers`, `Stream & Account Routes`, `Project Page & Blocks Routes`, `Showcase Inspector & Blocks`, `ElevenBlock Workspace`, `UI Primitives & Errors`, `Runtime Dependencies`, `Auth Pages & Layout`, `Landing Hero & Tools`, `AI SDK Dependencies`, `Showcase Gallery Toolbar`, `Root Layout & Theme`, `Pricing FAQ & Tokens`, `Workspace Showcase`, `Intake Questions Flow`, `Scan & Project Creation`, `Scan Telemetry HUD`, `Radar Refresh Actions`, `Audit Inspector Modal`, `Editorial Hero`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Should `App Pages & Routes` be split into smaller, more focused modules?**
  _Cohesion score 0.08653061224489796 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `UI Primitives & Errors` to `Block Workspace UI`, `App Pages & Routes`, `Editorial Hero`, `Pricing FAQ & Tokens`, `Workspace Showcase`, `Audit Preview Cards`, `Root Layout & Theme`, `Scan Telemetry HUD`, `Showcase Gallery Grid`, `Delete Actions & App Page`, `Live Scan Telemetry Modal`, `Showcase Inspector & Blocks`, `ElevenBlock Workspace`, `Runtime Dependencies`, `Landing Hero & Tools`, `AI SDK Dependencies`, `Showcase Gallery Toolbar`, `Audit Inspector Modal`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `The Curated GTM Library (Creative North Star)` and `Evidence Console Design World`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._