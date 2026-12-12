# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary persona — "Shipped, Stuck": solo technical SaaS founders (24–40) who shipped a product in the last 90 days, sit under 50 users and under $200 MRR, use Cursor or Claude Code daily, browse `r/SaaS`, IndieHackers, X, and Hacker News, and will pay $29 once after seeing real output rather than committing to a $59/mo subscription upfront.

Secondary persona — "Pre-Launch Builder": developers currently building a product who want demand proof before launch.

Explicit non-users: funded startups with marketing teams, agencies, or non-technical founders without a repo or URL.

## Product Purpose

TractionDiff turns a founder's GitHub repo and/or live SaaS URL into a concrete go-to-market plan and a feed of real buyer complaints from the past 7 days, with human-in-the-loop reply drafts.

## Positioning

Code-grounded GTM diagnostics: TractionDiff reads the actual repository (capped at 15 files) and live site (capped at 5 pages), separates real differentiators from boilerplate with exact `source_ref` citations, scores and rewrites hero copy without buzzwords, sets explicit spend guardrails, and surfaces real buyer threads from Reddit, X, Hacker News, and IndieHackers.

## Operating Context

- Sign in via GitHub OAuth (read-only repo access; never writes to repos).
- Submit a live URL, a `owner/name` GitHub repo, or both (`/app/new`).
- Wait 60–120 seconds with a six-stage live progress tracker (`/app/p/[projectId]`).
- Inspect a four-tab report (`Product`, `Copy`, `Channels`, `Buyer Radar`).
- Free tier shows feature inventory, 3 Micro-ICPs, Clarity Score + old copy, guardrail counts, and 3 teaser radar rows; $29 one-time Validation Pass unlocks the full rewrite, full guardrail matrix, and 15+ buyer threads with public reply + 3-line DM drafts.
- Human-in-the-loop rule: TractionDiff never auto-posts replies or spends ad budget; founders copy drafts and reply manually.

## Capabilities and Constraints

- Routes: `/` (landing + sample report), `/pricing` ($0 / $29 / $59 waitlist), `/login` (GitHub OAuth), `/app` (projects + account/data), `/app/new` (scan form), `/app/p/[projectId]` (progress + 4-tab report).
- Hard caps in `lib/config/limits.ts`: max 15 repo files, max 5 scraped pages, max 2 Serper queries per platform, max 20 radar signals stored, min intent score 60/100, 7-day radar window.
- Server-side paywall redaction: unpaid views never receive paid strings in the DOM or RSC payload.
- Jargon ban from `docs/05-AI-PROMPT-SPEC.md`: TractionDiff's own UI must never say "seamless", "AI-powered", "streamline", "all-in-one", "revolutionary", "cutting-edge", "next-gen", "leverage", "unlock", "elevate", "game-changing", "robust", "powerful", "effortless", "supercharge", "empower", "journey", or filler "platform"/"solution". (Note: existing paywall CTA copy "Unlock this report — $29" / pricing copy may use concrete product action verbs like "Get full report — $29" or preserve exact existing semantics cleanly.)
- One project per user in v0.1; $59/mo Copilot tier is waitlist-only.

## Brand Commitments

- Name: TractionDiff (preserve exact product identity; replace generic starter look with the user-pinned `https://mobbin.com/` visual design language across all routes, light-first with a dark footer on marketing and preserved `.dark` tokens).
- Typography rule from `docs/06-UI-SPEC.md`: clean neo-grotesque sans for UI/display (`Geist`), monospace (`Geist Mono`) reserved strictly for source refs, numeric scores, and technical metadata.
- Copy tone: plain-English, sceptical, concrete, zero fluff.

## Evidence on Hand

- Existing Next.js 16.5.1 + Tailwind v4 + shadcn/ui + Supabase + Inngest codebase across `app/` and `components/`.
- Concrete sample report data on `/` (clearly labelled `Sample data - not live results`, never presented as live).
- Real pricing ($0 Free scan, $29 Validation Pass one-time, $59/mo Copilot waitlist).
- Unimplemented / absent: no live user testimonials or customer logos; do not fabricate customers, logos, or live metrics.

## Product Principles

1. Evidence first: every claim links back to a file path, URL, score breakdown, or real thread.
2. Zero hype: plain English over buzzwords.
3. Human in the loop: drafts are copied and sent by the founder, never auto-posted.
4. Honest paywall: free value upfront, strict server-side redaction, one-time $29 unlock without dark patterns or fake scarcity.
5. Fast scanability: founders should read the Clarity Score, copy diff, go/no-go matrix, and top buyer leads in seconds.
