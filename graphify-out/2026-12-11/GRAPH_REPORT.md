# Graph Report - TractionDiff  (2026-12-11)

## Corpus Check
- 186 files · ~193,885 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 16 file(s) not represented in the graph (top: (none) 14, .ico 1, .css 1)

## Summary
- 787 nodes · 1970 edges · 60 communities (37 shown, 23 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 4 edges (avg confidence: 0.89)
- Token cost: 72,033 input · 2,437 output

## Graph Freshness
- Built from commit: `9ee2fb00`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- [projectId]/page.tsx
- payments.ts
- createClient
- dialog.tsx
- scan-project.ts
- dependencies
- shadcn component config
- TypeScript config
- schemas.ts
- Dev dependencies
- Product documentation set
- Package scripts
- Source chips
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
- sonner.tsx
- TractionDiff — Complete Backend Architecture & Full Working Implementation Guide
- redact.ts
- redact.test.ts
- scrub.ts
- ai/guardrails.ts
- project-blocks.ts
- full-platform-scan.ts
- steps
- read.ts
- TractionDiff
- app/layout.tsx
- package.json
- Platform redesign
- Platform redesign
- block-content.tsx
- url.ts
- regenerate-block.ts
- verify-rls.ts
- vitest
- ai.ts
- firecrawl.ts
- catalog-engine.ts
- class-variance-authority
- firecrawl
- @octokit/rest

## God Nodes (most connected - your core abstractions)
1. `Button()` - 38 edges
2. `createClient()` - 36 edges
3. `next` - 28 edges
4. `lucide-react` - 26 edges
5. `ProjectPage()` - 25 edges
6. `Card()` - 25 edges
7. `CardHeader()` - 25 edges
8. `CardTitle()` - 25 edges
9. `CardContent()` - 25 edges
10. `zod` - 25 edges

## Surprising Connections (you probably didn't know these)
- `How the Animation Event Bus Works` --references--> `emitTelemetry()`  [INFERRED]
  TRACTIONDIFF_BACKEND_ARCHITECTURE.md → lib/inngest/functions/project-blocks.ts
- `GET()` --calls--> `createClient()`  [EXTRACTED]
  app/api/scan/status/route.ts → lib/supabase/server.ts
- `GET()` --calls--> `createClient()`  [EXTRACTED]
  app/api/scans/[projectId]/blocks/route.ts → lib/supabase/server.ts
- `POST()` --calls--> `createClient()`  [EXTRACTED]
  app/api/scans/[projectId]/regenerate/route.ts → lib/supabase/server.ts
- `GET()` --calls--> `createClient()`  [EXTRACTED]
  app/api/scans/[projectId]/stream/route.ts → lib/supabase/server.ts

## Import Cycles
- None detected.

## Communities (60 total, 23 thin omitted)

### Community 0 - "[projectId]/page.tsx"
Cohesion: 0.07
Nodes (76): DeleteProjectButton(), AppLayout(), instant, errors, NewProjectPage(), pricePoints, CopyButton(), BREAKDOWN (+68 more)

### Community 1 - "payments.ts"
Cohesion: 0.12
Nodes (27): POST(), buildCheckoutUrl(), hmac(), IdSchema, LemonSchema, parseLemon(), parseStripe(), PaymentEvent (+19 more)

### Community 2 - "createClient"
Cohesion: 0.09
Nodes (31): GET(), POST(), GET(), maxDuration, POST(), deleteProject(), DeleteProjectSchema, createProject() (+23 more)

### Community 3 - "dialog.tsx"
Cohesion: 0.22
Nodes (4): DialogContent(), DialogFooter(), DialogOverlay(), DialogPortal()

### Community 4 - "scan-project.ts"
Cohesion: 0.17
Nodes (23): buildReplyPrompt(), REPLY_SYSTEM, buildExtractPrompt(), EXTRACT_SYSTEM, wrapUntrusted(), buildGuardrailRepairPrompt(), buildGuardrailsPrompt(), GUARDRAILS_SYSTEM (+15 more)

### Community 5 - "dependencies"
Cohesion: 0.11
Nodes (18): dependencies, @ai-sdk/anthropic@^4.0.118, cn@^0.5.2, lucide-react@^1.89.0, next@16.5.1, radix-ui@^1.8.4, react@19.3.1, react-dom@19.3.1 (+10 more)

### Community 6 - "shadcn component config"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 7 - "TypeScript config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 8 - "schemas.ts"
Cohesion: 0.08
Nodes (24): Block03FeatureTriageSchema, Block05StrategySchema, Block06GrowthRetentionSchema, Block07AdsColdDmSchema, Block08SamplePostsSchema, Block09RadarCommunitiesSchema, Block11AiPlaybookSchema, CopyAudit (+16 more)

### Community 9 - "Dev dependencies"
Cohesion: 0.14
Nodes (14): devDependencies, tailwindcss@4.3.3, @tailwindcss/turbopack@4.3.3, @types/node@^22.20.7, @types/react@^19, @types/react-dom@^19, typescript@^5, vitest@^5.1.2 (+6 more)

### Community 10 - "Product documentation set"
Cohesion: 0.22
Nodes (9): Docs 00 Prd, Docs 01 Architecture, Docs 02 Repo Structure, Docs 03 Data Model, Docs 04 Api Contracts, Docs 05 Ai Prompt Spec, Docs 07 Phases 2Day, Docs 15 Cost Model (+1 more)

### Community 11 - "Package scripts"
Cohesion: 0.22
Nodes (9): scripts, build, check:env, dev, lint, start, test, typecheck (+1 more)

### Community 12 - "Source chips"
Cohesion: 0.05
Nodes (40): 10. Iconography, 11. File and Component Map, 12.1 `app/globals.css` structure, 12.2 Z-index (`lib/design/z.ts`), 12. CSS Architecture, 13. Microcopy Rules, 14. Responsive Checklist, 15. Agents: Rules for Every UI Change (+32 more)

### Community 13 - "Env checker script"
Cohesion: 0.33
Nodes (6): buildTime, has(), optional, runtime, runtimeRequired, show()

### Community 14 - "eslint.config.mjs"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^10, eslint-config-next@16.5.1, eslint, eslint-config-next

### Community 16 - "refresh-radar.ts"
Cohesion: 0.16
Nodes (20): IntentScore, normalizeSerperResults(), platformForSite(), searchRecent(), SerperError, SerperOrganic, LIMITS, inngest (+12 more)

### Community 34 - "sonner.tsx"
Cohesion: 0.33
Nodes (4): next-themes@^0.4.6, sonner@^2.0.8, next-themes, sonner

### Community 35 - "TractionDiff — Complete Backend Architecture & Full Working Implementation Guide"
Cohesion: 0.06
Nodes (31): 10. Durable 12-Step Inngest Orchestrator, 11. Backend API Routes, 12. Frontend Progressive Block Hydration & Framer Motion Animation Contract, 13. Environment Variables & Deployment Checklist, 1. System Architecture & Modular Block Blueprint, 2. Real-Time Scanning & Action Animation Architecture, 3. Complete Directory Structure, 4. PostgreSQL + `pgvector` Database Schema & RLS (+23 more)

### Community 36 - "redact.ts"
Cohesion: 0.09
Nodes (20): ChannelItemSchema, DeadZoneChannelSchema, JargonFlagSchema, MoneyTrapSchema, ScoreBreakdownSchema, SpendRuleSchema, ToolStackItemSchema, ChannelItem (+12 more)

### Community 37 - "redact.test.ts"
Cohesion: 0.29
Nodes (5): audit, CopyRow, GuardrailRow, guardrails, SignalRow

### Community 38 - "scrub.ts"
Cohesion: 0.21
Nodes (10): onRouterTransitionStart, onRequestError, register(), ALLOWED_CONTEXTS, ScrubbableEvent, scrubSentryEvent(), ScrubUser, sentryOptions() (+2 more)

### Community 39 - "ai/guardrails.ts"
Cohesion: 0.31
Nodes (7): GENERIC_CHANNELS, GuardrailValidation, isGenericChannel(), base, validateGuardrails(), Guardrails, GuardrailSchema

### Community 40 - "project-blocks.ts"
Cohesion: 0.13
Nodes (17): AnimationTypeSchema, Block02Audit100Schema, Block04GapsDiffSchema, BLOCK_SCHEMAS, BlockKey, BLOCKS, PILLAR_WEIGHTS, BLOCK_SYSTEM (+9 more)

### Community 41 - "full-platform-scan.ts"
Cohesion: 0.16
Nodes (21): GET, maxDuration, POST, PUT, client(), fetchRepoFiles(), GitHubAuthError, isAuthError() (+13 more)

### Community 42 - "steps"
Cohesion: 0.08
Nodes (24): env, runs-on, steps, timeout-minutes, concurrency, cancel-in-progress, group, NEXT_TELEMETRY_DISABLED (+16 more)

### Community 43 - "read.ts"
Cohesion: 0.16
Nodes (12): GET(), readReport(), redactBlocks(), hasValidationPass(), redactRadar(), isWithinDays(), now, Database (+4 more)

### Community 44 - "TractionDiff"
Cohesion: 0.20
Nodes (9): Brand Commitments, Capabilities and Constraints, Evidence on Hand, Operating Context, Platform, Product Principles, Product Purpose, TractionDiff (+1 more)

### Community 45 - "app/layout.tsx"
Cohesion: 0.32
Nodes (5): geistMono, geistSans, metadata, RootLayout(), ThemeProvider()

### Community 46 - "package.json"
Cohesion: 0.14
Nodes (13): ai@^7.1.3, inngest@^4.27.0, posthog-js@^1.458.0, server-only@^0.0.1, shadcn@^4.24.1, name, private, version (+5 more)

### Community 49 - "block-content.tsx"
Cohesion: 0.24
Nodes (16): GET(), Input, Audit(), BlockContent(), CopyDiffBlock(), label(), Posts(), StructuredContent() (+8 more)

### Community 50 - "url.ts"
Cohesion: 0.26
Nodes (6): HEADER_NAMES, probeWebsite(), isPrivateAddress(), isPublicHttpUrl(), PAGE_SCORES, rankPages()

### Community 51 - "regenerate-block.ts"
Cohesion: 0.20
Nodes (8): BlockKeySchema, BlockView, BlockViewSchema, RadarCardSchema, ReportSnapshot, ReportSnapshotSchema, SavedContextSchema, Input

### Community 52 - "verify-rls.ts"
Cohesion: 0.28
Nodes (7): admin, check(), passwordA, passwordB, readDenied(), stamp, writeDenied()

### Community 53 - "vitest"
Cohesion: 0.36
Nodes (5): HnHit, normalizeHnHits(), searchHN(), stripHtml(), vitest

### Community 54 - "ai.ts"
Cohesion: 0.48
Nodes (4): languageModel(), MODELS, requireEnv(), runStructured()

### Community 55 - "firecrawl.ts"
Cohesion: 0.80
Nodes (5): client(), FirecrawlQuotaError, isQuotaError(), mapSite(), scrapePages()

### Community 56 - "catalog-engine.ts"
Cohesion: 0.50
Nodes (4): Block01XRaySchema, Block10ToolsStackSchema, rankTools(), recommendTools()

## Knowledge Gaps
- **20 isolated node(s):** `Docs 02 Repo Structure`, `Docs 03 Data Model`, `Docs 04 Api Contracts`, `Docs 05 Ai Prompt Spec`, `Docs 15 Cost Model` (+15 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 302 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `zod` connect `createClient` to `[projectId]/page.tsx`, `payments.ts`, `redact.ts`, `scan-project.ts`, `dependencies`, `schemas.ts`, `full-platform-scan.ts`, `project-blocks.ts`, `read.ts`, `package.json`, `refresh-radar.ts`, `block-content.tsx`, `regenerate-block.ts`, `ai.ts`, `catalog-engine.ts`?**
  _High betweenness centrality (0.103) - this node is a cross-community bridge._
- **What connects `Docs 02 Repo Structure`, `Docs 03 Data Model`, `Docs 04 Api Contracts` to the rest of the system?**
  _20 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `[projectId]/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07086834733893557 - nodes in this community are weakly interconnected._
- **Why does `emitTelemetry()` connect `full-platform-scan.ts` to `project-blocks.ts`, `TractionDiff — Complete Backend Architecture & Full Working Implementation Guide`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `payments.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11587301587301588 - nodes in this community are weakly interconnected._
- **Why does `How the Animation Event Bus Works` connect `TractionDiff — Complete Backend Architecture & Full Working Implementation Guide` to `full-platform-scan.ts`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Should `createClient` be split into smaller, more focused modules?**
  _Cohesion score 0.09042553191489362 - nodes in this community are weakly interconnected._