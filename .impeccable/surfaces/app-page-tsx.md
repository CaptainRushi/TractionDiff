---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: ["app/pricing/page.tsx","app/login/page.tsx","app/app/page.tsx","app/app/new/page.tsx","app/app/p/[projectId]/page.tsx"]
---

# Surface Brief: TractionDiff Platform (Mobbin Visual System)

- **Scope:** Full-platform UI redesign across `/` (Persuade), `/pricing` (Persuade), `/login` (Operate), `/app` (Operate), `/app/new` (Operate), and `/app/p/[projectId]` (Operate).
- **Audience & Job:** Technical SaaS founders ("Shipped, Stuck") connecting a repo or live URL to inspect real features, rewrite landing copy, enforce channel guardrails, and respond to live buyer complaints.
- **Constraints:** Light-first surface with dark `#141414` marketing footer (preserving `.dark` tokens), zero invented testimonials/logos/metrics, server-side paywall redaction intact, no banned jargon words from `docs/05-AI-PROMPT-SPEC.md`.

## Direction contract

THESIS: Replace generic developer-starter cards with Mobbin's calm, high-contrast editorial showcase and tactile library-workspace precision—every output reads like a curated design artifact rather than a raw AI log.
OWN-WORLD: Pure white `#FFFFFF` primary canvas, `#141414` (`--neutral-100`) inverse pill actions and dark marketing footer, `#F5F5F5` (`--neutral-5`) and `6%–8%` neutral-alpha secondary/tertiary pill surfaces, hairline `1px` dividers (`rgba(64,64,64,0.08)`), `24px` card radii (`rounded-[24px]`), `9999px` pill buttons/chips/segmented controls, `#0070F3`/`#0084FF` focus rings, crisp `Geist` neo-grotesque display/UI typography (`650` semibold headlines with tight `-0.025em` tracking) paired strictly with `Geist Mono` for source refs and numeric scores.
STORY: Founders immediately recognize a sharp, calm research workspace: connect a repo or URL, watch the six-stage scan progress, inspect code-backed evidence and copy diffs in an interactive tabbed browser, and unlock full channel guardrails and buyer threads for a flat $29.
FIRST VIEWPORT: Sticky `68px` transparent-to-white top navigation bar (`TractionDiff` geometric mark, section links, `Log in`, solid black `#141414` pill CTA), centered `80px`/`60px` headline with inline rotating squircle proof badges, muted `20px` subtitle, dual `44px` pill CTAs, and an embedded `rounded-[20px]` interactive workspace preview displaying the `Product / Copy / Channels / Buyer Radar` browse layout.
FORM: Pinned visual system (`https://mobbin.com/`) applied across marketing (showcase editorial + bento grid + dark footer with interactive brand stage) and authenticated workspace (Mobbin-style top bar, centered pill search/filters, segmented toggles, hairline-bordered `24px` bento cards). `seed: none (pinned)` "https://mobbin.com/ create the platform ui design like this website , copy the full design of this and apply to this platform"
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
