Create this tree in Phase 0 and do not improvise new top-level folders later.

```text
tractiondiff/
├─ AGENTS.md
├─ README.md
├─ .env.example
├─ next.config.ts
├─ tailwind.config.ts
├─ components.json
├─ docs/
│  ├─ 00-PRD.md ... 15-COST-MODEL.md
├─ supabase/
│  ├─ migrations/
│  │  ├─ 0001_init.sql
│  │  ├─ 0002_rls.sql
│  │  └─ 0003_billing.sql
│  └─ seed.sql
├─ app/
│  ├─ layout.tsx
│  ├─ page.tsx                      # marketing landing
│  ├─ pricing/page.tsx
│  ├─ login/page.tsx
│  ├─ auth/
│  │  ├─ callback/route.ts          # PKCE exchange + provider_token capture
│  │  └─ signout/route.ts
│  ├─ app/                          # authed area
│  │  ├─ layout.tsx                 # auth guard + shell
│  │  ├─ page.tsx                   # project list / redirect to scan
│  │  ├─ new/
│  │  │  ├─ page.tsx
│  │  │  └─ actions.ts              # createProject + enqueue
│  │  └─ p/[projectId]/
│  │     ├─ page.tsx                # report shell, tabs
│  │     ├─ loading.tsx
│  │     ├─ actions.ts              # signal status, retry radar, regenerate reply
│  │     └─ _components/
│  │        ├─ scan-progress.tsx    # "use client", polls
│  │        ├─ feature-inventory.tsx
│  │        ├─ copy-diff.tsx
│  │        ├─ guardrail-matrix.tsx
│  │        ├─ radar-list.tsx       # "use client"
│  │        ├─ reply-card.tsx       # "use client", copy buttons
│  │        └─ paywall-gate.tsx
│  └─ api/
│     ├─ inngest/route.ts           # serve handler, maxDuration = 300
│     ├─ scan/status/route.ts       # lightweight poll endpoint
│     └─ webhooks/payments/route.ts # signature verify → entitlement
├─ components/
│  ├─ ui/                           # shadcn primitives only
│  └─ shared/                       # logo, empty-state, score-ring, blur-overlay
├─ lib/
│  ├─ supabase/
│  │  ├─ client.ts                  # browser
│  │  ├─ server.ts                  # RSC/action, cookie-based
│  │  ├─ admin.ts                   # service role — Inngest + webhooks ONLY
│  │  └─ types.ts                   # generated DB types
│  ├─ clients/
│  │  ├─ github.ts                  # Octokit wrapper + file selector
│  │  ├─ firecrawl.ts               # map + scrape, credit-aware
│  │  ├─ serper.ts                  # qdr:w site-restricted search
│  │  ├─ hn.ts                      # Algolia search
│  │  ├─ resend.ts
│  │  └─ payments.ts                # provider-agnostic interface
│  ├─ ai/
│  │  ├─ models.ts
│  │  ├─ schemas.ts                 # ALL Zod schemas
│  │  ├─ prompts/
│  │  │  ├─ extract-features.ts
│  │  │  ├─ rewrite-copy.ts
│  │  │  ├─ guardrails.ts
│  │  │  ├─ score-intent.ts
│  │  │  └─ draft-reply.ts
│  │  └─ run.ts                     # thin wrapper: model + schema + retry
│  ├─ inngest/
│  │  ├─ client.ts
│  │  └─ functions/
│  │     ├─ scan-project.ts
│  │     └─ refresh-radar.ts
│  ├─ entitlements/
│  │  ├─ check.ts
│  │  └─ redact.ts
│  ├─ config/
│  │  ├─ limits.ts                  # every cap lives here
│  │  └─ jargon.ts                  # ban list
│  └─ utils/
│     ├─ url.ts                     # validate, normalise, rank pages
│     └─ text.ts                    # truncate, strip, token estimate
└─ types/
   └─ domain.ts                     # shared app types derived from Zod
```

## Rules about this tree

- `lib/supabase/admin.ts` must start with `import 'server-only'`.
- Nothing in `components/` imports from `lib/clients/`.
- `lib/config/limits.ts` is the only place numbers like 15, 5, 20 and 60 appear.
- Each Inngest function file exports exactly one function and is registered in `app/api/inngest/route.ts`.
