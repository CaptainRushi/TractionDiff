# Graph Report - TractionDiff  (2026-12-10)

## Corpus Check
- 143 files · ~94,269 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: (none) 12, .ico 1, .css 1)

## Summary
- 542 nodes · 1261 edges · 44 communities (23 shown, 21 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.87)
- Token cost: 72,033 input · 2,437 output

## Graph Freshness
- Built from commit: `62f5d607`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- [projectId]/page.tsx
- new/actions.ts
- createClient
- dialog.tsx
- refresh-radar.ts
- dependencies
- shadcn component config
- TypeScript config
- schemas.ts
- Dev dependencies
- Product documentation set
- Package scripts
- RLS verification script
- Env checker script
- eslint.config.mjs
- Domain types
- payments.ts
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
- loading.tsx
- redact.ts
- redact.test.ts
- scrub.ts
- ai/guardrails.ts
- isWithinDays
- schemas.test.ts
- react-dom@19.3.1
- supabase/types.ts

## God Nodes (most connected - your core abstractions)
1. `Button()` - 30 edges
2. `createClient()` - 26 edges
3. `ProjectPage()` - 25 edges
4. `Card()` - 25 edges
5. `scanProject` - 25 edges
6. `CardHeader()` - 23 edges
7. `CardTitle()` - 23 edges
8. `CardContent()` - 23 edges
9. `next` - 23 edges
10. `vitest` - 20 edges

## Surprising Connections (you probably didn't know these)
- `GET()` --calls--> `createClient()`  [EXTRACTED]
  app/api/scan/status/route.ts → lib/supabase/server.ts
- `POST()` --calls--> `verifyWebhook()`  [EXTRACTED]
  app/api/webhooks/payments/route.ts → lib/clients/payments.ts
- `POST()` --calls--> `createAdminClient()`  [EXTRACTED]
  app/api/webhooks/payments/route.ts → lib/supabase/admin.ts
- `AppLayout()` --calls--> `Button()`  [EXTRACTED]
  app/app/layout.tsx → components/ui/button.tsx
- `createProject()` --calls--> `createClient()`  [EXTRACTED]
  app/app/new/actions.ts → lib/supabase/server.ts

## Import Cycles
- None detected.

## Communities (44 total, 21 thin omitted)

### Community 0 - "[projectId]/page.tsx"
Cohesion: 0.09
Nodes (56): DeleteProjectButton(), errors, NewProjectPage(), pricePoints, CopyButton(), BREAKDOWN, CopyDiff(), Feature (+48 more)

### Community 1 - "new/actions.ts"
Cohesion: 0.14
Nodes (19): POST(), createProject(), CreateProjectSchema, field(), captureServerEvent(), auditReadyEmail(), client(), EmailError (+11 more)

### Community 2 - "createClient"
Cohesion: 0.09
Nodes (26): GET(), deleteProject(), DeleteProjectSchema, AppLayout(), instant, retryRadar(), RetryRadarSchema, setSignalStatus() (+18 more)

### Community 3 - "dialog.tsx"
Cohesion: 0.22
Nodes (4): DialogContent(), DialogFooter(), DialogOverlay(), DialogPortal()

### Community 4 - "refresh-radar.ts"
Cohesion: 0.05
Nodes (73): GET, maxDuration, POST, PUT, languageModel(), MODELS, requireEnv(), buildReplyPrompt() (+65 more)

### Community 5 - "dependencies"
Cohesion: 0.09
Nodes (23): dependencies, ai@^7.1.3, @ai-sdk/anthropic@^4.0.118, class-variance-authority@^0.7.1, cn@^0.5.2, firecrawl@^4.58.0, next@16.5.1, @octokit/rest@^22.0.1 (+15 more)

### Community 6 - "shadcn component config"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 7 - "TypeScript config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 8 - "schemas.ts"
Cohesion: 0.12
Nodes (15): ChannelItemSchema, CopyAudit, DeadZoneChannelSchema, FeatureInventory, IntentScore, IntentScoresSchema, MicroICPSchema, MoneyTrapSchema (+7 more)

### Community 9 - "Dev dependencies"
Cohesion: 0.15
Nodes (17): devDependencies, tailwindcss@4.3.3, @tailwindcss/turbopack@4.3.3, @types/node@^22.20.7, @types/react@^19, @types/react-dom@^19, typescript@^5, vitest@^5.1.2 (+9 more)

### Community 10 - "Product documentation set"
Cohesion: 0.22
Nodes (9): Docs 00 Prd, Docs 01 Architecture, Docs 02 Repo Structure, Docs 03 Data Model, Docs 04 Api Contracts, Docs 05 Ai Prompt Spec, Docs 07 Phases 2Day, Docs 15 Cost Model (+1 more)

### Community 11 - "Package scripts"
Cohesion: 0.22
Nodes (9): scripts, build, check:env, dev, lint, start, test, typecheck (+1 more)

### Community 12 - "RLS verification script"
Cohesion: 0.28
Nodes (7): admin, check(), passwordA, passwordB, readDenied(), stamp, writeDenied()

### Community 13 - "Env checker script"
Cohesion: 0.33
Nodes (6): buildTime, has(), optional, runtime, runtimeRequired, show()

### Community 14 - "eslint.config.mjs"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^10, eslint-config-next@16.5.1, eslint, eslint-config-next

### Community 16 - "payments.ts"
Cohesion: 0.19
Nodes (15): buildCheckoutUrl(), hmac(), IdSchema, LemonSchema, parseLemon(), parseStripe(), PaymentEvent, PaymentProvider (+7 more)

### Community 34 - "sonner.tsx"
Cohesion: 0.25
Nodes (6): lucide-react@^1.89.0, next-themes@^0.4.6, sonner@^2.0.8, lucide-react, next-themes, sonner

### Community 36 - "redact.ts"
Cohesion: 0.12
Nodes (15): JargonFlagSchema, ChannelItem, CopyRow, CopyView, DeadZoneChannel, GuardrailRow, GuardrailsData, GuardrailsView (+7 more)

### Community 37 - "redact.test.ts"
Cohesion: 0.20
Nodes (8): redactCopy(), redactGuardrails(), redactRadar(), audit, CopyRow, GuardrailRow, guardrails, SignalRow

### Community 38 - "scrub.ts"
Cohesion: 0.17
Nodes (11): onRouterTransitionStart, onRequestError, register(), ALLOWED_CONTEXTS, ScrubbableEvent, scrubSentryEvent(), ScrubUser, sentryOptions() (+3 more)

### Community 39 - "ai/guardrails.ts"
Cohesion: 0.31
Nodes (7): GENERIC_CHANNELS, GuardrailValidation, isGenericChannel(), base, validateGuardrails(), Guardrails, GuardrailSchema

### Community 41 - "schemas.test.ts"
Cohesion: 0.33
Nodes (4): CopyAuditSchema, FeatureInventorySchema, copyAudit, valid

### Community 43 - "supabase/types.ts"
Cohesion: 0.16
Nodes (10): Database, Json, TableDef, server-only@^0.0.1, @supabase/ssr@^0.12.7, @supabase/supabase-js@^2.120.0, config, server-only (+2 more)

## Knowledge Gaps
- **20 isolated node(s):** `Docs 02 Repo Structure`, `Docs 03 Data Model`, `Docs 04 Api Contracts`, `Docs 05 Ai Prompt Spec`, `Docs 15 Cost Model` (+15 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 192 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **21 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `zod` connect `createClient` to `[projectId]/page.tsx`, `new/actions.ts`, `refresh-radar.ts`, `redact.ts`, `dependencies`, `schemas.ts`, `Dev dependencies`, `payments.ts`?**
  _High betweenness centrality (0.113) - this node is a cross-community bridge._
- **What connects `Docs 02 Repo Structure`, `Docs 03 Data Model`, `Docs 04 Api Contracts` to the rest of the system?**
  _20 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `[projectId]/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09454983438723276 - nodes in this community are weakly interconnected._
- **Why does `next` connect `createClient` to `[projectId]/page.tsx`, `new/actions.ts`, `dependencies`, `Dev dependencies`, `supabase/types.ts`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **Should `new/actions.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14022988505747128 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `refresh-radar.ts` to `new/actions.ts`, `createClient`, `redact.test.ts`, `scrub.ts`, `ai/guardrails.ts`, `isWithinDays`, `schemas.test.ts`, `Dev dependencies`, `payments.ts`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Should `createClient` be split into smaller, more focused modules?**
  _Cohesion score 0.09024390243902439 - nodes in this community are weakly interconnected._