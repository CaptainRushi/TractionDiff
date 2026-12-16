## ADR-001 — One Next.js application

**Status:** Accepted  
**Decision:** Use one Next.js App Router app rather than separate frontend/API services.  
**Reason:** Two-day delivery, one deployment, shared types and Server Components.  
**Trade-off:** Heavy jobs cannot execute in request handlers, so Inngest is mandatory.

## ADR-002 — Inngest for durable scans

**Status:** Accepted  
**Decision:** Each external/AI stage is an Inngest step.  
**Reason:** A scan can take 60–180 seconds and needs independent retries.  
**Trade-off:** Another operational dependency, but no queue or worker to host.

## ADR-003 — Supabase as auth and database

**Status:** Accepted  
**Decision:** Supabase GitHub OAuth and Postgres RLS.  
**Reason:** Fast setup and user-level isolation at the database boundary.  
**Trade-off:** The GitHub provider token must be captured and managed separately.

## ADR-004 — Store GitHub provider token temporarily

**Status:** Accepted with risk  
**Decision:** Store the current GitHub OAuth provider token in `user_integrations` so background jobs can read repos.  
**Reason:** The scan runs after the OAuth callback in an asynchronous job.  
**Controls:** Never send to client, never log, mark `needs_reauth` on 401, delete on account deletion, request minimum scopes. Move to GitHub App installation tokens after v0.1.  
**Trade-off:** Long-lived OAuth token storage is weaker than short-lived GitHub App tokens.

## ADR-005 — Structured model outputs only

**Status:** Accepted  
**Decision:** All model calls use Zod-backed `Output.object` or `Output.array`.  
**Reason:** Database writes require deterministic shape.  
**Trade-off:** Additional schema maintenance and occasional repair retries.

## ADR-006 — Server-side paywall redaction

**Status:** Accepted  
**Decision:** Unpaid users receive a redacted report DTO.  
**Reason:** CSS blur leaks paid content in HTML and network payloads.  
**Trade-off:** More DTO and rendering paths.

## ADR-007 — Payment abstraction

**Status:** Accepted  
**Decision:** Billing code targets a small `payments.ts` interface.  
**Reason:** Merchant availability differs by founder country. Lemon Squeezy, Paddle, Stripe or another provider can be selected without changing entitlements.  
**Trade-off:** The adapter supports only one one-time product in v0.1.

## ADR-008 — No direct G2/Capterra scraping

**Status:** Accepted  
**Decision:** Do not scrape those sites in v0.1.  
**Reason:** Bot protection, terms risk and two-day time limit.  
**Trade-off:** Competitor gap depth is reduced. Revisit using licensed data or user-supplied exports.

## ADR-009 — One project per user

**Status:** Accepted for v0.1  
**Decision:** The interface supports one active project.  
**Reason:** Removes project management, billing ambiguity and navigation work.  
**Trade-off:** Agencies and repeat founders are not served yet.

## ADR-010 — Source evidence required

**Status:** Accepted  
**Decision:** Every extracted feature requires `source_ref`; every radar signal requires `external_url`.  
**Reason:** Prevents hallucinated product features and fake leads.  
**Trade-off:** Some valid inferences are omitted.

## ADR-011 — Tailwind v4 CSS-first config

**Status:** Accepted
**Decision:** No `tailwind.config.ts`; Tailwind 4 is configured in `app/globals.css` with `@theme` tokens, via `@tailwindcss/turbopack`.
**Reason:** The installed Tailwind is v4, where the JS config file is legacy; `docs/02-REPO-STRUCTURE.md` lists it from a v3-era tree.
**Trade-off:** Anyone expecting the JS config must look in CSS instead.

## ADR-012 — Security hardening beyond the docs/03 migration text

**Status:** Accepted
**Decision:** Add three protections on top of the literal migrations: (1) `user_integrations.provider_token` is not selectable or updatable by `anon`/`authenticated`; the OAuth callback writes it through the `store_github_token` definer function; (2) `waitlist` has RLS plus an insert-only policy; (3) a root `proxy.ts` refreshes the Supabase session cookie, and auth cookies set `secure` in production.
**Reason:** RLS alone leaves a user's own token row reachable from the browser via PostgREST, `waitlist` holds emails, and without a refresh step sessions expire silently. These contradict `docs/12-SECURITY.md` otherwise.
**Trade-off:** `docs/03-DATA-MODEL.md` is no longer byte-identical to the migrations; the differences are marked in the SQL and here. A user can still overwrite their own token via the RPC (self-inflicted only; it cannot be read back).

## ADR-013 — Store the copy score breakdown

**Status:** Accepted
**Decision:** Add `copy_audits.score_breakdown jsonb` in migration `0004_copy_score_breakdown.sql`.
**Reason:** The Copy tab must show the per-component breakdown, and `docs/03-DATA-MODEL.md` has no column for it.
**Trade-off:** The data model is now four migrations instead of the documented three; run `0004` with the others.

## ADR-014 — Platform name: TractionDiff

**Status:** Accepted
**Decision:** The working product name is renamed to **TractionDiff**. User-facing spelling is one word with a capital T and a capital D; internal identifiers, package name and Inngest client id use lowercase `tractiondiff`; the Inngest event namespace is `tractiondiff/` (`tractiondiff/scan.requested`, `tractiondiff/radar.refresh`). The paid product is the "TractionDiff Validation Pass".
**Reason:** "Traction" describes the founder's goal; "Diff" describes the technical before-and-after output (the copy diff, the feature inventory diff). The old working name described neither.
**Trade-off:** Every repository reference, environment value and external provider dashboard (GitHub OAuth app, Vercel project, Inngest app, Sentry, PostHog, Resend sender, payment product) must be updated by hand.
**Unchanged:** Database enum values (for example `validation_pass`) keep their existing names, and the PostHog event names (`scan_started`, `scan_ready`, `paywall_viewed`, `checkout_started`, `paid`, `reply_copied`) are not renamed.
**Naming note:** ADR-011 in this document was already taken by the Tailwind v4 config decision, so the rename decision is recorded here as ADR-014. This ADR is the only place in the repository allowed to reference the old working name, and only to explain the rename.

## ADR-015 — Modular reports use separate payload RLS

**Status:** Accepted (2026-12-11)
**Decision:** Add eleven typed report sections with separate metadata and payload tables. Entitlements restrict premium payloads in PostgreSQL and are checked again before serialization. Retain existing billing and project tables. Use the installed animation utilities; add no runtime dependencies. Headroom remains guidance-only, as requested by the user.
**Reason:** Progressive updates must not expose paid content through Realtime, direct PostgREST reads, HTML, or JSON. Replacing the existing schema would break working authentication, billing, and radar flows.
**Trade-off:** The new schema requires migration `0006`. Tool matching initially uses rules over the supplied sixteen-entry seed; a licensed larger catalog and configured embeddings are required before claiming semantic matching over 2,000 tools. The user's selected database is the existing shared markontop project; its original tables remain intact.

## ADR-016 — Framer Motion for Mobbin UI transitions

**Status:** Accepted
**Decision:** Add `framer-motion` for the Mobbin landing showcase, segmented pill shared-layout spring (`layoutId`), inspector modal, live scan telemetry animations, and workspace progressive block reveals.
**Reason:** Shared-layout pill sliding, `AnimatePresence` modal transitions, and telemetry animation stages require interruptible spring and exit transitions that CSS alone cannot cleanly coordinate.
**Trade-off:** Adds a client-side animation dependency; mitigated by confining motion primitives to `transform` and `opacity` and honoring `prefers-reduced-motion`.

## ADR-017 — Clerk authentication with Supabase Third-Party Auth

**Status:** Accepted  
**Decision:** Replace Supabase Auth (`auth.users`, cookie sessions, Supabase GitHub OAuth) with `@clerk/nextjs` (`^7.15.0`) and `@clerk/ui` (`shadcn` theme) wired via Next.js 16 `proxy.ts` (`clerkMiddleware()`), `<ClerkProvider>`, `/login` & `/sign-up` catch-all routes, and Clerk's native Supabase Third-Party Auth integration (`auth.jwt()->>'sub'`). Migrate all `user_id` columns and RPC parameters from `uuid` to `text` in additive migration `0010_clerk_third_party_auth.sql`, and fetch GitHub OAuth tokens via `clerkClient().users.getUserOauthAccessToken(userId, 'github')`.  
**Reason:** Requested by owner; unifies session management, social OAuth (GitHub/Google/Email), and user lifecycle under Clerk while keeping Supabase PostgreSQL RLS (`public.request_user_id()`) as the data security boundary.  
**Trade-off:** Requires Clerk API keys (`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`), configuring Clerk as a Third-Party Auth provider in Supabase Auth settings, and running migration `0010` before authenticated production writes. Existing `payments.user_id` / `projects.user_id` UUID strings remain valid `text` values if preserved or reset in dev.

## ADR-018 — OpenRouter unified model routing (`@openrouter/ai-sdk-provider`)

**Status:** Accepted  
**Decision:** Install `@openrouter/ai-sdk-provider` and route all structured model generations (`AI_EXTRACT_MODEL`, `AI_COPY_MODEL`, `AI_CHEAP_MODEL`) and embeddings (`AI_EMBED_MODEL`) through OpenRouter with automatic per-tier fallback chains (`extraBody.models`) and real token + USD cost telemetry recorded in `scan_events`. Preserve backwards-compatible fallback if legacy `AI_PROVIDER_API_KEY` is configured.  
**Reason:** Avoids upstream provider single points of failure, unlocks per-call OpenRouter cost tracking for gross-margin measurement (`docs/15-COST-MODEL.md`), and pairs frontier synthesis (`anthropic/claude-3.7-sonnet`) with low-cost batch scoring (`google/gemini-2.5-flash`).  
**Trade-off:** Adds `@openrouter/ai-sdk-provider` to `package.json` and requires `OPENROUTER_API_KEY` in runtime environments.

## ADR-019 — Agent Reach bridge sidecar with serverless Vercel fallback

**Status:** Accepted  
**Decision:** Build an optional read-only Python FastAPI bridge (`services/agent-reach-bridge/`) wrapping `Panniantong/Agent-Reach`, paired with `lib/clients/agent-reach.ts` (`server-only`) and automatic multi-tier fallbacks (`Firecrawl -> Agent Reach -> Jina Reader` for web pages; `Agent Reach + HN Algolia + Serper.dev + Reddit public JSON` for live pain radar).  
**Reason:** Agent Reach requires a persistent Python CLI environment (`xreach`, `rdt-cli`, `agent-reach doctor`) unsuitable for Vercel Edge/Serverless functions. Separating it into an optional Bearer-authenticated sidecar unlocks richer X/Reddit/web scraping when hosted while guaranteeing zero errors when `AGENT_REACH_BRIDGE_URL` is unset on Vercel previews.  
**Trade-off:** Self-hosted deployment of `services/agent-reach-bridge/` is required to unlock cookie-backed X search beyond serverless HN Algolia, Reddit public `.json`, Jina Reader, and optional Serper/Firecrawl APIs.

## Future decision backlog

- Replace OAuth app with a GitHub App for short-lived installation tokens.
- Decide exact source-code retention window after real-user feedback.
- Choose whether recurring radar needs subscription billing or usage credits.
- Evaluate licensed competitor-review data.
- Evaluate row-level encryption for provider tokens.
- Decide whether Postgres alone remains sufficient above 1,000 scans/day.

## ADR-015 — Mobbin light monochrome design system and Framer Motion

**Status:** Accepted  
**Decision:** Adopt the measured Mobbin light monochrome design system (`#FFFFFF` canvas, `#141414` charcoal ink/actions, `#707070` secondary copy, `#ADADAD` metadata, `#4040400F` tonal surfaces, `1px` inset hairline rings, zero drop shadows) across all routes, install `framer-motion` for `0.15s–0.5s` `cubic-bezier(0, 0, 0.2, 1)` layout/state transitions with `useReducedMotion()`, and map a geometric sans fallback stack (`Plus Jakarta Sans`) to `--font-saans` until local `saans` `.woff2` files are supplied.  
**Reason:** Replaces dark-mode-first v0.1 styling with the v2 Mobbin-measured light editorial UI specification across all 12 intelligence blocks and supporting pages.  
**Trade-off:** Adds `framer-motion` as a runtime dependency and bridges v0.1 Supabase data through a typed adapter (`lib/design/v2-adapter.ts`) for v2 blocks whose API endpoints are not yet provisioned.
## ADR-020 — Specialized agents run in durable Inngest waves

**Status** Accepted on 2026-12-13.

**Decision** Collect product evidence before starting six specialized agents. Inngest checkpoints each agent in dependency order. The evaluator saves the first two free blocks. The competitor and tools critic run in parallel, followed by the strategist and scraper. The copywriter uses their findings. The existing report RPC persists and normalizes approved blocks, and existing RLS governs access.

**Providers** Reuse the existing `@openrouter/ai-sdk-provider` dependency and Agent Reach bridge. Split tool-driven discovery from tool-free structured synthesis. Verify evidence references before saving and permit one synthesis repair. Default to currently listed OpenRouter models with tool calling and structured output. [OpenRouter provider](https://github.com/OpenRouterTeam/ai-sdk-provider)

**Limits** The collector reserves two repository reads for the evaluator and up to three site reads for competitor research, within the 15-file and five-page scan caps. Agents share the per-platform search allowances across waves. OpenRouter usage is measured per model step. Completed wave costs and the running agent's own costs inform the $0.45 downgrade trigger. Parallel calls already in flight may finish. Store sanitized execution metadata for owners and surface active agents through the existing report stream.

**Migration** Apply `0012_ai_agents_orchestration.sql` after `0011_dev_regeneration_atomic.sql`. New RLS uses the existing Clerk-compatible JWT subject helper.

## ADR-021 — Paper Shaders (`@paper-design/shaders`) for LiquidMetalButton

**Status:** Accepted  
**Decision:** Install `@paper-design/shaders` to power `components/ui/liquid-metal-button.tsx` (`ShaderMount` + `liquidMetalFragmentShader`) for the hero primary scan CTA.  
**Reason:** Requested by owner; provides hardware-accelerated WebGL2 liquid-metal border shading with strict TypeScript types (`ShaderMount`).  
**Trade-off:** Adds `@paper-design/shaders` as a client runtime dependency with a dark pill fallback when WebGL2 is unavailable.

## ADR-022 — Hugeicons (`@hugeicons/react`, `@hugeicons/core-free-icons`) for BranchedMenu

**Status:** Accepted  
**Decision:** Install `@hugeicons/react` and `@hugeicons/core-free-icons` to support React Bits `<BranchedMenu />` (`components/ui/BranchedMenu.jsx`) across live scan/scrape and 12-block execution states.  
**Reason:** Requested by owner; `BranchedMenu` renders animated SVG branch paths alongside Hugeicons step icons.  
**Trade-off:** Adds Hugeicons client dependencies scoped to scan telemetry and branched step trees.

## ADR-023 — Astryx UI primitives and Hairline isometric scanning figure

**Status:** Accepted  
**Decision:** Install `@astryxdesign/core@0.7.24`, `@astryxdesign/theme-neutral@0.7.24`, `@astryxdesign/cli@0.7.24`, and `@stylexjs/stylex`, wire the Tailwind v4 cascade-layer order (`@layer reset, theme, base, astryx-base, astryx-theme, components, utilities`) in `app/globals.css`, and build the live scanning section (`ScanTelemetrySection`) with Astryx components (`Theme`, `Card`, `ClickableCard`, `Badge`, `StatusDot`, `Timer`, `ProgressBar`, `Grid`, `HStack`, `VStack`, `Heading`, `Text`, `Divider`) paired with a verified isometric Hairline scanner figure (`scanbed`) mounted on the `@lucasmarkes/hairline` kernel (`public/hairline/kernel.js` + `lib/hairline/scanbed.ts`).  
**Reason:** Owner requested Astryx components and a Hairline scanning animation for the scanning section while keeping existing Tailwind v4 / shadcn routes unaffected.  
**Trade-off:** Adds `@astryxdesign/*` and `@stylexjs/stylex` dependencies plus a self-contained Hairline SVG engine in `lib/hairline/` and `public/hairline/`.

## ADR-024 — Pure-Node report export (`pdf-lib` + `@pdf-lib/fontkit`)

**Status:** Accepted  
**Decision:** Install `pdf-lib` and `@pdf-lib/fontkit` with bundled static `.ttf` fonts (`Plus Jakarta Sans` and `JetBrains Mono` in `lib/export/fonts/`) to generate multi-page editorial + AI-agent-readable PDF report downloads server-side in `lib/export/pdf.ts` alongside Markdown and JSON formatters (`lib/export/markdown.ts`, `lib/export/json.ts`), always reading exclusively from the paywall-redacted `ReportSnapshot` DTO.  
**Reason:** Pure JavaScript with zero native Chromium/Puppeteer binaries ensures Vercel serverless compatibility while guaranteeing unpaid exports never leak locked blocks or buyer threads.  
**Trade-off:** Embeds static `.ttf` font subsets cached in module memory with deterministic Unicode/emoji sanitization (`sanitizeTextForPdf`) in `lib/export/sanitize.ts`.
