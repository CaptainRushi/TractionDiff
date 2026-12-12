# Modular report implementation

The report now has eleven independently validated sections. `lib/blocks/catalog.ts` defines their order, titles, free/paid status, animation kinds, and audit weights. `lib/ai/schemas.ts` defines every output contract. Existing projects and billing records remain compatible.

## Database and setup

For a new database, apply migrations `0001` through `0006` in order. For an existing TractionDiff database, apply only missing migrations. On 2026-12-11, all six were applied together as `tractiondiff_initial_schema` to the user-selected shared Supabase project `uycoabwenekhgfgjhrsg`, originally named markontop. Existing application tables were preserved. Do not replay the six scripts against that database.

Run `supabase/seed/tools-catalog.sql` to import the sixteen reference entries supplied with the architecture. The seed is idempotent. There is no supplied 2,000-record dataset; the UI reports the actual catalog count. Entries have no verified pricing date and link to vendors for confirmation. Import a curated dataset before advertising a larger catalog.

Public Supabase settings are configured in ignored `.env.local`. Runtime secrets must be supplied locally, never in chat. Follow `.env.example` and `npm run check:env`. The AI client currently uses Anthropic with `AI_PROVIDER_API_KEY`, `AI_EXTRACT_MODEL`, `AI_COPY_MODEL`, and `AI_CHEAP_MODEL`. Model aliases must contain provider-supported model IDs.

Serve the app and an Inngest worker, with `/api/inngest` registered. The worker needs `SUPABASE_SERVICE_ROLE_KEY` and AI credentials. Firecrawl enables website ingestion; Serper adds Reddit/X/IndieHackers search. Repository scanning and Hacker News search use existing clients. No Python sidecar or Headroom runtime dependency was added, per the user's preference.

## Storage and access

- `project_blocks` stores section status and timing metadata.
- `project_block_payloads` stores generated content. RLS permits owners to read sections 01 and 02 for free; sections 03–11 require an unexpired Validation Pass.
- `project_scan_context` retains secret-redacted, bounded evidence for regeneration. Browser roles have no access. Project deletion cascades to this context.
- `scan_telemetry` contains status messages and source identifiers, never premium report text.
- `block_regeneration_requests` atomically claims a request under a per-user advisory lock. The database enforces three requests per rolling day. This must match `LIMITS.BLOCK_REGENERATIONS_PER_DAY`.
- Existing copy/channel tables also require entitlement for reads. Radar RLS exposes one recent proof thread to free owners, all qualifying threads to paid owners, and no other user's threads.

`readReport` performs a second redaction and schema-validation pass before creating HTML or JSON. Entitlements are read from the ledger; client-supplied plan flags never grant access.

## Durable execution

`full-platform-scan.ts` listens for `tractiondiff/scan.requested`. It reads repo, website, and live response headers in parallel, then checkpoints each section independently. The old scan function remains in the repository for reference and is not registered with Inngest.

Individual model failures mark a section failed and preserve other sections. Failed regeneration keeps the previous payload and marks it partial. Both unreadable product sources fail the scan; an HTTP header probe alone is insufficient product evidence. Successful X-ray generation also refreshes product summary, buyer keywords, and the legacy feature rows used by radar.

Audit totals and verdicts are recalculated from the eight bounded pillar scores. Source references must match observed files or URLs. Original hero text comes from ingestion, not a model's reconstruction. Unknown observations are labelled; text scraping does not establish visual UI quality or full security posture.

Tools use deterministic stack/gap ranking. A pgvector RPC and optional vector reranking path exist, but the current scan does not generate query embeddings. Catalog vectors and an embedding provider are still needed to enable semantic matching.

## HTTP contracts

| Endpoint | Behavior |
| --- | --- |
| `POST /api/scans` | Authenticates, validates `{name?,liveUrl?,githubRepo?,pricePoint?}`, creates a project and queues work; returns 202 with `projectId` and `jobId`. Existing one-project-per-user rule remains. |
| `GET /api/scans/[projectId]/blocks` | Returns owned project status, redacted sections, entitlement flag and allowed recent radar cards. No private cache sharing. |
| `GET /api/scans/[projectId]/stream` | SSE `telemetry` and `terminal` events. Reconnects resume after `Last-Event-ID`; heartbeats keep the connection active. Each connection closes within 25 seconds and releases timers on abort/cancel. |
| `POST /api/scans/[projectId]/regenerate` | Accepts `{blockKey}`, claims an authorized request and queues a job. Returns 202 with `jobId` and `animation_ms: 240`. |
| `GET /api/tools/recommend` | Authenticated catalog search by `category`, `pricing`, `q`, `limit`, `offset`. Returns actual count and icons. Does not return stored embeddings. |

Mutation endpoints require same-origin requests. A new regeneration click creates a new intent; do not automatically retry POST after a transport failure. Worker execution is idempotent by request ID. Regeneration uses saved evidence; it does not fetch updated sources or imply that dependent sections were regenerated.

## UI and validation

`/app/p/[projectId]` renders progressive report sections when modular metadata exists, and preserves legacy report rendering otherwise. `/design-check/report` has labelled complete, locked, and scanning samples. Free samples remove premium payloads before they become client props. CSS motion uses the installed Tailwind utilities and respects reduced-motion preferences.

Run `npm test`, `npm run lint`, and `npm run build`. Run the opt-in public-source smoke test with `RUN_LIVE_SCANNER=1 npx vitest run scripts/smoke-sources.test.ts` (set the variable using the shell's syntax). `npm run verify:rls` needs local Supabase service credentials and checks signed-in users through the Auth API.

Live database assertions were also run through the connector using authenticated/anonymous roles and JWT claims. They covered owner writes, metadata visibility, free/paid/expired payload reads, cross-user isolation, anonymous denial, forged entitlement denial, and the regeneration cap. Fixtures were rolled back. This is distinct from a browser sign-in and a complete AI scan, which remain pending runtime credentials.
