# TractionDiff — Implementation & Verification Report

**11 December 2026 · branch `codex/eleven-block-scan` · commit `88d9b26`**

## In short

**What we looked at:** the attached end-to-end QA suite (40 checks) against this repository. No live instance: no sign-in, no AI scan, no payment.

**Key findings:**

1. **Confirmed — static gates pass, 3 of 4.** Typecheck, lint, build clean; 114 tests pass. One QA grep fails: legacy `proofgate/scan.requested` in `lib/inngest/functions/scan-project.ts:58`, an unregistered dead function.
2. **Confirmed — database layer applied and asserted live.** Six migrations, 16 tools seeded; SQL verified free/paid reads, cross-user isolation, anonymous denial, and the 3/day regeneration cap.
3. **Confirmed — three spec mismatches.** `block_10_tools_stack` is locked as premium but the suite expects it free; free radar returns one card, not three; catalog holds 16 tools, not 2,000.

**So, do this first:** settle whether the suite or the catalog is authoritative for block 10, fix the dead trigger string, then configure runtime secrets and run one full scan.

## Decisions for you

| Decision | Recommendation | Rests on | Needed by |
|---|---|---|---|
| Block 10: free (QA suite) or paid (current code)? | Free, as the QA suite states — tools are the teaser that sells the pass | Gate mismatch 1 | Before any paywall testing |
| Accept 16-tool catalog for v0.1? | Yes, with UI reporting actual count; import licensed data before claiming 2,000 | Catalog check | Before public launch |
| Commit the 59 uncommitted files? | Yes — code-complete, tested, documented; work is at risk uncommitted | Uncommitted work section | Before merging to main |

## What is built

| Phase | State | Evidence |
|---|---|---|
| 0 — Bootstrap | Done | Next.js 16.5.1, Tailwind 4.3.3, shadcn, Supabase clients, limits, env checker |
| 1 — Auth & RLS | Done | Migrations 0001–0003, GitHub OAuth + PKCE, definer-RPC token capture, session-refresh proxy |
| 2 — Scanner | Built, never run full | Octokit + Firecrawl + Inngest steps; real-repo smoke passed (10 files); no AI/Firecrawl keys |
| 3 — Copy audit | Built, never run full | `CopyAuditSchema`, jargon config, migration 0004, Copy tab |
| 4 — Guardrails | Built, never run full | `GuardrailSchema`, repair pass, Channels tab |
| 5 — Stabilisation | Done | Fail-soft warnings surfaced, malformed bullets guarded, RLS script extended |
| 6 — Buyer Radar | Built, never run full | Serper + HN clients, dedupe, scored signals, reply drafts, 6-hour retry gate |
| 7 — Payments | Built, never run full | HMAC webhook verify, idempotent insert, entitlement ledger, server-side redaction |
| 8 — Launch ops | Built, never run live | Resend, Sentry scrubbing, PostHog events, project deletion cascade |
| 9 — CI | Written, never run | Workflow with typecheck, lint, test, build, secret and forbidden-pattern scans |
| 11 — Modular reports | Built, DB-asserted | Eleven typed sections, SSE stream, durable per-section generation, 16-tool catalog |

## What the QA gates show

**Section 1 — static and security gates.** Typecheck, lint, build: pass, zero errors. Secret scan: zero hits for service-role key or `provider_token` under `app/`. `JSON.parse`: zero in `lib/ai/`; the only parses live in `lib/clients/payments.ts:64,86`, both Zod-guarded webhook bodies. AI calls: `lib/clients/ai.ts` uses `generateText` + `Output.object` only. **Exception:** the legacy-branding grep still hits `lib/inngest/functions/scan-project.ts:58`. That function is no longer registered — `app/api/inngest/route.ts:7` serves `fullPlatformScan`, `refreshRadar`, `regenerateBlock` only — so the hit is dead code, but the gate as written fails.

**Section 2 — database and RLS.** All six migrations applied 2026-12-11 as one transaction; the 16-entry catalog seed is idempotent. Live SQL under authenticated and anonymous roles verified: owners read free sections 01–02, premium payloads require an unexpired pass, expiry re-locks, cross-user reads return nothing, anonymous reads are denied, forged entitlement flags grant nothing, and a fourth regeneration inside the rolling day is refused. Fixtures rolled back. Unverified: the pgvector similarity RPC with a real embedding (no query embeddings are generated yet) and the Realtime publication membership query (DB-4, DB-5 of the suite).

**Section 3 — ingestion and animation.** SSRF rejection, secret redaction, page caps, and Firecrawl degradation are implemented and unit-tested but were not exercised against live inputs — no credentials. The HTTP header probe ran for real against a public HTTPS site (memory log, 2026-12-11). The SSE stream was denial-tested anonymously but was not observed carrying telemetry during a live scan, so all six animation checks and progressive reveal remain unproven in a browser.

**Section 4 — eleven blocks.** All eleven schemas, prompts, and the deterministic audit-sum check exist; `lib/blocks/blocks.test.ts` proves source-reference rejection and sample-payload parsing. Only the X-ray path has real provenance tests (`scripts/smoke-sources.test.ts`, opt-in). No block has been generated by a live model run, so every per-block acceptance criterion in the suite is unverified.

**Section 5 — paywall and webhook.** `redactBlocks` (`lib/blocks/read.ts:11`) returns `locked: true, payload: null` for premium blocks without a pass — the architecture the suite demands. The free DOM was inspected in a browser and contained no paid text. Webhook signature rejection and duplicate replay are unit-tested against crafted bodies; no real provider webhook has been sent. **Mismatches** below.

**Section 6 — UI.** Browser checks covered dark/light at 360px and desktop at 1440px, post tabs, tool filtering, and copy-button confirmation; clipboard contents were not observable. Not checked: keyboard focus order, contrast ratios, and the deletion cascade against row counts.

## Gaps between the suite and the code

1. **Block 10 is paid in code, free in the suite.** `lib/blocks/catalog.ts:13` sets `block_10_tools_stack` `premium: true`; QA suite section 5 expects blocks 01, 02, **and 10** to return full payloads to free users. Migration 0006's payload RLS encodes the same premium split as the catalog, so fixing this needs both the catalog constant and the policy to agree. Decide which source is right before any paywall test, or that test will fail against a working system.
2. **Free radar shape differs.** The suite expects one full lead plus blurred metadata for up to two more. `readReport` (`lib/blocks/read.ts:39`) passes the stored signals through `redactRadar(..., true)`, so a free user receives exactly one card with all fields — no blurred extras, and the computed `hiddenCount` never reaches the client. Not a leak; a product-shape difference.
3. **Catalog size.** 16 tools, verified by row count in `supabase/seed/tools-catalog.sql`. The suite's 2,000+ requirement cannot pass until a licensed dataset lands. `block_10`'s "displays total catalog count" criterion passes by design, because the UI reports the real number.

## Uncommitted work

24 modified and 35 untracked files on `codex/eleven-block-scan` — the entire modular-report layer (eleven schemas, `lib/blocks/`, `app/api/scans/`, five migrations' worth of types, migration 0006, catalog seed, docs 19) exists only in the working tree. Gates already pass on it: typecheck, lint, build (18 routes), and 114 tests. Nothing calls this work from `main`. One push of a clean branch protects it.

## What to do

1. **Resolve the block-10 split** — pick suite or catalog as authoritative, align `lib/blocks/catalog.ts` and migration 0006's payload policy, re-run tests. Verified by: free-user JSON shows block 10 unlocked with a payload.
2. **Delete or rename the legacy trigger string** — `scan-project.ts:58` still declares `proofgate/scan.requested`; the file is unregistered and superseded by `full-platform-scan.ts`. Remove it or the QA grep gate stays red. Verified by: zero `proofgate` hits outside `docs/10-DECISIONS.md`.
3. **Commit and push the branch** — 59 files, all gates green. Verified by: `git status` clean, CI run green on GitHub.
4. **Configure runtime secrets and run `npm run verify:rls`** — AI provider key plus three model IDs, Firecrawl, Serper, service-role key. Verified by: script exit 0 against the hosted project.
5. **Run one full scan end to end** — `npm run dev` plus Inngest dev server, GitHub sign-in, one URL + repo project. Verified by: eleven blocks `ready`, SSE telemetry observed in the network tab, cap counts ≤15 files / ≤6 pages in Inngest logs.
6. **Run one free-user paywall inspection and one webhook replay** — raw JSON from the blocks endpoint, then a signed test webhook delivered twice. Verified by: premium payloads absent from JSON, one payment row, entitlement granted once.

## What we're not doing, and why

- **Semantic tool matching over 2,000 tools** — no licensed catalog, no embedding provider configured. Deterministic stack ranking ships instead; the UI tells the truth about catalog size.
- **GitHub App token migration** — OAuth with server-side token storage works for v0.1; installation tokens are the known upgrade path.
- **Supabase project rename** — the connector exposes no rename operation; pending dashboard sign-in does not block v0.1.
- **G2/Capterra scraping** — rejected for terms and bot-protection risk; revisit with licensed data.
- **Multi-project accounts** — one project per user keeps billing and navigation simple for v0.1.

## What we couldn't check

- Full AI scan, block outputs, and the SSE animation stream — no AI, Firecrawl, or Serper keys (blocker B-002).
- Browser GitHub sign-in and the OAuth callback cookie path — needs the live Auth API.
- Real checkout, webhook replay against the provider, receipt email — no payment provider configured.
- Sentry error capture, PostHog events, Resend delivery — no keys.
- pgvector similarity RPC with a real embedding — embeddings are not generated anywhere yet.
- Realtime publication membership and deletion-cascade row counts — not queried against the live project in this pass.
- Keyboard-focus order and contrast ratios — browser checks covered layout and copy confirmation only.
- GitHub Actions run and Vercel deployment — branch not pushed; no Vercel project.

## Sources

Repository at commit `88d9b26`, working tree of 11 Dec 2026: `docs/09-MEMORY.md` (phase log, blockers B-001/B-002, live assertion notes), `docs/10-DECISIONS.md` (ADR-001–015), `docs/19-MODULAR-REPORTS.md` (architecture, limits, HTTP contracts), `docs/04-API-CONTRACTS.md`; gate output from `npm run typecheck`, `npm run lint`, `npm run build`, `npm test` (114 passed, 1 skipped); grep and row counts from the working tree; attached QA suite `tractiondiff_end_to_end_verification_qa_suite.md` (107 lines, 11,108 bytes).

**Source skew:** every "pass" above is either a static gate or the 2026-12-11 connector SQL assertions recorded in the memory log. No browser session, model call, or provider callback contributed to this report, so runtime behavior on the real happy path is unproven end to end.
