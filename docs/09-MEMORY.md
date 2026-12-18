> Kit build log only. Durable session memory lives in the DevMemory vault: `C:\Users\rushi\OneDrive\Documents\DevMemory\Memory\projects\TractionDiff-TractionDiff.md` (read the vault's `AGENTS.md` first). Keep facts, not transcripts.

## Product identity

- Name: TractionDiff.
- User: technical SaaS founders with a shipped product and little traction.
- Promise: understand the product, fix its message, identify channels to ignore, and surface current buyer complaints.
- Business model: free teaser → $29 one-time Validation Pass. $59/month is waitlist-only in v0.1.
- Human-in-the-loop: TractionDiff never posts a reply.

## v0.1 scope

- Deep repo/URL scan.
- Feature Inventory + three Micro-ICPs.
- Zero-Buzzword copy audit.
- Channel and Money Guardrails.
- Live Buyer Radar + reply drafts.
- GitHub login.
- $29 one-time checkout.
- Audit-ready and receipt emails.

## Not in v0.1

- G2/Capterra review scraping.
- Automated daily digest.
- Multi-project.
- Subscription billing.
- Social posting.
- PDF export unless all gates finish early.
- Stripe attribution, MCP server, side-car generator.

## Architectural decisions

- Next.js App Router, one application.
- Supabase Auth/Postgres/RLS.
- Inngest for all work over eight seconds.
- AI SDK structured output through `generateText` + `Output.object`.
- Zod at all boundaries.
- Service role only in Inngest and verified webhooks.
- Server-side paywall redaction.
- Fixed scan caps from `lib/config/limits.ts`.
- GitHub token is server-only: the callback writes it via the `store_github_token` definer function; `anon`/`authenticated` cannot select or update `provider_token` (ADR-012).
- `waitlist` has RLS with insert-only access; `proxy.ts` refreshes the session cookie.

## Current status

| Area | Status | Last verified | Notes |
| --- | --- | --- | --- |
| App bootstrap | Done (Phase 0) | 2026-12-09 | Next.js 16.5.1, shadcn, Supabase clients, `limits.ts`, `scripts/check-env.ts`, docs tree; typecheck/lint/build/test pass |
| Database/RLS | Applied; role-based checks pass | 2026-12-11 | Migrations 0001–0006 applied atomically to the user-selected shared Supabase project. Free/paid/expired, cross-user and anonymous policies tested live with rolled-back fixtures; browser sign-in still pending. |
| Modular reports | Implemented; full scan pending | 2026-12-11 | Eleven typed sections, durable generation, progressive SSE UI, catalog search and regeneration. Sixteen reference tools seeded. AI/worker credentials are being configured by the user. |
| GitHub auth | Implemented | 2026-12-09 | OAuth start, PKCE callback, server-side token capture, signout, protected `/app`; live sign-in not tested |
| Scanner | Built, not run end-to-end | 2026-12-09 | Octokit tree/select/fetch, Firecrawl map/scrape with degradation, Inngest steps, `ai.extract`; real repo smoke passed (10 files fetched); needs AI + Firecrawl keys for a full scan |
| Copy audit | Built, not run end-to-end | 2026-12-09 | `ai.copy` step, `CopyAuditSchema`, jargon flags, report shell with Product/Copy tabs; needs AI keys for a real run |
| Guardrails | Built, not run end-to-end | 2026-12-09 | `ai.guardrails` step, business-rule validation + one repair, Channels tab; needs AI keys for a real run |
| Radar | Built, not run end-to-end | 2026-12-09 | Serper + HN clients, query builder, dedupe, batched scoring/drafting, `refresh-radar`, Radar tab; needs keys for a real run |
| Payment | Built, not run end-to-end | 2026-12-10 | Adapter + verified webhook + entitlement + server-side redaction + paywall + `/pricing` waitlist; no live checkout yet |
| Email | Built, not run end-to-end | 2026-12-10 | Resend audit-ready + receipt emails, Sentry scrub config, PostHog events, structured logs, project deletion; no keys to run |
| Production | CI added; deploy blocked | 2026-12-10 | GitHub Actions checks; Vercel project, domain and production keys still missing |

## Environment facts

- Local app: `http://localhost:3000`.
- Local Inngest UI: `http://localhost:8288`.
- Supabase local callback, if using CLI: `http://localhost:54321/auth/v1/callback`.
- Production domain: not assigned yet.
- Payment provider selected: not assigned yet.
- AI provider selected: not assigned yet.

## Last successful happy path

None yet.

When one succeeds, replace with:

```text
Date/time:
Commit:
Input:
Sources read:
Duration:
Rows created:
Warnings:
Paid unlock tested:
```

## Known blockers

### B-001 — Live Supabase verification blocked
Error: no Supabase project credentials and no local Docker in this environment.
File: `supabase/migrations/*.sql`, `scripts/verify-rls.ts`, `app/auth/callback/route.ts`
Attempt 1: `npx supabase --version` works (3.5.0), but `docker` is not installed, so the local stack cannot start.
Attempt 2: `npm run verify:rls` executes but exits 1 on missing env (expected behaviour).
Decision: run against the hosted project once keys exist: apply the three migrations, run `npm run verify:rls`, then sign in on localhost.
Owner: human (Supabase project + `.env.local`).

### B-002 — Full scan not runnable without AI and Firecrawl keys
Error: `AI_PROVIDER_API_KEY`, `AI_EXTRACT_MODEL` and `FIRECRAWL_API_KEY` are absent in this environment.
File: `lib/inngest/functions/scan-project.ts`
Attempt 1: repo half run against real public repo `sindresorhus/is` — 18 tree files, 11 selected, 10 fetched, README 23,574 chars, truncated true.
Attempt 2: full Inngest pipeline cannot be started (no keys, no Inngest dev server).
Decision: run a full scan once keys exist; fixture tests cover selection, ranking, truncation and schema parsing.
Owner: human (AI provider + Firecrawl + Inngest dev).

Format each blocker:

```text
### B-001 — Short title
Error:
File:
Attempt 1:
Attempt 2:
Decision:
Owner:
```

## Next exact action

Set `.env.local`, apply migrations (`0001`–`0004`), `npm run verify:rls`, then run one full scan with AI + Firecrawl + Serper keys (`npm run dev` + `npx inngest-cli dev`). After that, run the two Phase 5 happy paths (URL-only, repo-only), record p50, tag `day-1-core`, verify three radar links and record candidate→qualified, then test one checkout + webhook replay and inspect the unpaid page source (Phase 7), then confirm both emails, one Sentry error, the six PostHog events and project deletion (Phase 8).

## Session handoff template

Every agent appends or replaces this section before stopping:

```text
### Session YYYY-MM-DD HH:MM
Completed:
Files changed:
Commands run:
Real integrations tested:
Known failures:
Next command:
```

### Session 2026-12-09
Completed: Phase 0 close-out (`check-env`), Phase 1 implementation (migrations + RLS + GitHub OAuth + protected shell + `/app/new` skeleton + RLS verification script).
Files changed: `supabase/migrations/000{1,2,3}_*.sql`, `lib/supabase/{types,client,server,admin}.ts`, `app/login/*`, `app/auth/{callback,signout}/*`, `app/app/{layout,page,new/page}.tsx`, `scripts/verify-rls.ts`, `package.json`, `.gitignore`.
Commands run: `npm run typecheck`, `npm run lint`, `npm run build`, `npm test`, `npm run verify:rls` (no env: exit 1 as expected).
Real integrations tested: none live (no Supabase credentials, no Docker).
Known failures: B-001 live DB/auth verification pending.
Next command: `npm run verify:rls` with real env, then `npm run dev` and sign in.

### Session 2026-12-09 (security review)
Completed: independent security review of Phase 1; fixed the real findings.
Fixed: `user_integrations.provider_token` no longer selectable/updatable by browser roles (column grants + definer RPC); `waitlist` RLS + insert-only policy; OAuth callback no longer clears `needs_reauth` without a new token; session refresh after token capture; `secure` auth cookies in production; root `proxy.ts` refreshes sessions; signout handles failure; redirects use `NEXT_PUBLIC_APP_URL`; login copy no longer implies GitHub granted read-only scope.
Accepted / not changed: GitHub OAuth still requests `repo` (private repo scans need it; GitHub App migration is post-v0.1); broad child-table UPDATE policies stay per docs/03 (kit design); `github_login` still comes from user metadata (display only, never for URLs or authorization); layout-level auth guard kept, pages use the user-scoped client.
Not verified: cookie contents after callback and all RLS behaviour need a live Supabase project.
Next command: `npm run verify:rls` with real env.

### Session 2026-12-09 (Phase 2)
Completed: scanner pipeline through `ai.extract`, create-project flow, progress UI and polling endpoint.
Files changed: `lib/clients/{github,firecrawl}.ts`, `lib/ai/{schemas,models,run}.ts`, `lib/ai/prompts/extract-features.ts`, `lib/inngest/{client.ts,functions/scan-project.ts}`, `app/api/inngest/route.ts`, `app/api/scan/status/route.ts`, `app/app/new/{actions.ts,page.tsx}`, `app/app/p/[projectId]/{page,loading}.tsx`, `.../_components/scan-progress.tsx`, `lib/utils/{url,text}.ts`, `types/domain.ts`, `vitest.config.ts`, 4 test files.
Commands run: typecheck, lint, build, `npm test` (24 tests), real-repo smoke via vitest against `sindresorhus/is`.
Real integrations tested: GitHub public repo only. AI, Firecrawl and Inngest not run (B-002).
Known failures: none in code; full pipeline unverified.
Next command: full scan once keys exist.

### Session 2026-12-09 (Phase 2 review)
Completed: independent agent review of Phase 2; fixed the real findings.
Fixed: re-validate URL before Firecrawl map/scrape and reject credential URLs (H1); redact secret patterns and skip credentials/secrets dirs before model submission (H2); escape `</untrusted_source>` in wrapped sources (M1); repair retry only on schema errors and include the previous answer (M2); cap repo tree payload and surface GitHub truncation (M3); `onFailure` marks the project failed even after a hard kill (M4); user price point no longer overwritten (M6); per-page truncation, `MAX_RADAR_KEYWORDS` and blob-size cap from limits (M7); status-write errors throw, failed UI stops pulsing/timer, polling stops on 401/404, real `scan_error` and warnings surfaced, `truncate` never exceeds budget, reserved/multicast address coverage, rate-limit copy from limits, no false email promise, `scan_error` cleared on success (L2–L9, L12–L13).
Accepted: L1 (Inngest v4 idempotency has no period option), L10 (`source_ref` is display-only; Phase 3 must never fetch it automatically), L11 (rate-limit race; abuse control only).
Commands run: typecheck, lint, build, `npm test` (34 tests).
Known failures: still B-002 (no full scan without keys).

### Session 2026-12-09 (Phase 3)
Completed: `ai.copy` step, copy prompt and schema, jargon config, report shell with Product/Copy tabs.
Files changed: `lib/ai/{schemas.ts,run.ts}` plus `prompts/{preamble,rewrite-copy}.ts`, `lib/config/jargon.ts`, `lib/utils/text.ts`, `lib/inngest/functions/scan-project.ts`, `supabase/migrations/0004_copy_score_breakdown.sql`, `lib/supabase/types.ts`, `app/app/p/[projectId]/page.tsx`, `_components/{copy-diff,feature-inventory,copy-button}.tsx`, tests.
Commands run: typecheck, lint, build, `npm test` (42 tests).
Real integrations tested: none (B-002 still blocks a full scan).
Known failures: `0004` migration must be applied with the other three; report not viewed in a browser.
Next command: full scan once keys exist, then Phase 4.

### Session 2026-12-09 (Phase 4)
Completed: `GuardrailSchema` and item schemas, P3 prompt + repair prompt, `ai.guardrails` + `persist.guardrails` steps, post-model business-rule validation with one repair and valid-subset save, Channels tab.
Files changed: `lib/ai/{schemas.ts,guardrails.ts,guardrails.test.ts}`, `lib/ai/prompts/guardrails.ts`, `lib/inngest/functions/scan-project.ts`, `app/app/p/[projectId]/{page.tsx,_components/guardrails.tsx}`.
Commands run: `npm run typecheck`, `npm test` (49 tests), `npm run lint`, `npm run build` — all pass.
Real integrations tested: none (B-002 still blocks a full scan).
Known failures: guardrails use `AI_COPY_MODEL` because no mid-tier model alias is configured; Channels tab not viewed in a browser.
Next command: full scan once keys exist; then Phase 5 stabilisation.

### Session 2026-12-09 (Phase 5)
Completed: Day 1 stabilisation audit. Fixed silent fail-soft paths (repo fetch and web scrape warnings now reach `scan_warnings`), `source_ref` now rejects empty strings, malformed `rewritten_bullets` no longer crashes the Copy tab, and `verify-rls` now covers `copy_audits`, `channel_guardrails` and `scan_events` for cross-user and anonymous reads.
Files changed: `lib/inngest/functions/scan-project.ts`, `lib/ai/schemas.ts`, `lib/ai/schemas.test.ts`, `app/app/p/[projectId]/_components/copy-diff.tsx`, `scripts/verify-rls.ts`.
Commands run: `npm run typecheck`, `npm test` (50 tests), `npm run lint`, `npm run build` — all pass.
Real integrations tested: none.
Known failures: the two-run happy path (URL-only and repo-only), p50 timing and external-call counts cannot be measured here (no `.env.local`, no Docker, no Inngest dev server: B-001/B-002). `day-1-core` is therefore NOT tagged. Migrations were not edited, so git history is the backup.
Next command: with keys and a Supabase project, apply migrations, `npm run verify:rls`, run the two happy paths, record p50, then tag `day-1-core`.

### Session 2026-12-09 (Phase 6)
Completed: Buyer Radar. Serper (`qdr:w`, `site:`, 10 results) and free HN Algolia clients with normalised `SearchHit`; fixed-template query builder capped at `MAX_SEARCH_QUERIES`; canonical URL normalisation + dedupe; batched intent scoring (`IntentScoresSchema`) filtered at `MIN_INTENT_SCORE`; batched reply/DM drafting for the top `MAX_REPLY_DRAFTS`; idempotent `radar_signals` upsert; `refresh-radar` Inngest function; auto-enqueue after a scan; retry action with the 6-hour gate; Radar tab with filters, copy buttons, external links, status actions and collapsed drafts.
Files changed: `lib/clients/{serper,hackernews}.ts` + tests, `lib/radar/{types,search,score,status,recency}.ts` + tests, `lib/ai/{schemas.ts,prompts/score-intent.ts,prompts/draft-replies.ts}`, `lib/inngest/functions/{refresh-radar.ts,scan-project.ts}`, `app/api/inngest/route.ts`, `app/app/p/[projectId]/{page.tsx,actions.ts,_components/radar-list.tsx}`, `lib/config/limits.ts` (`MAX_SNIPPET_CHARS` from docs/15), `docs/09-MEMORY.md`.
Commands run: `npm run typecheck`, `npm test` (72 tests), `npm run lint`, `npm run build` — all pass.
Real integrations tested: none. Serper, HN and the AI calls need keys.
Known failures: no live search run, candidate→qualified ratio unknown, three result links not opened, Radar tab not viewed in a browser; free-user redaction still belongs to Phase 7. Entitlement check on retry deferred to Phase 7.
Next command: with keys, run one scan, let radar refresh, verify links and record the ratio.

### Session 2026-12-10 (Phase 7)
Completed: provider adapter without a new SDK (`node:crypto` HMAC: LemonSqueezy hex signature; Stripe `t=/v1=` with a five-minute tolerance), hosted checkout URL carrying `user_id`/`project_id`/email, webhook route (raw body first, verify, project-ownership check, idempotent payment insert, entitlement upsert, revalidate), server-side entitlement check, server-side redaction for copy/guardrails/radar, $29 paywall card, and `/pricing` with the $59 Copilot waitlist form.
Files changed: `lib/clients/{payments.ts,payments.test.ts}`, `lib/entitlements/{check.ts,redact.ts,redact.test.ts}`, `app/api/webhooks/payments/route.ts`, `app/app/p/[projectId]/{page.tsx,_components/paywall.tsx}`, `_components/{copy-diff.tsx,guardrails.tsx,radar-list.tsx}`, `app/pricing/{page.tsx,actions.ts}`, `docs/09-MEMORY.md`.
Commands run: `npm run typecheck`, `npm test` (89 tests), `npm run lint`, `npm run build` — all pass.
Real integrations tested: none. No payment provider, no keys, no Supabase.
Known failures: checkout→entitlement flow not run; duplicate webhook delivery not proven against a real DB; unpaid HTML/Next data payload not inspected in a running app (unit test proves the redacted DTOs carry no paid strings); receipt email deferred to Phase 8; Stripe checkout URL not implemented (no API key/SDK), LemonSqueezy hosted URL is wired; `buildCheckoutUrl` returns null when unconfigured instead of a URL string.
Next command: with Supabase + provider test keys, run a test checkout, replay the webhook, and inspect unpaid page source.

### Session 2026-12-10 (Phase 8)
Completed: launch operations. Resend audit-ready email (from the scan) and receipt email (from the webhook) with idempotency keys; Sentry server/edge/client instrumentation with a scrubbing `beforeSend` that drops request data, source text (`extra`), unknown contexts, PII and redacts secret patterns; PostHog events `scan_started`, `scan_ready`, `paywall_viewed`, `checkout_started`, `paid` (server HTTP capture) and `reply_copied`; privacy-safe JSON logs; project deletion action with cascades and an Account section on `/app`.
Files changed: `lib/clients/{resend.ts,resend.test.ts,posthog.ts}`, `lib/analytics/client.ts`, `lib/observability/{scrub.ts,scrub.test.ts,log.ts,log.test.ts,sentry-options.ts}`, `instrumentation.ts`, `instrumentation-client.ts`, `sentry.{server,edge}.config.ts`, `app/global-error.tsx`, `app/api/webhooks/payments/route.ts`, `lib/inngest/functions/scan-project.ts`, `app/app/{page.tsx,actions.ts,_components/delete-project-button.tsx}`, `app/app/new/actions.ts`, `app/app/p/[projectId]/_components/{paywall,copy-button,radar-list,scan-progress}.tsx`, `docs/09-MEMORY.md`.
Commands run: `npm run typecheck`, `npm test` (97 tests), `npm run lint`, `npm run build` — all pass.
Real integrations tested: none. No Resend, Sentry or PostHog keys.
Known failures: no email actually sent; no Sentry event sent; no PostHog event sent; deletion not exercised against a live DB. `next.config.ts` is not wrapped with `withSentryConfig` (runtime instrumentation only, no source-map upload). Rate limit was already in Phase 2/7 code.
Next command: with keys, run one scan and one checkout, confirm both emails, one Sentry test error, the six PostHog events, and delete a project.

### Session 2026-12-10 (Phase 9, CI only)
Completed: `.github/workflows/ci.yml` with lockfile install, typecheck, lint, tests, build, pattern secret scan, forbidden-pattern scan (`@ts-ignore`, `: any`) and a non-blocking dependency audit.
Files changed: `.github/workflows/ci.yml`, `docs/09-MEMORY.md`.
Commands run: local secret scan (clean after excluding test fixtures), forbidden-pattern scan (no matches), YAML parse check. Full gates were already green on `9097fe5`.
Real integrations tested: none. The workflow has not run on GitHub yet.
Known failures: deployment, production smoke test and `v0.1.0` tag are blocked on a Vercel project, domain, Supabase/Inngest/payment/Resend/Sentry/PostHog keys. Branch protection is a repository setting for the human.
Next command: push, then watch the first GitHub Actions run.

### Session 2026-12-10 (CI typecheck fix)
Completed: replaced the root layout's unavailable generated `LayoutProps` type with an explicit `React.ReactNode` children type; standalone typechecking now passes.
Files changed: `app/layout.tsx`, `docs/09-MEMORY.md`.
Commands run: `npm run typecheck`, `npm run lint`, `npm test` (97 tests) — all pass. `npm run build` was attempted but could not fetch Google Fonts in this network-restricted environment.
Known failures: production build remains unverified here because Google Fonts could not be reached.
Next command: rerun CI after pushing.

### Session 2026-12-10 (Mobbin UI redesign)
Completed: full-platform visual redesign modeled on `https://mobbin.com/` across tokens (`app/globals.css`), UI primitives (`button`, `card`, `badge`, `tabs`, `input`, `textarea`, `progress`), shared marketing shell (`SiteHeader`, `SiteFooter`, interactive `FooterStage`, `BrandMark`), interactive landing preview (`WorkspaceShowcase`), `/`, `/pricing`, `/login`, `/app`, `/app/new`, and `/app/p/[projectId]` report views. Documented product truth in `PRODUCT.md`, surface brief in `.impeccable/surfaces/app-page-tsx.md`, and system spec in `DESIGN.md` + `.impeccable/design.json`. Merged `origin/main` cleanly while preserving light-first Mobbin tokens and accessibility skip link.
Files changed: `app/globals.css`, `app/layout.tsx`, `app/global-error.tsx`, `app/page.tsx`, `app/pricing/page.tsx`, `app/login/page.tsx`, `app/app/{layout,page,new/page}.tsx`, `app/app/_components/delete-project-button.tsx`, `app/app/p/[projectId]/{page,loading}.tsx`, `app/app/p/[projectId]/_components/{copy-button,copy-diff,feature-inventory,guardrails,paywall,radar-list,scan-progress}.tsx`, `components/ui/{badge,button,card,input,progress,tabs,textarea}.tsx`, `components/shared/{brand-mark,site-header,site-footer,footer-stage,theme-provider}.tsx`, `components/marketing/workspace-showcase.tsx`, `PRODUCT.md`, `DESIGN.md`, `.impeccable/{config.json,design.json,surfaces/app-page-tsx.md}`, `docs/09-MEMORY.md`.
Commands run: `npm run typecheck`, `npm run lint`, `npm test` (17 files, 97 passed), `npm run build`, `impeccable detect --json` (`[]`), live browser visual inspection on `http://localhost:3100` (`/` and `/pricing` at `1440x900` and `390x844`; fixed 121px mobile header overflow and verified 0px overflow on rebuild).
Known failures: `/login` renders the error boundary locally because `.env.local` lacks `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` (B-001); authenticated `/app` routes require live Supabase auth to inspect in browser.
Next command: set `.env.local` Supabase credentials, apply migrations, and inspect `/login`, `/app`, `/app/new`, and `/app/p/[projectId]` end-to-end.

### Session 2026-12-11 (eleven modular report sections)

Implemented on `codex/eleven-block-scan`: eleven typed schemas, deterministic audit totals, source-reference validation, additive migration 0006, RLS-separated metadata/payloads, bounded retained scan context, real scan telemetry, resumable SSE, independent durable section generation and regeneration, catalog search/rule matching, native post tabs, copy actions, community cards, radar filters, and labelled report previews. The registered worker now listens to the correct `tractiondiff/scan.requested` event. Existing project creation shares one validation/enqueue path. No new dependencies; Headroom stays guidance-only by user choice.

Supabase: user explicitly selected the existing markontop project and requested renaming it for TractionDiff. Existing application tables were preserved. Migrations 0001–0006 applied atomically as `tractiondiff_initial_schema`; 16 reference catalog entries seeded. Public Supabase settings were written to ignored `.env.local`. Project renaming is pending dashboard authentication because the connector exposes no rename operation.

Verified: public GitHub repository + real HTTPS probe smoke; HTTP public catalog read (16 records); anonymous report/stream/tools API denial; live SQL assertions under authenticated and anonymous roles for free/paid/expired payload access, ownership isolation, owner project insert, entitlement forgery denial and the three-request regeneration cap. Database fixtures rolled back. Browser checks covered dark/light mobile at 360px, desktop at 1440px, paid-text exclusion in free DOM, post tabs, tool filtering, and copy confirmation. Clipboard contents were not observable through the browser's separate clipboard bridge. Full browser sign-in, AI scan, payment and email remain unverified.

Limitations: the supplied catalog has 16 entries, not 2,000. pgvector storage/RPC and optional reranking exist; embedding generation is not configured. New scans generate all sections independently; a section refresh uses saved evidence and does not claim to refresh other sections. The user is configuring runtime secrets locally and will reply when ready. See docs/19-MODULAR-REPORTS.md for setup and boundaries.

Next: receive confirmation that runtime settings are ready; run the Auth API RLS script and a complete real-input scan with Inngest. Finish the requested Supabase project rename after dashboard sign-in. Recheck final gates and regenerate the local graph after the last code change.

### Session 2026-12-11 (Mobbin UI Components & Landing Showcase)
Completed: Added Mobbin design tokens (`lib/design/tokens.ts`), installed `framer-motion` (ADR-016), added root `<Toaster position="bottom-right" />`, built all 8 Mobbin UI components (`FloatingMobbinNavbar`, `MobbinEditorialHero`, `GalleryFilterToolbar`, `AuditShowcaseGrid` + `AuditPreviewCard`, `AuditInspectorModal`, `LiveScanTelemetryModal`, `ElevenBlockWorkspace` + `ServerRedactedGate`, `MobbinPricingAndFaq`), and wired the light-mode Mobbin showcase landing page in `app/page.tsx` via `MobbinLandingClient`.
Files changed: `package.json`, `package-lock.json`, `docs/10-DECISIONS.md`, `docs/09-MEMORY.md`, `lib/design/tokens.ts`, `app/globals.css`, `app/layout.tsx`, `app/page.tsx`, `components/nav/FloatingMobbinNavbar.tsx`, `components/landing/{MobbinEditorialHero,GalleryFilterToolbar,AuditPreviewCard,AuditShowcaseGrid,AuditInspectorModal,MobbinPricingAndFaq,MobbinLandingClient,sample-audits}.ts(x)`, `components/scan/LiveScanTelemetryModal.tsx`, `components/workspace/{ElevenBlockWorkspace,ServerRedactedGate}.tsx`.
Commands run: `npm run typecheck`, `npm run lint`, `npm test` (17 files, 97 tests), `npm run build` — all pass.
Known gaps: `LiveScanTelemetryModal` and `ElevenBlockWorkspace` remain standalone Mobbin UI components alongside `origin/main`'s `app/app/p/[projectId]/_components/report-workspace.tsx`.

### Session 2026-12-11 (Supabase Project & Schema Wiring + Merge Resolution)
Completed: Created Supabase project `TractionDiff` (`bdxxscffephgkvvnocoh`, `ap-south-1`, Postgres 17.12) in org `gvtowqrcfenircilfsrz`; applied migrations `0001_init` through `0006_modular_reports` and seeded `tools_catalog` (16 rows); verified all 17 `public` tables have `rls_enabled: true`; regenerated `lib/supabase/types.ts`; wired `.env.local` (`NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`); resolved merge conflicts with `origin/main` cleanly.
Files changed: `lib/supabase/types.ts`, `.env.local` (gitignored), `app/layout.tsx`, `app/page.tsx`, `docs/09-MEMORY.md`, `docs/10-DECISIONS.md`.
Known blockers: `SUPABASE_SERVICE_ROLE_KEY`, GitHub OAuth credentials, and AI/Inngest/Resend/payment keys are not available via MCP and must be added to `.env.local` before running `npm run verify:rls`, `npm run check:env`, or end-to-end scans.
### Session 2026-12-12 (backend v2)

- Fixed the scan event mismatch and reused the modular backend from `codex/eleven-block-scan` on `codex/backend-v2`. The existing form and report now use the worker's output with the current layout. Added intake and adaptive follow-up, 12-block reports, passive website and repository evidence, competitors, five-platform radar, a 43-tool catalog, telemetry, regeneration, payment fulfillment, and account deletion APIs.
- Applied migrations `0007` and `0008` to the connected TractionDiff project. The project already had `0001` through `0006`. Replaced the obsolete public Supabase URL and publishable key in the ignored local environment file. The previous hostname returned `ENOTFOUND`. Supabase Auth health now returns `200`.
- Verified `npm run typecheck`, `npm run lint`, `RUN_LIVE_SCANNER=1 npm test` (119 tests), and `npm run build`. The production build uses the default Node.js runtime because Cache Components rejects an explicit `runtime` export. The GitHub and website smoke test used public sources.
- Verified database access with `scripts/verify-backend-v2.sql` against the connected project. Tests checked intake and report writes, the three free payloads, all twelve paid payloads, cross-user denial, one full radar lead plus two teasers, payment replay, and three Realtime publications. Test rows rolled back. The catalog has 43 rows, including six video tools.
- Started the production build locally and verified live catalog reads, `401` on signed-out scan and report requests, `400` on a forged payment webhook, and Inngest registration metadata.
- The scan keeps model evidence bounded and stores extracted findings for regeneration. The Headroom TypeScript wrapper requires a separate Python service.

**Blockers**

- `npm run verify:rls` reported missing Supabase credentials before the checker loaded `.env.local`. The rerun reached the corrected public configuration and still needs `SUPABASE_SERVICE_ROLE_KEY`. The separate SQL verification passed.
- The signed-in scan and provider checkout still need GitHub OAuth enabled in Supabase and the worker, model, search, and payment settings documented in `docs/11-ENV-SETUP.md`. Live email verification also needs Resend credentials.


### Session 2026-12-12 (merge origin/main into codex/backend-v2)

- Merged `origin/main` (PR #13 eleven-block/Mobbin UI) into `codex/backend-v2` and kept the branch's 12-block engine as backend truth: `block_12_competitor_matrix`, flat `radar` snapshot, intake/competitor/tool tables, `reserve_project_scan`, `recommendTools(admin, inventory, gaps, budget)`.
- Adopted main's newer hardening: strict Origin check, `AbortSignal` timeout in the website probe, PostHog capture, auth gates on `/api/tools/recommend` and `/api/scans`, `TOOL_FIELDS`/`popularity_rank`, and the Mobbin landing/workspace UI.
- `ReportSnapshotSchema` now matches main: `paid: boolean`, flat `radar: RadarCard[]`; dropped `isPaid` and `intake` from the snapshot (no consumer read them). `getRadarTeasers` stays for the legacy `page.tsx` path.
- Fixed two merge artifacts: duplicate `fullPlatformScan` import in `app/api/inngest/route.ts`, and `ToolIcon` in `block-content.tsx` now uses the branch icon object shape (`primarySvgUrl` / `fallbackFaviconUrl`).
- Installed `framer-motion` (already in `package.json`/lock from main) so the Mobbin components compile.
- Verified: `npx tsc --noEmit` clean, `npm test` 118 passed, `npm run build` succeeded.

### Session 2026-12-12 (Mobbin UI Design Pack + origin/main merge)
Completed: Merged `origin/main` (v2 12-block backend, migrations `0006`–`0009`, SSE/blocks/intake/tools APIs) into `mobbin_ui_design_pack`; preserved Mobbin light monochrome design system, big squircle ecosystem & tool icons across `/`, `/tools`, `/login`, `/pricing`, `/app`, `/app/new` (`SaasDiscoveryWizard` wired to `IntakeSchema` fields), and `/app/p/[projectId]` (supporting both v2 modular `ReportWorkspace` and `TwelveBlockWorkspace`); resolved all 14 merge conflicts without breaking upstream components.


### Session 2026-12-12 (Clerk authentication + Supabase Third-Party Auth)
Completed: Replaced Supabase Auth with `@clerk/nextjs` (`^7.15.0`, ADR-017): wired `proxy.ts` (`clerkMiddleware()`), `<ClerkProvider>` inside `app/layout.tsx`, `lib/auth/session.ts`, `/login/[[...sign-in]]` & `/sign-up/[[...sign-up]]` catch-all routes with `<Suspense>`, `AccountAuthControls` (`openUserProfile`, `signOut`), Clerk-aware Supabase `accessToken` client (`lib/supabase/server.ts`, `lib/supabase/client.ts`), Server Actions/pages/API routes, `lib/clients/payments.ts` (Clerk `user_...` underscore-safe parsing + tests), Inngest functions (`userId` string validation + `getUserEmailById`), GitHub OAuth retrieval via `clerkClient().users.getUserOauthAccessToken(userId, 'github')`, and additive migration `supabase/migrations/0010_clerk_third_party_auth.sql` (`user_id` text conversion + `public.request_user_id()`).
Pending human setup: Add `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` & `CLERK_SECRET_KEY` to `.env.local`, enable GitHub OAuth + Third-Party Auth (Clerk -> Supabase Auth), and apply `supabase/migrations/0010_clerk_third_party_auth.sql`.

### Session 2026-12-13 (OpenRouter + Deep Scanners + Agent Reach)
Completed: Replaced direct Anthropic provider with OpenRouter (`@openrouter/ai-sdk-provider`, ADR-018) supporting configurable `AI_EXTRACT_MODEL`, `AI_COPY_MODEL`, `AI_CHEAP_MODEL`, and `AI_EMBED_MODEL` with automatic upstream fallback chains and token + `cost_usd` logging into `scan_events`. Added compact full-repo architecture manifests in `lib/scanners/github.ts`, enriched HTML metadata + 3-tier `Firecrawl -> Agent Reach -> Jina Reader` website scraping in `lib/scanners/website.ts`, built `lib/clients/agent-reach.ts` + read-only Python bridge in `services/agent-reach-bridge/` (ADR-019), updated `lib/scanners/radar.ts` + `competitors.ts` with serverless Reddit JSON + HN Algolia fallback, updated `.env.example`, `scripts/check-env.ts`, `docs/15-COST-MODEL.md`, and added unit test coverage across AI routing, Agent Reach, radar dedupe, repo manifest, and multi-tier web fallback.

### Session 2026-12-13 (specialized scan agents)

- Synced local `main` with `origin/main` and wired six specialized OpenRouter agents through the twelve report blocks. Reused the upstream Agent Reach bridge and website fallback chain, report save RPC, server-side entitlements, and SSE. Repository excerpts stay in the private scan context between waves. The workspace shows agent and tool activity as sections finish.
- Added migration `0012_ai_agents_orchestration.sql` because upstream already uses version `0011`. Verified the migration, service-role writes, owner-only reads, anonymous and cross-owner denial, and Realtime publication in isolated PostgreSQL using the project's Clerk-compatible JWT subject helper.
- Typecheck, lint, 156 tests including the public source smoke test, and the production build passed. A separate evaluator smoke test used a real public website and OpenRouter to generate both free evaluator blocks and report actual usage. It used an in-memory writer for the block save calls. The connected Supabase schema and deployment were left alone.

**Blockers**

- The signed-in end-to-end scan and hosted RLS check require Clerk keys, the Supabase service-role key, and a configured Inngest worker. The hosted database currently ends at migration `0010`. Apply `0011` and `0012` before the hosted scan.
- Headroom guidance kept prompt evidence bounded. Adding the TypeScript compression wrapper would require a separate Python proxy.

### Session 2026-12-13 (platform layout and motion)

- Redesigned the landing hero around the scan form and two animated rows of icon-only app and tool tiles. Added pause and resume controls, paused the animation offscreen, and kept all icons visible with reduced motion.
- Reworked the shared navigation, dashboard, intake, report, pricing, tools directory, account, and auth layouts. Consolidated report purchase actions and placed intake navigation next to its submit action. Existing SSE events drive the live progress bar, agent cards, and tool transitions.
- Checked the landing page, sample report filters and inspector, free report locks, scanning preview, pricing, and directory search in a browser. Mobile checks covered widths of 320 and 390 pixels. Signed-in screens and a hosted scan still require the local Clerk and Supabase worker configuration.

### Session 2026-12-14 (security & reliability audit fixes on `7846e0a`)

- Audited live Supabase (`bdxxscffephgkvvnocoh`, 1,230 tools in `tools_catalog`, Clerk auth `request_user_id()`, `block_regeneration_requests`, `BANNED_TERMS`), OpenRouter, scanners, and built HTTP endpoints.
- Shipped 7 P1–P3 fixes:
  1. Added `supabase/migrations/0014_revoke_tools_embedding_access.sql` revoking `anon`/`authenticated` `SELECT (embedding)` and write privileges on `tools_catalog`.
  2. Removed `Promise.all` parallel agent waves in `lib/inngest/functions/full-platform-scan.ts` so all 6 specialized AI agents execute strictly sequentially with monotonic SSE progress (`30 -> 48 -> 60 -> 72 -> 82 -> 91 -> 100`), plus `lib/inngest/functions/full-platform-scan.test.ts`.
  3. Wired `getRadarTeasers` into `lib/blocks/read.ts` and `teasers` + `hiddenCount` into `ReportSnapshotSchema` (`lib/blocks/view.ts`) for free reports, with unit tests in `lib/blocks/blocks.test.ts`.
  4. Guarded `createAdminClient()` in `lib/scanners/github.ts` via `isAdminConfigured()` so public repositories scan without `SUPABASE_SERVICE_ROLE_KEY`, with test `lib/scanners/github.test.ts`.
  5. Passed `extraBody: { models: getFallbackModels(id) }` in `lib/clients/openrouter.ts` and asserted it in `lib/clients/openrouter.test.ts`.
  6. Exported `isAdminConfigured()` from `lib/supabase/admin.ts` to eliminate `SUPABASE_SERVICE_ROLE_KEY` references from `app/app/p/[projectId]/page.tsx`, and prepended `SYSTEM_PREAMBLE` in `lib/inngest/functions/intake-follow-up.ts`.
  7. Added DNS-pinned `probeUrlExists` (`lib/clients/website-probe.ts`) and markdown link + `/terms`/`/privacy` probing in `lib/scanners/website.ts` (`lib/scanners/website.test.ts`), and refreshed `docs/20-VERIFICATION-REPORT.md`.
- Pending human setup: apply `0014_revoke_tools_embedding_access.sql` to live Supabase and provision missing Clerk, service-role, Inngest, Payment, and Resend keys in `.env.local` for live E2E verification.

### Session 2026-12-14 (warm ivory tactile platform theme)

- Replaced the monochrome presentation with the supplied warm ivory reference: Plus Jakarta Sans, JetBrains Mono, four geometric brand shapes, paper-grain SVG sculpture, and a floating interactive radar card. Added working clipboard actions, R/D/X/A shortcuts that ignore editable fields, source prefill, six agent selectors, twelve-block filters, and the editorial meet banner.
- Applied shared tokens across public pages, Clerk login and signup, discovery inputs, the dashboard/account presentation, scan telemetry, report cards, redacted paywalls, dialogs, and the tools directory. Added semantic audit bars, required/waste and before/after states, a typed competitor comparison table, JSX hero export, and a workspace entry link when blocks 01–02 are ready. Tool counts show the actual 31-entry UI catalog instead of the reference image's unverified 1,230 claim.
- Kept source reads, scan jobs, entitlements, and RLS behavior intact. Moved the existing service-role configuration check behind the server-only admin module so application components contain no service-role key reference. Added an explicitly fictional competitor fixture to the existing report preview for visual verification. No dependencies were added.
- Verified `npm run typecheck && npm run lint && npm test && npm run build`. The default suite passed 155 tests and skipped the gated live-source test. Running that smoke test separately with `RUN_LIVE_SCANNER=1` passed against public sources.
- Browser checks covered 1440x900 and 390x844 CSS viewports across the landing page, pricing, directory, login, discovery preview, and complete/locked/scanning reports. No document-level horizontal overflow occurred. Verified clipboard text, dismiss shortcut, shortcut isolation while typing, agent/block filters, FAQ expansion, wizard state across steps, tools search, JSX export, and private-copy absence in locked previews. Wide comparison tables scroll inside their own container.
- Refreshed graphify with the installed `python` executable. The `python3` Windows alias is unavailable. Graphify reports an optional SQL parser missing and a pre-existing parsing issue in `GlassSurface.jsx`; those files were not changed for this task.

**Blockers**

- This checkout has no `.env.local`. `npm run check:env` confirms missing Clerk, Supabase, Inngest, payment, and email configuration. A signed-in scan, a real Supabase write under owner RLS, authenticated dashboard/account review, and provider checkout remain unverified. Public-source smoke tests and labeled fixture reviews do not replace these checks.

Next: configure this checkout's runtime environment, then run a signed-in URL scan and verify the saved report through the owner's RLS-scoped client.

### Session 2026-12-14 (merge origin/main into the ivory theme + XHawk review fixes)

- Resolved the 13-file merge of `origin/main` (security audit + scanning-section redesign) into `codex/tactile-ivory-theme`: kept the ivory presentation for landing, nav, account, radar, paywall and block content, kept main's newer `StrategyBlock`/`GrowthRetentionBlock`/`AiPlaybookBlock` renderers and its report workspace, and kept `isAdminConfigured()` as the single admin check. Removed duplicate imports and the dead `CompetitorMatrixBlock` left by the resolution.
- Fixed the XHawk review findings: the mobile workspace subnav now sits in normal flow instead of overlapping page content; the 11px evidence path uses `text-muted-foreground` for readable contrast; `tool_orbit` no longer renders as scan completion; the Block 12 renderer now shows each competitor weakness, complaint evidence and source; the report status badge keeps amber/blue tones for failed/in-progress scans; and the advertised `C` shortcut listens at the document level (ignoring editable fields, dialogs and modifier keys) instead of only on the focused button.
- Verified `npm run typecheck`, `npm run lint` (0 errors), `npm test` (161 passed, 1 skipped gated live test) and `npm run build`.

### Session 2026-12-15 (performance: lazy analytics/auth + route-scoped Astryx CSS)

- Completed: applied the `web-quality-audit` + `web-perf` fixes, perf only, no behavior change. Browser Sentry now loads only when `NEXT_PUBLIC_SENTRY_DSN` is set (dynamic import in `instrumentation-client.ts`; server `SENTRY_DSN` path unchanged) — before this the SDK shipped and initialized on every page while disabled, because `sentryOptions()` only read the server-only `SENTRY_DSN`. `posthog-js` now loads lazily inside `track()` with a cached init promise (`lib/analytics/client.ts`); still no-op without a key. ClerkProvider moved to a `'use client'` wrapper (`components/shared/clerk-provider.tsx`) loaded via `next/dynamic` in `app/layout.tsx` only when Clerk is configured. Newsreader set `preload: false` (unused on `/` and `/pricing`). Astryx CSS imports moved out of `app/globals.css` into `app/astryx.css` (same `@layer` order), imported only by `scan-telemetry-section.tsx`, so the ~354KB Astryx sheets load only on report routes. `/design-check` lazy-loads `Paywall`/`ScanProgress` via `next/dynamic`; default `SampleReport` and server views stay static.
- Files changed: `instrumentation-client.ts`, `lib/analytics/client.ts`, `app/layout.tsx`, `app/globals.css`, `app/astryx.css` (new), `components/shared/clerk-provider.tsx` (new), `app/app/p/[projectId]/_components/scan-telemetry-section.tsx`, `app/design-check/page.tsx`, `docs/09-MEMORY.md`.
- Commands run: `npm run build` (pass, TS clean); prod `next start` + Lighthouse 13.8.0 mobile (simulated throttling) before/after on `/`, `/pricing`, `/design-check` (single run each).
- Measured (localhost prod, one run per side — treat small deltas as noise): `/` perf 93→98, total 674→536 KiB, CSS transfer 79→27 KB, fonts 198→107 KB, TBT 290→160 ms, LCP 1.6→1.2 s, unused JS 150→118 KiB (Speed Index/main-thread worsened that run despite fewer bytes — variance, not chased). `/pricing` perf 91→100, 684→529 KiB, TBT 370→90 ms. `/design-check` perf 90→90, 845→562 KiB, unused JS 274→173 KiB, TBT ~flat (sample-report/framer dominates). Built globals CSS chunk 506 KB→152 KB; Astryx chunks (323 KB + 41 KB) now appear only on `/design-check/report`, not on `/`, `/pricing`, `/design-check`.
- Real integrations tested: none live. No Sentry/PostHog/Clerk keys in `.env.local`, so the lazy-init paths were verified by chunk absence in initial HTML/network lists and a clean build, not by a live event. `/design-check?view=locked` and `?view=failed` still render their lazy views; `/design-check/report` still loads Astryx CSS.
- Known failures / not done: signed-in `/app/*` unverified (no Clerk keys); remaining unused JS is mostly framer-motion (root `MotionConfig` left intact for reduced-motion) and Clerk utils pulled by other `useAuth`-style imports; audit `audit-tmp-*` untracked files pre-date this work and were left untouched.
- Next command: with Clerk/Sentry/PostHog keys set, sign in and confirm ClerkProvider mounts, one Sentry test error lands, and one PostHog event fires; then re-run Lighthouse on a deployed URL.

Next: push the merge and let the PR re-review; signed-in E2E still needs the missing `.env.local` configuration.

### Session 2026-12-14 (Symmetry landing animations + refund promise removal)

- Ported Symmetry (`getsymmetry.com`) motion choreography to TractionDiff's landing experience (`app/globals.css`, `lib/design/tokens.ts`, `components/landing/symmetry-motion.tsx`, `components/nav/MobbinNavbar.tsx`, `components/brand/paper-sculpture.tsx`, `components/landing/{tactile-hero-section,tactile-radar-card,meet-traction-diff-banner,symmetry-routing-section,symmetry-stack-section,tactile-platform-showcase,symmetry-trust-cta-footer,PricingFaqSection}.tsx`, `app/page.tsx`) while strictly preserving TractionDiff's warm ivory tactile palette (`#FAF8F5`, `#F1EFEA`, `#FFFFFF`, `#1C1B18`, Cobalt/Coral/Teal/Marigold), `tactile-paper-grain` filter, `prefers-reduced-motion` support, and banned-jargon rules.
- Implemented masked line-rise headlines, pill wash hovers, drop-in/frosted navbar with sweeping link underlines, parallax/rising/drifting hero paper sculpture, stacked buyer-radar deck with simulated demo pointer, 6-agent working pipeline view and Pause/Resume control, interactive parting 4-shape mark, isometric source-to-report packet router, 2x2 diagonal clip-sweep feature cards, sticky 3-card compression stack with animated dashed loops, drifting tool tile field, auto-advancing 6-specialist accordion (`4.6s` dwell bar) with tinted floating scene, workflow spread cluster, radiating SVG line-draw security card, scroll-rising CTA pillars, and staggered wordmark footer strip.
- Removed all `"10 Live Buyers or Full Refund"` promises and refund-guarantee FAQs from `components/landing/PricingFaqSection.tsx`, `components/landing/MobbinPricingAndFaq.tsx`, `app/app/p/[projectId]/_components/paywall.tsx`, and `components/workspace/MobbinRedactedGate.tsx`.
- Added Paperclip Creator Kit **Pip** agent face (`components/brand/pip-agent-face.tsx`) rendered as crisp, tight-cropped multi-color vector SVG (`teal`, `cobalt`, `coral`, `marigold`, `indigo`, `emerald` mapped via `AGENT_PIP_COLOR`) with spring cursor tilt, eye-tracking, and live cursor-zone expression switching (`idle`, `working`, `playful`, `success`) across landing (`tactile-radar-card.tsx`, `symmetry-stack-section.tsx`, `tactile-platform-showcase.tsx`) and platform scan/report components (`active-agents.tsx`, `scan-progress.tsx`, `scan-telemetry-stage.tsx`, `scan-telemetry-section.tsx`, `MobbinScanTelemetryHud.tsx`, `LiveScanTelemetryModal.tsx`, `report-workspace.tsx`). Removed `HairlineScanbedCanvas` and `"Hover the scanner platen to scrub passes while draft posts prepare below."` from `scan-telemetry-section.tsx`.
- Expanded platform-building tools catalog from 31 to 66 entries in `lib/design/tools-catalog.ts` (`AI & LLM Ops`, `Clerk`, `Better Auth`, `Upstash Redis`, `Arcjet`, `Neon`, `Turso`, `Prisma`, `Drizzle ORM`, `Inngest`, `Trigger.dev`, `UploadThing`, `Cloudflare R2`, `Railway`, `Fly.io`, `shadcn/ui`, `Tailwind CSS`, `Playwright`, `Vitest`, `Linear`, `Mintlify`, `Better Stack`, `Axiom`, `Checkly`, `Vercel AI SDK`, `OpenRouter`, `Langfuse`, `Paddle`, `Polar`, `Loops`, `Postmark`, `React Email`, `Crisp`, `Featurebase`, `Search Console`, `CookieYes`), added `supabase/migrations/0015_expand_tools_catalog.sql`, upgraded `ToolsDirectoryClient.tsx` search & per-tool builder rationale, and added `lib/design/tools-catalog.test.ts`.
- Verified `npm run typecheck`, `npm run lint` (0 errors), `npm test` (162 passed, 1 skipped), and `npm run build` (20/20 routes).

### Session 2026-12-16 (P2 fixes D1/D2: tools_catalog embedding grant + observable Reddit fallback)

- D1: added `supabase/migrations/0015_revoke_tools_catalog_table_select.sql` revoking table-level SELECT on `public.tools_catalog` from `anon`/`authenticated` and granting SELECT only on the 15 non-embedding columns present in migrations (`slug`..`popularity_rank`; `id`/`created_at` do not exist in this schema). Added anon assertions in `scripts/verify-rls.ts`: `select('slug,embedding')` must fail with permission denied and `select('slug,name,category')` must return rows.
- D2: `searchRedditPublicJson` in `lib/scanners/radar.ts` now throws explicit errors on non-2xx (e.g. HTTP 403), invalid JSON/schema, and network/timeout failures instead of returning `[]`. `collectRadarCandidates` counts rejected fallback calls in `failures` and appends a deduped non-fatal warning while keeping HN Algolia/other sources working. Added Vitest coverage in `lib/scanners/radar.test.ts` (Reddit 403 + HN 200; schema/network errors).
- Verified: `npm run typecheck`, `npm run lint`, `npm test` (164 passed | 1 skipped), `npm run build` (exit 0). Pre-existing dirty edits in `astryx.config.mjs` and `lib/agents/tools.ts` preserved, nothing staged.
- Not verified live: migration 0015 not applied to hosted Supabase (`bdxxscffephgkvvnocoh`); `npm run verify:rls` blocked by missing service-role/env keys. Note repo also has `0015_expand_tools_catalog.sql` (insert-only) sharing prefix.

### Session 2026-12-18 (PDF tools space reduction & human-readable PDF)

- Merged `verify_backend_reliability` into `pdf_tools_space_reduction` so export modules (`lib/export/*`) are present in this worktree.
- Removed `drawAiAgentExecutionManifest` and machine-parseable bracket/snake_case tags and markdown code fences from `lib/export/pdf.ts` and `lib/export/pdf-layout.ts` so the PDF is human-readable only while preserving the warm ivory visual design.
- Compacted Block 10 (`block_10_tools_stack`) in `lib/export/pdf.ts`: prioritizes and caps the detailed SaaS tool table to the top 8 tools in a compact 3-column layout (`Tool`, `Pricing / Priority`, `Why For This SaaS`), summarizes overflow tools in one line (`Also compatible (N)`), and consolidates all 4 creative shelves into one compact `Creative & Growth Platforms` summary table.
- Updated `lib/export/pdf.test.ts` and ADR-024 in `docs/10-DECISIONS.md`.
- Replaced `AnimationStage` inside `components/scan/MobbinScanTelemetryHud.tsx` with `AgentSquadStage` rendering all 6 AI agents (`evaluator_agent`, `competitor_agent`, `tools_critic_agent`, `strategist_agent`, `scraper_agent`, `copywriter_agent`) with `PipAgentFace` task colors/moods (`idle`/`working`/`success`), fixed `phaseToStageIndex` for `*_agent.*` and `finish` phase codes, passed `agentName`/`toolName` from `app/app/p/[projectId]/_components/report-workspace.tsx`, exported `TOOL_LABELS` from `components/scan/active-agents.tsx`, and added unit tests in `components/scan/MobbinScanTelemetryHud.test.ts`.
- Added Render sleep-prevention keep-alive (`GET/HEAD /ping` + `RENDER_EXTERNAL_URL`/`KEEP_ALIVE_URL` 10-min lifespan self-ping in `services/agent-reach-bridge/main.py`, `$PORT` binding in `services/agent-reach-bridge/Dockerfile`, `render.yaml` blueprint, `.github/workflows/keep-bridge-awake.yml` 10-min external cron, and Python unit tests in `services/agent-reach-bridge/test_main.py`).
- Fixed JetBrainsMono PDF glyph-drop bug (`{ subset: false }` in `lib/export/pdf-layout.ts` because `indexToLocFormat=1` subsetting corrupted glyphs into blank spaces), removed `BLOCK XX | UNLOCKED/LOCKED/FREE`, `.cursorrules`, `CONFIDENTIAL`, and catalog telemetry boilerplate from `lib/export/pdf.ts` and `lib/export/pdf-layout.ts`, separated `locked` vs `unavailable` block cards, and increased `drawSubHeading` keep-with-next clearance.
