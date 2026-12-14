# TractionDiff — Implementation & Verification Report

**14 December 2026 · `origin/main` (`7846e0a`) + security/reliability fixes**

## In short

**What was verified:** Static gates, Vitest unit/integration suites, live Supabase schema/RLS/realtime assertions (via rolled-back SQL and anonymous REST client), live OpenRouter structured output, SSRF/website probing, public GitHub sampling, Radar fallback chains, and unauthenticated API / forged webhook HTTP contracts against `next start`.

**Current state:**
1. **Static & build gates pass.** `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` pass with zero errors. Zero `proofgate` hits in code; zero `SUPABASE_SERVICE_ROLE_KEY` or `provider_token` hits under `app/` or `components/`; `import 'server-only'` at line 1 of `lib/supabase/admin.ts` and `lib/clients/agent-reach.ts`.
2. **Architecture aligned to v2 (`7846e0a`).** Clerk Third-Party Auth (`public.request_user_id()`, text `user_id` columns), 12 modular report blocks (`block_01_xray` through `block_12_competitor_matrix`), `block_regeneration_requests` (3/day cap), `BANNED_TERMS` (`lib/config/jargon.ts`), OpenRouter multi-model routing (`lib/ai/models.ts` + `lib/clients/openrouter.ts`), and **1,230** seeded tools in `tools_catalog` across 18 categories (`ads_making`, `writing_platforms`, `image_generation`, `video_generation`, etc.).
3. **7 P1–P3 audit findings resolved.**
   - Additive migration `supabase/migrations/0014_revoke_tools_embedding_access.sql` revokes `anon`/`authenticated` `SELECT (embedding)` and write privileges on `tools_catalog` while leaving `service_role` / `match_tools_for_project` intact.
   - `lib/inngest/functions/full-platform-scan.ts` runs all 6 specialized AI agents (`evaluator_agent`, `competitor_agent`, `tools_critic_agent`, `strategist_agent`, `scraper_agent`, `copywriter_agent`) strictly sequentially with monotonic SSE progress (`5 -> 10 -> 18 -> 30 -> 48 -> 60 -> 72 -> 82 -> 91 -> 100`) and zero `Promise.all` waves.
   - `lib/blocks/read.ts` and `lib/blocks/view.ts` return metadata-only Radar teasers (`Leads #2–3`) and `hiddenCount` via `getRadarTeasers` for free reports without exposing snippets, replies, or DMs.
   - `lib/scanners/github.ts` guards `createAdminClient()` via `isAdminConfigured()` so public repos scan with unauthenticated Octokit when `SUPABASE_SERVICE_ROLE_KEY` is unset.
   - `lib/clients/openrouter.ts` passes `extraBody: { models: getFallbackModels(id) }` into `createOpenRouterClient(key).chat(...)`.
   - `app/app/p/[projectId]/page.tsx` delegates admin env detection to `isAdminConfigured()` in `lib/supabase/admin.ts`; `lib/inngest/functions/intake-follow-up.ts` prepends `SYSTEM_PREAMBLE`.
   - `lib/scanners/website.ts` + `lib/clients/website-probe.ts` (`probeUrlExists`) scan Jina markdown links and probe `${origin}/terms`, `/terms-of-service`, `/privacy`, and `/privacy-policy` via DNS-pinned `HEAD`/`GET` before flagging `terms_missing` or `privacy_missing`.

## What is verified vs. blocked by missing runtime secrets

| Area | Status | Evidence |
| :--- | :--- | :--- |
| Typecheck / Lint / Test / Build | **PASS** | `tsc --noEmit`, `eslint`, `vitest run`, `next build` exit `0` |
| Static security greps | **PASS** | Zero `SUPABASE_SERVICE_ROLE_KEY` / `provider_token` in `app/` or `components/`; zero `generateObject` / `JSON.parse` in `lib/ai/` or `lib/agents/`; zero `: any` / `@ts-ignore` |
| Supabase RLS & Realtime | **PASS (SQL) / BLOCKED (`verify:rls`)** | Rolled-back SQL (`21/21` RLS/cap checks + `record_validation_payment` idempotency + `ON DELETE CASCADE` across 9 tables); `supabase_realtime` publishes 4 tables; `npm run verify:rls` blocked by missing `SUPABASE_SERVICE_ROLE_KEY` |
| OpenRouter & Scanners | **PASS (Smoke) / BLOCKED (Bridge)** | Live `Output.object` (`openai/gpt-4o-mini`, 89 tokens, `$0.0000255`); SSRF block + `supabase.com` probe; public GitHub sampling (`15` files); Radar HN/Reddit fallback (`Agent Reach` live `/health` blocked by unset bridge URL/secret) |
| Inngest 12-block E2E / Auth APIs / Webhooks / Deletion | **BLOCKED (Env)** | Unauthenticated API routes return `401` and forged webhook returns `400`; live authenticated scan, SSE stream, valid HMAC replay, and `/app/account` deletion require Clerk, `SUPABASE_SERVICE_ROLE_KEY`, Inngest, Payment, and Resend secrets in `.env.local` |

## Pending deployment actions

1. Apply `supabase/migrations/0014_revoke_tools_embedding_access.sql` to the hosted Supabase project (`bdxxscffephgkvvnocoh`).
2. Populate missing keys in `.env.local` (`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `INNGEST_EVENT_KEY` / `INNGEST_SIGNING_KEY` or `INNGEST_DEV=1`, `PAYMENT_*`, `RESEND_*`) and run `npm run check:env`, `npm run verify:rls`, and one end-to-end live scan + webhook replay + account deletion.
