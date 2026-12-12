## Server actions

### `createProject(input)` — `app/app/new/actions.ts`

Input: `{ liveUrl?: string; githubRepo?: string; name?: string; pricePoint?: PricePoint }`
Rules: auth required; at least one of liveUrl/githubRepo; URL must pass `isPublicHttpUrl`; rate limit 3 scans per user per 24h (count `projects` rows).
Effect: insert project (`pending`), send `tractiondiff/scan.requested`, `redirect('/app/p/{id}')`.
Errors returned as `{ ok: false, error: 'INVALID_URL' | 'RATE_LIMITED' | 'UNAUTHENTICATED' }`.

### `setSignalStatus({ signalId, status })`

Auth + RLS enforced. Allowed transitions: `new → copied|replied|dismissed`, `copied → replied|dismissed`. Revalidates the project path.

### `regenerateReply({ signalId, tone })`

`tone` in `'peer' | 'blunt' | 'warm'`. Entitlement required. Max 10 regenerations per project per day. Returns the new draft without a page reload.

### `retryRadar({ projectId })`

Entitlement required. Sends `tractiondiff/radar.refresh`. Only allowed when the last radar run is older than 6 hours or failed.

### `joinWaitlist({ email })`

Public, no auth. Zod email, upsert into `waitlist`.

## Route handlers

### `GET /api/scan/status?projectId=`

Returns `{ status, step, warnings, clarityScore, signalCount }`. Cheap, no joins. Polled every 2s by `scan-progress.tsx`; stops polling on `ready` or `failed`.

### `POST /api/inngest`

Inngest serve handler. `export const maxDuration = 300` and `export const runtime = 'nodejs'` [15].

### `POST /api/webhooks/payments`

1. Read the raw body (do not parse first) and verify the provider signature.
2. Reject with 400 on a bad signature; never log the body on failure.
3. If `provider_event_id` exists in `payments`, return 200 immediately (idempotent replay).
4. Insert payment, upsert entitlement `validation_pass` for `(user_id, project_id)`.
5. `revalidatePath('/app/p/' + projectId)`, send the receipt, return 200 within 5s.

## Inngest events

| Event | Payload | Function | Concurrency |
| --- | --- | --- | --- |
| `tractiondiff/scan.requested` | `{ projectId, userId }` | `scanProject` | 3 per user, 10 global |
| `tractiondiff/radar.refresh` | `{ projectId, userId }` | `refreshRadar` | 2 per user |

Both functions use `idempotency: 'event.data.projectId'` within a 60-second window so a double-click cannot run two scans.

## External client contracts (`lib/clients/`)

```typescript
// github.ts
listRepos(token: string): Promise<RepoSummary[]>                 // sorted by pushed_at
fetchRepoContext(token: string, repo: string): Promise<{
  files: { path: string; content: string }[];                    // <= LIMITS.MAX_REPO_FILES
  readme: string | null;
  truncated: boolean;
}>

// firecrawl.ts
mapSite(url: string): Promise<string[]>                          // 1 credit
scrapePages(urls: string[]): Promise<{ url: string; markdown: string }[]> // 1 credit each
// Both throw FirecrawlQuotaError on 402/429 — callers degrade, never crash.

// serper.ts
searchRecent(query: string, site: string): Promise<SearchHit[]>  // adds tbs=qdr:w, num=10

// hn.ts
searchHN(query: string, sinceDays: number): Promise<SearchHit[]> // free Algolia endpoint

// payments.ts
buildCheckoutUrl(args: { userId: string; projectId: string; email: string }): string
verifyWebhook(rawBody: string, signature: string): WebhookEvent | null
```

`SearchHit` is normalised across providers: `{ platform, url, title, snippet, author?, publishedAt? }`. Normalise at the client boundary so the scoring prompt sees one shape.
# Modular report additions (2026-12-11)

The plural `/api/scans` endpoints supplement the original status endpoint. See [Modular reports](19-MODULAR-REPORTS.md) for request fields, SSE lifecycle, entitlement boundaries, regeneration limits, and catalog search. The new worker listens for `tractiondiff/scan.requested`.

