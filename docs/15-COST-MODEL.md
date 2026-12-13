## Cost objective

The original estimate of $0.08–$0.18 per full audit is plausible only with cheap model routing, strict input caps and batched radar scoring. Treat it as a target, not a guaranteed fact. Instrument actual tokens and provider charges from the first scan.

## Per-audit request budget

| Component | Hard cap | Cost treatment |
| --- | ---: | --- |
| GitHub REST | 1 tree + ≤15 file reads | No direct API charge; rate-limited |
| Firecrawl | 1 Map + ≤5 Scrape | 6 credits maximum |
| Serper | ≤6 queries × 10 results | Depends on plan |
| HN Algolia | ≤8 keyword requests | No direct charge at current public endpoint |
| Feature extraction model | 1 call | Frontier, largest input |
| Copy rewrite model | 1–2 calls | One homepage, optional README only if budget permits |
| Guardrail model | 1 call | Mid-tier |
| Intent scoring | 1 batched call, ≤40 hits | Cheap model |
| Reply generation | 1 batched call, ≤15 hits | Frontier |
| Resend | 1 audit email, optional receipt | Depends on plan |

## Firecrawl capacity

At six credits per full URL scan, a 1,000-credit free monthly allowance supports approximately **166 full five-page scans**, assuming no extra formats and no other Firecrawl usage. A URL-only scan with fewer pages consumes less. Current documented billing is one credit for Map and one per basic Scrape page [16].

## Token-control budget

| Prompt | Maximum source characters | Approximate input-token ceiling |
| --- | ---: | ---: |
| Feature extraction | 180,000 combined | 45,000–55,000 |
| Copy rewrite | 20,000 | 5,000–7,000 |
| Guardrails | 12,000 | 3,000–4,000 |
| Intent scoring | 40 snippets × 700 chars | 8,000–10,000 |
| Reply batch | 15 signals × 1,000 chars | 4,000–6,000 |

Character-to-token conversion varies. Log provider-reported usage when available rather than relying on estimates.

## Cost guard implementation

`lib/config/limits.ts`:

```typescript
export const LIMITS = {
  MAX_REPO_FILES: 15,
  MAX_FILE_CHARS: 40_000,
  MAX_REPO_CONTEXT_CHARS: 120_000,
  MAX_WEB_PAGES: 5,
  MAX_WEB_PAGE_CHARS: 20_000,
  MAX_WEB_CONTEXT_CHARS: 60_000,
  MAX_RADAR_KEYWORDS: 12,
  MAX_SEARCH_QUERIES: 6,
  MAX_SEARCH_HITS_FOR_SCORING: 40,
  MAX_RADAR_SIGNALS_STORED: 20,
  MAX_REPLY_DRAFTS: 15,
  MIN_INTENT_SCORE: 60,
  MAX_SCAN_SECONDS: 240,
  SCANS_PER_USER_PER_DAY: 3,
  RADAR_REFRESH_HOURS: 6,
  REPLY_REGENERATIONS_PER_DAY: 10,
} as const;
```

No agent may raise a limit without updating this file, the cost table and ADR log.

## Gross-margin measurement

Add these fields to `scan_events.detail` as JSON or create a later `usage_events` table:
- provider.
- operation.
- input tokens.
- output tokens.
- credits.
- estimated USD.
- model.
- request count.

For every completed audit:

```text
audit_cost =
  firecrawl_cost
  + serper_cost
  + model_extract_cost
  + model_copy_cost
  + model_guardrail_cost
  + model_intent_cost
  + model_reply_cost
  + email_cost
```

For the $29 pass:

```text
gross_margin_before_payment_fees =
  (29 - audit_cost) / 29
```

Do not advertise a 95%+ gross margin until at least 100 real audits establish the mean and p95 cost.

## OpenRouter routing & telemetry (`@openrouter/ai-sdk-provider`)

All LLM calls route through OpenRouter with automatic upstream fallback chains:
- `AI_EXTRACT_MODEL` (default `anthropic/claude-3.7-sonnet`, fallback `openai/gpt-4o`) — architectural X-ray & 100-pt audit.
- `AI_COPY_MODEL` (default `anthropic/claude-3.7-sonnet`, fallback `openai/gpt-4o`) — copy diff, competitor matrix, sample posts, peer replies.
- `AI_CHEAP_MODEL` (default `google/gemini-2.5-flash`, fallback `openai/gpt-4o-mini`) — 40-hit radar intent scoring, competitor filtering, adaptive intake.
- `AI_EMBED_MODEL` (default `openai/text-embedding-3-small`) — `tools_catalog` vector matching.

`lib/clients/ai.ts` records `input_tokens`, `output_tokens`, `total_tokens`, and OpenRouter-reported `cost_usd` (`providerMetadata.openrouter.usage.cost`) into `scan_events.detail` with zero prompt/source text logged.

## Web & Radar 3-tier cost control

- **Website reading (`lib/scanners/website.ts`):** `Firecrawl` (`LIMITS.MAX_WEB_PAGES`) -> `Agent Reach Bridge` (`$0` marginal API fee) -> direct `Jina Reader` HTTP (`$0`), so missing/rate-limited Firecrawl credits never stall URL-only scans.
- **Live buyer radar (`lib/scanners/radar.ts`):** `Agent Reach (X + Reddit)` + `HN Algolia` + optional `Serper.dev` -> serverless `Reddit Public JSON` + `HN Algolia` fallback when both bridge and Serper are unset.

## Spend alarms

- Warn internally when one scan exceeds $0.25 estimated cost.
- Disable optional README rewrite when projected cost exceeds $0.20.
- Stop search expansion when 15 signals already clear the threshold.
- Do not retry a completed paid model call merely because the database write failed; use the Inngest step result to retry only the write.
- Alert when Firecrawl monthly credits fall below 20%.
- Alert when scan p95 token usage is 25% above the prior seven-day baseline.
