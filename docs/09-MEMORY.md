> Kit build log only. Durable session memory lives in the DevMemory vault: `C:\Users\rushi\OneDrive\Documents\DevMemory\Memory\projects\TractionDiff-ProofGate.md` (read the vault's `AGENTS.md` first). Keep facts, not transcripts.

## Product identity

- Name: ProofGate.
- User: technical SaaS founders with a shipped product and little traction.
- Promise: understand the product, fix its message, identify channels to ignore, and surface current buyer complaints.
- Business model: free teaser → $29 one-time Validation Pass. $59/month is waitlist-only in v0.1.
- Human-in-the-loop: ProofGate never posts a reply.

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

## Current status

| Area | Status | Last verified | Notes |
| --- | --- | --- | --- |
| App bootstrap | Done (Phase 0) | 2026-12-09 | Next.js 16.5.1, shadcn, Supabase clients, `limits.ts`, `scripts/check-env.ts`, docs tree; typecheck/lint/build/test pass |
| Database/RLS | Not started | — | — |
| GitHub auth | Not started | — | — |
| Scanner | Not started | — | — |
| Copy audit | Not started | — | — |
| Guardrails | Not started | — | — |
| Radar | Not started | — | — |
| Payment | Not started | — | — |
| Email | Not started | — | — |
| Production | Not started | — | — |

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

None yet.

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

Run Phase 0 from `docs/07-PHASES-2DAY.md`.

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
