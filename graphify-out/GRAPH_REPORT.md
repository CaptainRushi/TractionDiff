# Graph Report - TractionDiff  (2026-12-09)

## Corpus Check
- 93 files · ~80,276 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: (none) 12, .ico 1, .css 1)

## Summary
- 338 nodes · 545 edges · 34 communities (14 shown, 20 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.9)
- Token cost: 72,033 input · 2,437 output

## Community Hubs (Navigation)
- Next.js app shell
- AI extraction prompt
- Supabase clients & types
- shadcn UI primitives
- Inngest scan pipeline
- Runtime dependencies
- shadcn component config
- TypeScript config
- App layout & fonts
- Dev dependencies
- Product documentation set
- Package scripts
- RLS verification script
- Env checker script
- ESLint configuration
- Domain types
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

## God Nodes (most connected - your core abstractions)
1. `createClient()` - 19 edges
2. `scanProject` - 17 edges
3. `compilerOptions` - 16 edges
4. `cn` - 11 edges
5. `Button()` - 10 edges
6. `truncate()` - 10 edges
7. `react` - 10 edges
8. `scripts` - 9 edges
9. `LIMITS` - 8 edges
10. `Card()` - 7 edges

## Surprising Connections (you probably didn't know these)
- `GET()` --calls--> `createClient()`  [EXTRACTED]
  app/api/scan/status/route.ts → lib/supabase/server.ts
- `AppLayout()` --calls--> `createClient()`  [EXTRACTED]
  app/app/layout.tsx → lib/supabase/server.ts
- `createProject()` --calls--> `createClient()`  [EXTRACTED]
  app/app/new/actions.ts → lib/supabase/server.ts
- `ProjectPage()` --calls--> `createClient()`  [EXTRACTED]
  app/app/p/[projectId]/page.tsx → lib/supabase/server.ts
- `AppPage()` --calls--> `createClient()`  [EXTRACTED]
  app/app/page.tsx → lib/supabase/server.ts

## Import Cycles
- None detected.

## Communities (34 total, 20 thin omitted)

### Community 0 - "Next.js app shell"
Cohesion: 0.10
Nodes (27): GET(), AppLayout(), instant, errors, pricePoints, ProjectProgress, ScanProgress(), STAGES (+19 more)

### Community 1 - "AI extraction prompt"
Cohesion: 0.11
Nodes (34): languageModel(), MODELS, requireEnv(), buildExtractPrompt(), EXTRACT_SYSTEM, wrapUntrusted(), runStructured(), client() (+26 more)

### Community 2 - "Supabase clients & types"
Cohesion: 0.06
Nodes (29): Database, Json, TableDef, name, private, version, config, ai (+21 more)

### Community 3 - "shadcn UI primitives"
Cohesion: 0.08
Nodes (10): Badge(), badgeVariants, Input(), Skeleton(), TabsList(), tabsListVariants, class-variance-authority, cn (+2 more)

### Community 4 - "Inngest scan pipeline"
Cohesion: 0.11
Nodes (15): { GET, POST, PUT }, maxDuration, createProject(), CreateProjectSchema, field(), FeatureInventory, FeatureInventorySchema, valid (+7 more)

### Community 5 - "Runtime dependencies"
Cohesion: 0.08
Nodes (24): dependencies, ai, @ai-sdk/anthropic, class-variance-authority, cn, firecrawl, inngest, lucide-react (+16 more)

### Community 6 - "shadcn component config"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 7 - "TypeScript config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 8 - "App layout & fonts"
Cohesion: 0.20
Nodes (5): geistMono, geistSans, metadata, nextConfig, next

### Community 9 - "Dev dependencies"
Cohesion: 0.20
Nodes (10): devDependencies, eslint, eslint-config-next, tailwindcss, @tailwindcss/turbopack, @types/node, @types/react, @types/react-dom (+2 more)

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

## Knowledge Gaps
- **34 isolated node(s):** `@sentry/nextjs`, `posthog-js`, `react-dom`, `resend`, `shadcn` (+29 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 190 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **20 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `Runtime dependencies` to `Supabase clients & types`?**
  _High betweenness centrality (0.098) - this node is a cross-community bridge._
- **What connects `@sentry/nextjs`, `posthog-js`, `react-dom` to the rest of the system?**
  _34 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Next.js app shell` be split into smaller, more focused modules?**
  _Cohesion score 0.10289115646258504 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `AI extraction prompt` to `Next.js app shell`, `Supabase clients & types`, `Inngest scan pipeline`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Should `AI extraction prompt` be split into smaller, more focused modules?**
  _Cohesion score 0.11406423034330011 - nodes in this community are weakly interconnected._
- **Why does `cn` connect `shadcn UI primitives` to `Next.js app shell`, `Supabase clients & types`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Should `Supabase clients & types` be split into smaller, more focused modules?**
  _Cohesion score 0.06401137980085349 - nodes in this community are weakly interconnected._