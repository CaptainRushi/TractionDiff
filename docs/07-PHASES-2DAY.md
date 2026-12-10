## Operating assumptions

- One experienced founder/developer using one primary coding agent.
- Two 12-hour build days, not two ordinary eight-hour days.
- The developer already has accounts for Supabase, Vercel, Inngest, Firecrawl, Serper, Resend, an LLM provider and a payment provider.
- Agents work sequentially on one branch unless a worktree plan is used. Do not have three agents edit the same app simultaneously.
- Every phase ends with a commit. Never let the agent carry an uncommitted 100-file diff into the next phase.

## Scope gates

| Gate | Deadline | Required outcome | If late |
| --- | --- | --- | --- |
| G1 Foundation | Day 1, 11:00 | Auth + DB + protected shell | Drop repo selector UI; use text input |
| G2 First scan | Day 1, 15:00 | URL or repo produces stored features | Make scan URL-only temporarily |
| G3 Core value | Day 1, 20:00 | Copy rewrite and report render | Drop competitor section completely |
| G4 Radar | Day 2, 13:00 | Five real signals from last 7 days | Ship HN + Reddit only |
| G5 Payment | Day 2, 17:00 | Test checkout grants entitlement | Use hosted payment link + manual grant for launch |
| G6 Deploy | Day 2, 21:00 | Production happy path passes | Freeze features; only fix blockers |

## Day 1 — Foundation and core audit

### Phase 0 — 08:00–09:00: Repository bootstrap

**Human tasks**
1. Create the GitHub repository.
2. Create accounts and collect keys.
3. Paste this document set into the specified files.
4. Install Node.js 20.9 or newer, which current Next.js requires [17].

**Agent prompt**

```prompt
Read AGENTS.md, docs/00-PRD.md, docs/01-ARCHITECTURE.md and docs/02-REPO-STRUCTURE.md completely.

Bootstrap the TractionDiff repository with the current stable Next.js App Router, TypeScript strict mode, Tailwind, ESLint and Turbopack. Use a src-less structure exactly matching docs/02-REPO-STRUCTURE.md. Install Supabase SSR/JS, Zod, Inngest v4, AI SDK, Octokit, Firecrawl client, Resend, Sentry, PostHog and the minimal shadcn components named in AGENTS.md.

Do not implement product features yet. Create:
1. the directory tree,
2. lib/config/limits.ts,
3. .env.example from docs/11-ENV-SETUP.md,
4. scripts for dev, build, typecheck, lint and test,
5. a minimal marketing page and protected /app placeholder,
6. the Supabase browser/server/admin clients.

Use the actual installed package types. Do not guess APIs. Run npm run typecheck, lint and build. Fix every error. Update docs/09-MEMORY.md and stop.
```

**Acceptance**
- `npm run build` passes.
- Marketing page loads.
- No actual key appears in Git history.
- Commit: `chore: bootstrap tractiondiff app and docs`.

### Phase 1 — 09:00–11:00: Database and GitHub auth

**Agent prompt**

```prompt
Read AGENTS.md and docs/03-DATA-MODEL.md. Implement Phase 1 only.

Create the three SQL migrations exactly as specified, with valid PostgreSQL syntax and RLS. Add generated TypeScript database types, but if remote type generation is unavailable, create a temporary clearly-labelled generated-style type file and record the command the human must run.

Implement Supabase GitHub OAuth with PKCE:
- login page,
- sign-in server action or route,
- app/auth/callback/route.ts with code exchange,
- secure provider_token capture into user_integrations,
- sign-out,
- protected /app layout.

Request only read:user and repo access needed by the product. The provider token must never be returned to the browser after callback. Add a /app/new skeleton form.

Add an integration test or executable verification script that proves an unauthenticated user cannot select projects and cannot select child records through RLS.

Run typecheck, lint and build. Update docs/09-MEMORY.md. Do not implement scanning.
```

**Human verification**
- Sign in on localhost.
- Confirm `user_integrations` row exists.
- Sign out and verify `/app` redirects to login.
- Commit: `feat: add database and github authentication`.

### Phase 2 — 11:00–15:00: Scanner pipeline

**Agent prompt**

```prompt
Read AGENTS.md and docs/01-ARCHITECTURE.md sections 2–6, docs/04-API-CONTRACTS.md and docs/05-AI-PROMPT-SPEC.md P1.

Implement the create-project flow and the Inngest scan pipeline through ai.extract only:
1. form validation,
2. project insert,
3. tractiondiff/scan.requested event,
4. Octokit repo tree selection and bounded content fetch,
5. Firecrawl map and scrape with graceful degradation,
6. untrusted-source wrapping,
7. FeatureInventorySchema,
8. generateText with Output.object({ schema }),
9. inserts into project_features and projects,
10. progress status updates and scan_events.

Hard limits must come from lib/config/limits.ts. Keep service-role access inside Inngest. Use one Inngest step per architecture step, with retries. Use Promise.allSettled for independent file/page reads. Never let one failed page fail the scan.

Build /app/new and the progress polling component. Stop the pipeline after features/ICPs are stored; mark it ready for now.

Create fixture-based unit tests for file selection, URL ranking, truncation and schema parsing. Run the pipeline against one real public repo or URL. Run typecheck, tests, lint and build. Update docs/09-MEMORY.md with real timing and warnings.
```

**Acceptance**
- A real input produces at least three source-backed feature rows.
- No feature row has an empty `source_ref`.
- Input caps are visible in logs.
- Commit: `feat: scan repo and site into feature inventory`.

### Phase 3 — 15:00–18:00: Copy audit and report

**Agent prompt**

```prompt
Read docs/05-AI-PROMPT-SPEC.md P2 and docs/06-UI-SPEC.md sections 5–6.

Extend the existing scan function with one durable ai.copy step. Implement CopyAuditSchema and its prompt exactly to spec. Derive original hero/subheadline from the homepage or README without another external request. Upsert copy_audits and projects.clarity_score.

Build the completed report shell and the Product and Copy tabs. Server Components by default. Every feature displays source_ref and confidence. The Copy tab shows the score breakdown, before/after and jargon flags. Copy buttons may be small client components.

Do not implement paywall redaction yet. Do not add new dependencies. Add tests for the clarity score sum and banned-term detection. Run typecheck, tests, lint and build. Update memory.
```

**Acceptance**
- Rewritten hero is ≤90 characters.
- Score components add exactly to the total.
- Report works on mobile width without horizontal overflow.
- Commit: `feat: add positioning audit and report`.

### Phase 4 — 18:00–20:00: Guardrails

**Agent prompt**

```prompt
Read docs/05-AI-PROMPT-SPEC.md P3 and docs/06-UI-SPEC.md Channels tab.

Add GuardrailSchema, prompt and one Inngest ai.guardrails step. Upsert channel_guardrails. Build the Channels tab with Go, Do Not Go, Spend Only When, Money Traps and Tool Stack sections.

Validate these business rules in code after model output:
- budget cap cannot exceed $500,
- paid acquisition must have a numeric prerequisite,
- each channel needs a concrete first action,
- generic channel names without a community/query pattern are rejected.

If validation fails, repair once; then save the valid subset and append a scan warning rather than failing the report. Run all checks and update memory.
```

**Commit:** `feat: add channel and spend guardrails`.

### Phase 5 — 20:00–22:00: Day 1 stabilisation

Do not add features. The agent fixes:
- build/type errors,
- scan status getting stuck,
- RLS mistakes,
- malformed model data,
- mobile report breaks.

Run the full happy path twice: URL-only and repo-only. Record p50 approximation and actual external-call counts. Back up the database migrations. Tag `day-1-core`.

## Day 2 — Radar, payment and production

### Phase 6 — 08:00–13:00: Live Buyer Radar

**Agent prompt**

```prompt
Read docs/01-ARCHITECTURE.md scan step 9, docs/04-API-CONTRACTS.md external clients, docs/05-AI-PROMPT-SPEC.md P4–P5, and docs/06-UI-SPEC.md Buyer Radar tab.

Implement:
1. Serper client with last-7-days filtering and site restriction,
2. free HN Algolia client,
3. query generation from stored radar_keywords using fixed templates,
4. normalisation into SearchHit,
5. canonical URL deduplication,
6. one batched intent-scoring call,
7. filtering at score >= 60,
8. one batched reply-drafting call for the top 15,
9. idempotent radar_signals upsert,
10. refresh-radar Inngest function and retry action,
11. Buyer Radar tab with filters, status actions, copy buttons and external links.

Never fabricate posts. Every displayed result must have an external_url returned by a search source. Do not display results older than seven days when published_at is known. If fewer than five qualify, display the honest count rather than lowering the threshold.

Add fixture tests for dedupe, score filtering, URL normalisation and status transitions. Manually open three resulting links and confirm the title/snippet match. Run all checks and update memory with the ratio candidate→qualified.
```

**Acceptance**
- Five or more genuine relevant signals for the dogfood project, or an honest low-signal state.
- No duplicate canonical URLs.
- All external links resolve at time of test.
- Commit: `feat: add buyer radar and reply drafts`.

### Phase 7 — 13:00–17:00: Paywall and billing

**Agent prompt**

```prompt
Read docs/03-DATA-MODEL.md billing migration, docs/04-API-CONTRACTS.md payment webhook and docs/06-UI-SPEC.md Paywall.

Implement a payment-provider adapter using the provider configured in env. Keep provider-specific code confined to lib/clients/payments.ts and the webhook verification branch.

Implement:
- checkout URL carrying user_id and project_id as trusted provider metadata,
- raw-body webhook signature verification,
- idempotent payments insert,
- validation_pass entitlement grant,
- server-side entitlement check,
- server-side report redaction,
- the $29 paywall card,
- receipt email,
- $59 Copilot waitlist form.

Critical security test: inspect the unauthorised report HTML and Next.js data payload. The rewritten copy, guardrails and signal snippets/replies must not appear anywhere. CSS blur alone is a failure.

Use test mode. Simulate duplicate webhook delivery and prove only one payment row exists. Run all checks and update memory.
```

**Acceptance**
- Test checkout grants access without a manual refresh.
- Duplicate webhook does not duplicate payment or entitlement.
- Hidden strings cannot be found in unpaid page source.
- Commit: `feat: add validation pass checkout and entitlements`.

### Phase 8 — 17:00–20:00: Email, analytics and error tracking

**Agent prompt**

```prompt
Implement only launch-essential operations:
- Resend "audit ready" email with a project link,
- payment receipt email,
- Sentry for server/client errors with secrets and source content scrubbed,
- PostHog events listed in docs/01-ARCHITECTURE.md,
- privacy-safe structured logs,
- rate limit of three scans per user per 24 hours,
- data deletion action that removes a project and all cascaded data.

Do not add a daily cron, PDF export, subscription billing, teams or social posting. Add an Account section explaining read-only GitHub access and deletion.

Run typecheck, tests, lint and build. Update memory.
```

**Commit:** `feat: add launch operations and data controls`.

### Phase 9 — 20:00–22:00: Production deploy and smoke test

1. Human creates the Vercel project and production environment variables.
2. Add the production URL to Supabase redirect allow-list and GitHub OAuth app.
3. Connect Inngest production and sync `/api/inngest`.
4. Configure the payment webhook URL and signing secret.
5. Verify Resend sender/domain.
6. Deploy.
7. Run `docs/14-LAUNCH-CHECKLIST.md`.
8. Fix blockers only.
9. Tag `v0.1.0`.

## Agent working model

Use one of these patterns:

**Safest:** one agent, one branch, phase-by-phase. Best for a two-day build because shared architecture changes constantly.

**Faster with worktrees:** after Phase 2 is merged, create:
- `worktree/ui-report` for report components.
- `worktree/radar` for clients and schemas.
- `worktree/billing` for provider adapter and tests.

Only one worktree edits `scan-project.ts`, `types.ts`, migrations or shared Zod schemas at a time. Merge in the order UI → radar → billing and run the whole suite after each merge.

## Stop conditions

Stop feature work immediately when any is true:
- Production deploy has not begun by Day 2 at 20:00.
- Auth, RLS or webhook signature verification is unproven.
- Scan failure rate exceeds 20% over five tests.
- Hidden paid data appears in unpaid HTML.
- External costs cannot be bounded by code.
- A model output is being trusted without Zod validation.
