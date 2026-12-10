## 1. System shape

One Next.js app on Vercel. Supabase holds auth and data. Inngest runs everything slow. Four external data sources feed one LLM pipeline that writes typed JSON into six tables. There is no separate backend service and no queue to operate.

```text
Browser (React Server Components + a few client islands)
   │  server actions / route handlers
   ▼
Next.js App Router  ──────────────┐
   │  supabase-js (user-scoped, RLS)
   ▼                               │ inngest.send()
Supabase Postgres  ◄───────────────┤
   ▲ service role                  ▼
   │                        Inngest v4 functions
   │                               │
   │        ┌──────────────┬───────┼─────────────┬──────────────┐
   │        ▼              ▼       ▼             ▼              ▼
   │    Octokit        Firecrawl  Serper     HN Algolia      AI SDK
   │   (repo files)   (map+scrape) (qdr:w)    (free)      (Output.object)
   │
   └── Resend (audit ready email) · Payment provider webhook → entitlements
```

## 2. Request flows

**Flow A — Sign in.** `/login` → `signInWithOAuth({ provider: 'github', options: { redirectTo: '/auth/callback', scopes: 'read:user public_repo' } })` → GitHub → `app/auth/callback/route.ts` runs `exchangeCodeForSession`, reads `session.provider_token`, upserts it into `user_integrations`, redirects to `/app` [18].

**Flow B — Start scan.** `/app/new` server action: auth check → Zod parse → insert `projects` row with `scan_status='pending'` → `inngest.send('tractiondiff/scan.requested', { data: { projectId, userId } })` → redirect to `/app/p/[id]` which polls `scan_status` and `scan_steps` every 2s.

**Flow C — Scan execution.** One Inngest function, nine `step.run` calls. Each step is independently retried by Inngest and its result is checkpointed, so a model timeout at step 7 does not re-pay for steps 1–6. Set `maxRuntime` on the client and `export const maxDuration = 300` on the serve route, as Inngest v4 requires on serverless [15].

**Flow D — Read report.** `/app/p/[id]` is a Server Component. It loads the project with the user-scoped client (RLS does the authorisation), checks `entitlements` for a paid pass, and passes a **redacted** object to the view when unpaid. Redaction happens in `lib/entitlements/redact.ts` on the server; the client never receives hidden strings.

**Flow E — Payment.** Checkout link with `custom_data: { user_id, project_id }` → provider webhook → `app/api/webhooks/payments/route.ts` verifies the signature, inserts `payments`, upserts `entitlements`, revalidates the project path.

## 3. The scan pipeline in detail

| # | Step id | Input | Work | Output written |
| --- | --- | --- | --- | --- |
| 1 | `repo.tree` | repo full name, provider token | `GET /repos/{o}/{r}/git/trees/{sha}?recursive=1` | file list in step memory |
| 2 | `repo.select` | file list | score paths against the high-signal list, take top 15 | selected paths |
| 3 | `repo.fetch` | paths | parallel content fetch, truncate each to 40KB, strip lockfiles | `repo_context` string |
| 4 | `web.map` | live URL | Firecrawl `/map` (1 credit) | candidate URLs |
| 5 | `web.scrape` | ≤5 URLs ranked home > pricing > features > docs > about | Firecrawl `/scrape` markdown (1 credit each) | `web_context` string |
| 6 | `ai.extract` | repo+web context | `Output.object(FeatureInventorySchema)` | `project_features`, `projects.micro_icps`, `product_summary`, `radar_keywords` |
| 7 | `ai.copy` | hero text + features | `Output.object(CopyAuditSchema)` | `copy_audits` (landing_page, and readme if repo present) |
| 8 | `ai.guardrails` | ICPs + price point | `Output.object(GuardrailSchema)` | `channel_guardrails` |
| 9 | `radar.ingest` | radar_keywords | Serper ×6 queries + HN Algolia, dedupe, score in one batched LLM call, draft replies for ≥60 | `radar_signals` |

After step 9: `scan_status='ready'`, `scan_completed_at=now()`, Resend email.

**Why batched scoring:** scoring 40 candidate threads one call each costs 40 model round-trips and ~60s. One call with all 40 snippets and `Output.array` returns in ~8s and costs a fraction. Reply drafting is a second call over the top 15 only.

## 4. Model routing

| Job | Model class | Why |
| --- | --- | --- |
| Feature + ICP extraction | Frontier (Claude Sonnet class) | Long context, must not hallucinate features |
| Copy rewrite | Frontier | Quality is the product here |
| Guardrails | Mid-tier | Mostly templated reasoning |
| Intent scoring (batch) | Fast/cheap | Classification at volume |
| Reply drafting | Frontier | Tone is the whole value |

Set these in `lib/ai/models.ts` as named exports (`EXTRACT_MODEL`, `COPY_MODEL`, `CHEAP_MODEL`) so swapping a provider is a one-file change.

## 5. State and caching

- No Redis. Inngest step memoisation covers retries; Postgres is the only store.
- `revalidatePath('/app/p/[id]')` after webhook and after each scan status change.
- Report pages are dynamic (user-specific); marketing pages are static.
- Idempotency: `radar_signals` has `unique (project_id, external_url)`; all inserts use `upsert ... on conflict do nothing`.

## 6. Failure handling

| Failure | Behaviour |
| --- | --- |
| GitHub 401 (token expired) | Mark `user_integrations.needs_reauth`, continue URL-only, banner prompting re-link |
| Firecrawl 429 / out of credits | Skip steps 4–5, append warning "scanned from repo only" |
| Model schema validation fails | Inngest retries twice with a repair instruction appended, then step fails soft |
| Serper down | Report ships, radar tab shows a retry button that re-enqueues step 9 only |
| Both repo and URL unusable | `scan_status='failed'`, `scan_error` set, user shown a human message and not charged |

## 7. Observability

- Inngest dashboard is the primary runtime view: per-step timing and failures.
- Sentry for app exceptions, with the project id as a tag.
- A `scan_events` append-only log table for step timings, so you can answer "why was this scan 200 seconds" without the Inngest UI.
- PostHog on the marketing page and the paywall only, events: `scan_started`, `scan_ready`, `paywall_viewed`, `checkout_started`, `paid`, `reply_copied`.
