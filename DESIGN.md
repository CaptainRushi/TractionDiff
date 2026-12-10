# TractionDiff Design System

User-supplied Evidence Console specification. Dark mode is the default. Foundation: background #09090B, card #111113, raised #18181B, border #27272A, foreground #FAFAFA, muted text #A1A1AA. Geist Sans for UI; Geist Mono for measurements and source references. White primary actions; green success, amber warnings, red jargon, blue information. Shell maximum 1280px; 16px mobile gutters; 32px desktop gutters.

## Source chips

[ FileCode2  app/api/billing/route.ts ]
[ Link2  acme.com/pricing             ]

- Pill, height 22px, padding `0 8px`, `font-mono text-xs`
- Border `1px var(--border)`, fill `var(--muted)`, text `var(--muted-foreground)`
- Leading icon 12px: `FileCode2` for repo, `Link2` for URL
- Long repo paths truncated in the **middle**: `app/…/route.ts`
- Hover: border and text → `--info`; URL chips open the thread in new tab; repo chips open the file on GitHub
- `aria-label` includes the full untruncated path

### 6.3 Score Ring (`components/shared/score-ring.tsx`)

**Client component.** Animation runs once per mount.

- SVG arc starting at 12 o'clock, drawn clockwise
- Track: 10% diameter stroke width, fill `--muted`
- Arc: same width, colour from `clarityBand(score)`, round caps
- Sizes: 40px (header badge), 96px (Copy tab hero), 160px (marketing sample)
- Centre: score in `font-mono tabular-nums font-semibold`, `/100` in `--subtle-foreground` at 40% size
- Animation: arc draws from 0 to final in 400ms `cubic-bezier(0.2, 0, 0, 1)`, number counts via `SplitFlapText` component
- Below (96px+): band label + "See breakdown" link → popover with five horizontal bars
- `aria-label="Clarity score 54 out of 100, Mixed"`

### 6.4 Intent Meter (`components/shared/intent-meter.tsx`)

Compact horizontal bar with gate marker.

Intent  ▕████████████▍──│──▏  82  Warm
                        ↑ gate at 60

- Track 80px × 6px, background `--muted`, radius full
- Fill colour from `intentBand(score)`, 240ms fill on mount
- Gate marker: 1px `--border` line at 60% position with a micro `▼` label "60"
- Score to the right in `font-mono tabular-nums text-sm`
- Label badge from `intentBand().label`, styled with `VerdictBadge`
- On "Hot" signals: `box-shadow: 0 0 8px var(--neon-green)/30%` on the fill bar only (from UIverse glow pattern)
- Tooltip on hover: top 2 rubric reasons from the scoring output

### 6.5 Verdict Badge (`components/shared/verdict-badge.tsx`)

import { cva, type VariantProps } from 'class-variance-authority';
const verdictBadge = cva(
  'inline-flex h-5 items-center gap-1 rounded-sm border px-1.5 font-mono text-xs font-medium',
  {
    variants: {
      tone: {
        neutral: 'border-border bg-muted text-muted-foreground',
        success: 'border-success/25 bg-success-tint text-success-text',
        warning: 'border-warning/25 bg-warning-tint text-warning-text',
        danger:  'border-danger/25  bg-danger-tint  text-danger-text',
        info:    'border-info/25    bg-info-tint    text-info-text',
      },
    },
    defaultVariants: { tone: 'neutral' },
  }
);

### 6.6 Platform Badge (`components/shared/platform-badge.tsx`)

Monochrome only. Never brand colours.

| Platform | 2-letter mark | Full label |
| --- | --- | --- |
| Reddit | RD | r/[subreddit] |
| Hacker News | HN | Hacker News |
| X | X · | X |
| IndieHackers | IH | IndieHackers |

Style: `font-mono text-xs font-semibold`, border `1px var(--border)`, fill `var(--muted)`, radius-sm, height 20px, padding `0 6px`.

### 6.7 Buttons (`components/ui/button.tsx`)

shadcn/ui restyled with tokens:

| Variant | Background | Text | Use |
| --- | --- | --- | --- |
| `default` | `--primary` | `--primary-foreground` | One primary CTA per view |
| `secondary` | `--secondary` | `--secondary-foreground` | Secondary actions |
| `outline` | transparent | `--foreground` | Toolbar, filters |
| `ghost` | transparent | `--muted-foreground` | Icon buttons, inline |
| `destructive` | `--danger` | white | Delete only |
| `unlock` | `--primary` | `--primary-foreground` | Paywall CTA, `Lock` icon left |
| `neon` | transparent | `--neon-green` | Hot signal "Open thread" only |

Sizes: `sm` 32px · `md` 36px · `lg` 44px · `icon` 36×36.
States: hover darken 10%, active Y+0.5px, disabled 40% opacity, loading shows `Loader2` spinning + locked width.
Labels: verb + object. Never "Submit", "Click here", "Go".

### 6.8 Cards

- Background: `var(--card)` `#111113`
- Border: `1px solid var(--border)`
- Radius: `radius-lg` (10px)
- Shadow: `var(--shadow-1)` default, `var(--shadow-2)` on hover
- Padding: 20px app / 32px marketing
- No glassmorphism, no backdrop-blur, no gradient fill

**Special: NeonCard** (radar signals with intent ≥ 90 only)
border: 1px solid var(--neon-green);
box-shadow: 0 0 12px color-mix(in srgb, var(--neon-green) 20%, transparent);
One neon card per loaded batch at most. If all five visible cards are "Hot", only the top-scored one gets the neon border. This keeps neon meaningful.

### 6.9 Tabs

Underline tabs. 44px tall. Inactive: `--muted-foreground`. Active: `--foreground` + 2px `--primary` underline that slides 160ms. Count chip next to radar label: `font-mono text-xs` in `--muted` pill. Tabs are links (`?tab=radar`) — every view is bookmark-shareable.

### 6.10 Scan Progress Stepper (`app/app/p/[projectId]/_components/scan-progress.tsx`)

**Client component, polls `/api/scan/status` every 2s.**

Six named stages (even though Inngest has nine internal steps):
1. Reading the product
2. Separating features from boilerplate
3. Rewriting the message
4. Building channel guardrails
5. Finding buyer complaints
6. Preparing your report

Each row: status icon 20px + label `body` + elapsed time (active row only, `font-mono text-xs --subtle-foreground`).

- Pending: icon `Circle`, text `--subtle-foreground`
- Active: icon `Loader2` (UIverse-style spinner, `--info` colour), text `--foreground`, row wrapped in a 1px `--border` card
- Done: icon `CircleCheck` with a 160ms scale(0.8→1) bounce, text `--muted-foreground`
- Warning inline under the relevant step: amber text, `TriangleAlert` 12px, truncated to one line

Below the list: "Usually 60–120 seconds. You can close this tab — we'll email you when it's ready."

### 6.11 Feature Card (Product tab)

┌───────────────────────────────────────────────────────┐
│ ◆ DIFFERENTIATOR                          85% conf.   │
│ Webhook replay with diff view                 [h4]    │
│ Debug integrations in minutes, not hours.  [outcome]  │
│  ▸ Technical detail (collapsed)                       │
│  [ FileCode2  src/lib/webhooks/replay.ts ] [chip]     │
└───────────────────────────────────────────────────────┘

Groups: `DIFFERENTIATORS · 4` → `MISSING GAPS · 2` → `TABLE-STAKES · 8` (collapsed by default).
Icons: `Diamond` (differentiator) · `CircleDashed` (gap) · `Box` (table-stakes). All from lucide-react.
Confidence < 60: `warning` badge "Low confidence" instead of %.
No feature without a Source Chip renders.

### 6.12 Micro-ICP Card

Three in a row desktop, snap carousel mobile. Contents: exact job title (h4), trigger (body-sm), hangouts (platform chips), budget (mono), search phrase (mono in muted code box + copy button). No avatars, no stock photos, no AI-generated personas.

### 6.13 Copy Diff (Copy tab — the centrepiece)

┌────── BEFORE ──────────────────┬────── AFTER ─────────────────────┐
│ The AI-powered all-in-one      │ Find out why trials don't        │
│ platform for seamless          │ convert — before next month's    │
│ insights.                      │ churn report.                    │
│                                │                                  │
│ [AI-powered] [all-in-one]      │ Angle: cost of inaction          │
│ [seamless]   ← jargon flags    │                        [Copy]    │
└────────────────────────────────┴──────────────────────────────────┘

- Two equal columns, 1px `--border` hairline separator, centred `ArrowRight` 24px in a `--muted` circle
- **Before column:** `--muted` background, `--muted-foreground` text. Jargon terms highlighted: `--danger-tint` background, 1px dotted `--danger` underline. Hover shows "why it fails → better phrase" tooltip
- **After column:** `--card` background, 3px left border in `--success`, `--foreground` text `body-lg`. "BEFORE" label uses `GlitchText` for 200ms on mount — brief, one cycle. "AFTER" label uses `BlurText` reveal
- Stacked on mobile with `ArrowDown` marker
- Each After block: `Copy` ghost button top-right, confirms with `Check` icon 1.5s
- Free state: After column is a `LockedBlock` at the same height

### 6.14 Guardrail Matrix (Channels tab)

Two columns: **Go here** (left) and **Not yet** (right). Built as cards, not a table.

**Go cards:** `ArrowUpRight` icon in `--success`, channel name h4 (must be specific: "r/SaaS — 'how do you get first users' threads"), why (body-sm), First Action in a `--muted` box, Success threshold in `font-mono text-sm`.

**Not-yet cards:** `Ban` icon in `--danger`, channel, "Why not now" (body-sm), "Reconsider when" in `font-mono`. Danger colour on the icon only — text stays neutral. No red backgrounds on this tab.

Below: Spend-only-when table, Money-traps list (compact, `--danger-text` for the trap cost), Tool-stack table.

### 6.15 Buyer Radar (Mobbin grid layout)

**Inspiration:** Mobbin's screenshot library — dense 2-column grid, everything scannable without opening individual items.

┌──────────────────────────────────────────────────────────────────┐
│ [RD r/SaaS] 2d ago · u/handle        Intent ▕██████│▍▏  82 Warm │
│ Why do my trials never convert to paid?               [Hot badge] │
│ "We get 40 trials/mo and maybe 2 pay. Mixpanel shows…"           │
│ Matched: trial-to-paid drop-off                                   │
│ ─────────────────────────────────────────────────────────────── │
│ [Open thread ↗]  [Copy reply]  [Copy DM]           [Dismiss ✕]  │
└──────────────────────────────────────────────────────────────────┘

- 2-column grid on lg+, 1-column mobile
- Compact default height ~120px; reply drafts expand inline below the card (not a modal)
- `NeonCard` border on intent ≥ 90 only (see 6.8)
- Filter bar: platform segmented control, intent threshold (60/75/90), status, sort — sticky under tab bar
- Count: `font-mono text-xs --subtle-foreground` "12 of 18 threads"
- Persistent notice, `--info-tint` strip above the grid: "TractionDiff never posts for you. Read the thread, edit the draft, reply yourself."
- Dismiss collapses to a single-line stub and moves to a "Dismissed" filter. Replied moves to "Replied."
- Status: `new → copied → replied → dismissed`. `Copied` badge appears instantly on `Copy` click.

Expanded reply panel (below card, not a modal):
- `--muted` background, `border-top 1px --border`
- Reply text in 15px, word count in `font-mono text-xs --subtle-foreground`
- DM below that, same treatment
- Two copy buttons, regenerate ghost button (uses REPLY_REGENERATIONS_PER_DAY limit)

### 6.16 Locked Block (`components/shared/locked-block.tsx`)

Replaces server-redacted content. **CSS blur over real text is forbidden.**

- Same height as the content it replaces (server sends `lockedSize: 'sm' | 'md' | 'lg'`)
- 1px dashed `--border`, `--muted` fill
- Centred `Lock` 16px `--subtle-foreground` + one line "Included in the Validation Pass"
- Decorative skeleton bars at 25% opacity for content shape
- No paid strings anywhere in the DOM for unpaid users

### 6.17 Paywall Card (`components/paywall-gate.tsx`)

Located in the right rail (lg+) or inline after the first locked copy diff.

┌──────────────────────────────────────────────┐
│ VALIDATION PASS                              │
│                                              │
│ Your buyers are already talking.             │  ← h3
│ See where.                                   │
│                                              │
│ ✓ Full landing-page rewrite                 │
│ ✓ Channel and spend guardrails              │
│ ✓ 15 current buyer threads with replies     │
│ ✓ One-time — no subscription               │
│                                              │
│ [🔒 Unlock this report — $29]               │  ← unlock button, full width
│                                              │
│   Secure checkout · Not charged if scan     │
│   fails · Delete your data any time         │
└──────────────────────────────────────────────┘

- `radius-xl`, border `1px --border`, padding 24px, shadow `--shadow-2`
- No timer, no fake strikethrough price, no "only X left"
- Price in `font-mono` 32px + "one-time" `--subtle-foreground`
- Trust line 12px `--subtle-foreground` below button

### 6.18 Empty and error states

Pattern: 20px icon in a 40px muted circle → h4 title → body-sm explanation (max 48ch) → one action. No illustrations, no mascots, no clipart.

| State | Heading | Body |
| --- | --- | --- |
| No sources | Add a URL, a GitHub repo, or both | Paste your live site URL or pick a repo |
| GitHub expired | GitHub stopped sharing access | Reconnect GitHub to scan your repo |
| URL blocked | That site blocked the page reader | Your report continued with the repo |
| Radar failed | Buyer search failed | Your audit is ready — retry search |
| Full scan failed | We could not read either source | You were not charged — edit sources |
| No signals above threshold | We found 3 threads that cleared the bar | We'd rather show 3 real ones than 20 weak ones |

### 6.19 Toasts (`sonner`)

Bottom-right desktop, top-centre mobile. For results of user actions only. Auto-dismiss 4s. Errors persist and include retry when possible.

"Reply copied to clipboard"       ← success
"Scan started"                    ← info
"Could not refresh radar"         ← danger, [Retry] button

No marketing nudges via toast.

### 6.20 Announcement bar

← [TextLoop marquee: "Free scan on any public SaaS · $29 one-time · No subscription · Human-only replies · 10 audits run today"] →

36px height, `--muted` background, `body-sm` text, `--subtle-foreground` colour. `TextLoop` from ReactBits at 40px/s. Dismissible per session (`localStorage`). Mobile: pauses on hover/touch.

---

## 7. Marketing Landing Page

### 7.1 Hero section (above the fold)

**Background:** `AnimatedMeshGradient` component in `components/animated/mesh-gradient.tsx` — a subtle GLSL mesh of `--mesh-a` purple and `--mesh-c` black, moving at 0.0003 speed, vertex-animated via WebGL or a CSS `conic-gradient` fallback. **This background exists only in this section.** Nowhere else in the app.

**Particles:** `Particles` from ReactBits — sparse, white, low-opacity (0.3), slow drift. No click burst.

**Layout (above fold at 360px minimum):**

  Overline: "FOR SAAS FOUNDERS STUCK AFTER SHIPPING"
  Headline: "Your code is done."      ← BlurText, word by word, 60ms stagger
            "Your distribution is not."
  Subheadline: 2 lines max, body-lg, --muted-foreground
  [Scan my SaaS free]  See a sample report →
  Trust: "Read-only scan. Nothing is posted. Delete your data any time."

- Headline: `display` token, weight 700, `text-balance`
- Both primary CTA and trust line visible without scrolling on a 360×640 phone
- Product shot: an HTML/CSS replica of a TractionDiff report card — not a screenshot of Figma, not a stock photo. The card shows the diff panel (before/after), one score ring, one radar card. Badge: "SAMPLE REPORT"

### 7.2 Three outputs strip

Three columns, each with a 20px lucide icon, h4 and one sentence. Below each sentence: a micro live component.

- "What you actually built" → a mini Source Chip example
- "What buyers should hear" → a mini Before/After single-line diff
- "Who is asking for it now" → a mini Intent Meter at 82

### 7.3 Sample report section

Full-width tabbed preview (Product / Copy / Channels / Buyer Radar) with clearly labelled sample data. **Every sample card has a `SAMPLE` badge in `--warning-tint`.** Never present fictional data as live results.

### 7.4 How it works

A horizontal timeline with the **Gate Line** visual motif: a 1px `--border` line, four numbered nodes (`Connect → Scan → Fix the message → Reply to buyers`), small label below each. Desktop: horizontal, mobile: vertical.

### 7.5 Pricing

Three cards. `$29` card has `--primary` border (ink in light, white in dark) and "Most founders start here" `--success-text` label. `$59` card has outline border, `Join waitlist` button (not a disabled primary). Free card has `--muted` border.

### 7.6 Footer

4 columns: Product (How it works, Pricing, Sample report), Resources (Docs, AGENTS.md link, GitHub), Legal (Privacy, Terms, Data deletion), Contact (email). Bottom line: "Built by a founder who hit zero users too." No social media links in v0.1.

---

## 8. Accessibility

**Target: WCAG 2.2 AA.**

- Every interactive element keyboard-accessible in document order
- Tabs: roving tabindex with arrow keys, `Esc` closes popovers, focus returns to trigger
- Minimum 4.5:1 contrast for body text, 3:1 for large text and icons carrying meaning
- `--subtle-foreground` (#71717A) only on `--card` or `--background`, never on `--muted`
- Verdict colour always has a text label or icon (never colour alone)
- Score Ring, Intent Meter: `role="img"` + `aria-label` with numeric value and band label
- Scan progress: `aria-live="polite"` for step changes, `aria-live="assertive"` on completion
- Copy buttons: announce "Reply copied to clipboard" via the live region
- Locked blocks: `aria-label="Locked. Included in the Validation Pass."`
- NeonCard glow: decorative only, not used to convey meaning, `aria-hidden` on the glow element
- AnimatedMeshGradient: `aria-hidden="true"`, `prefers-reduced-motion` stops it
- Minimum touch target 44×44px on mobile (ghost icon buttons use padding to expand hit area)
- Text scales to 200% without horizontal scroll

---

## 9. Motion

| Token | Duration | Easing |
| --- | --- | --- |
| `instant` | 100ms | ease-out |
| `fast` | 160ms | cubic-bezier(0.2, 0, 0, 1) |
| `base` | 240ms | cubic-bezier(0.2, 0, 0, 1) |
| `slow` | 400ms | cubic-bezier(0.2, 0, 0, 1) |

**Three signature animation moments (the entire animation budget outside the marketing hero):**

1. **Score ring draw:** arc draws 0 → score over 400ms, number counts via SplitFlapText. Runs once per page load.
2. **Scan step completes:** `CircleCheck` icon scales 0.8→1 over 160ms. Next row's text fades from `--subtle-foreground` to `--foreground` over 240ms.
3. **Paid unlock:** After column fades in (opacity 0→1, 240ms) on entitlement grant after payment.

**`prefers-reduced-motion: reduce`:** all durations collapse to 1ms. Final states render immediately. AnimatedMeshGradient freezes.

---

## 10. Iconography

Library: `lucide-react` (included with shadcn). Stroke width `1.75`. Size 14px inline, 16px default, 20px empty states. `currentColor`.

| Concept | Icon |
| --- | --- |
| Source / evidence (repo) | `FileCode2` |
| Source / evidence (URL) | `Link2` |
| Differentiator | `Diamond` |
| Table-stakes | `Box` |
| Missing gap | `CircleDashed` |
| Go channel | `ArrowUpRight` |
| Dead zone | `Ban` |
| Money trap | `CircleDollarSign` |
| Spend rule | `Scale` |
| Buyer Radar | `Radio` |
| Copy action | `Copy` → `Check` (1.5s) |
| Open external thread | `ExternalLink` |
| Dismiss | `X` |
| Locked | `Lock` |
| Warning | `TriangleAlert` |
| Scan step done | `CircleCheck` |
| Scan step active | `Loader2` (spinning) |
| Scan step pending | `Circle` |
| Theme toggle | `Sun` / `Moon` |

**Never use:** `Sparkles`, `Wand2`, `Bot`, `Brain`, `Rocket`, `Stars`, `Zap`. These signal "generic AI wrapper."

---

## 11. File and Component Map

| Component | Path | Client? |
| --- | --- | --- |
| Logo | `components/shared/logo.tsx` | No |
| Source Chip | `components/shared/source-chip.tsx` | No (tooltip wrapper yes) |
| Score Ring | `components/shared/score-ring.tsx` | Yes |
| Intent Meter | `components/shared/intent-meter.tsx` | No |
| Verdict Badge | `components/shared/verdict-badge.tsx` | No |
| Platform Badge | `components/shared/platform-badge.tsx` | No |
| Locked Block | `components/shared/locked-block.tsx` | No |
| Copy Button | `components/shared/copy-button.tsx` | Yes |
| Empty State | `components/shared/empty-state.tsx` | No |
| Score band helper | `lib/design/score.ts` | No |
| Z-index map | `lib/design/z.ts` | No |
| Announcement Bar | `components/shared/announcement-bar.tsx` | Yes |
| Animated: BlurText | `components/animated/blur-text.tsx` | Yes |
| Animated: SplitFlapText | `components/animated/split-flap-text.tsx` | Yes |
| Animated: TextLoop | `components/animated/text-loop.tsx` | Yes |
| Animated: GlitchText | `components/animated/glitch-text.tsx` | Yes |
| Animated: MeshGradient | `components/animated/mesh-gradient.tsx` | Yes |
| Animated: Particles | `components/animated/particles.tsx` | Yes |
| Scan Stepper | `app/app/p/[projectId]/_components/scan-progress.tsx` | Yes |
| Feature Cards | `app/app/p/[projectId]/_components/feature-inventory.tsx` | No |
| ICP Cards | `app/app/p/[projectId]/_components/icp-cards.tsx` | No |
| Copy Diff | `app/app/p/[projectId]/_components/copy-diff.tsx` | No |
| Guardrail Matrix | `app/app/p/[projectId]/_components/guardrail-matrix.tsx` | No |
| Radar List | `app/app/p/[projectId]/_components/radar-list.tsx` | Yes |
| Radar Card | `app/app/p/[projectId]/_components/radar-card.tsx` | Yes |
| Reply Panel | `app/app/p/[projectId]/_components/reply-panel.tsx` | Yes |
| Paywall Card | `app/app/p/[projectId]/_components/paywall-gate.tsx` | No |

---

## 12. CSS Architecture

### 12.1 `app/globals.css` structure

@import "tailwindcss";
@import "tw-animate-css";

@custom-variant dark (&:is(.dark *));

:root { /* dark tokens — dark is default */ }
.light { /* light overrides */ }

@theme inline {
  --font-sans: var(--font-geist-sans);
  --font-mono: var(--font-geist-mono);
  --color-background: var(--background);
  /* … map every token to Tailwind's colour system … */
  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 10px;
  --radius-xl: 14px;
  --radius-full: 9999px;
  --shadow-elev-1: var(--shadow-1);
  --shadow-elev-2: var(--shadow-2);
  --shadow-elev-3: var(--shadow-3);
}

@layer base {
  • { @apply border-border outline-ring/50; }
  body { @apply bg-background text-foreground; font-feature-settings: "ss01","cv11"; }
  h1, h2, h3, h4 { text-wrap: balance; }
  p { text-wrap: pretty; }
  .num { font-variant-numeric: tabular-nums; }
}

@media (prefers-reduced-motion: reduce) {
  , ::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}

### 12.2 Z-index (`lib/design/z.ts`)

export const Z = {
  base: 0,
  stickyTabs: 20,
  topBar: 30,
  dropdown: 40,
  overlay: 50,
  dialog: 60,
  toast: 70,
} as const;

Never use ad-hoc `z-[999]`.

---

## 13. Microcopy Rules

**Banned words in UI copy (not in user content):**
seamless · AI-powered · streamline · all-in-one · revolutionary · cutting-edge · next-gen · leverage · elevate · game-changing · robust · powerful · effortless · supercharge · empower · journey · magic · leads (use "buyer threads") · hack · unlock (allowed only on the paywall button text).

**Standard strings:**

| Context | Use | Never |
| --- | --- | --- |
| Primary CTA marketing | Scan my SaaS free | Get started |
| Scan form submit | Analyse my product | Submit |
| Radar tab headline | People asking for what you built, this week | Hot leads! |
| Paywall CTA | Unlock this report — $29 | Upgrade now |
| Low signals | We found 3 threads that cleared the bar | No results |
| Deleted | Project deleted. Your source data is gone. | Success! |
| Generic error | Something broke on our side. Your scan is saved — try again in a minute. | Oops! |
| Email sign-off | TractionDiff | The TractionDiff Team |

---

## 14. Responsive Checklist

| Element | lg (1024+) | md (768–1023) | sm/mobile (< 768) |
| --- | --- | --- | --- |
| Radar grid | 2 columns | 2 columns compact | 1 column |
| Copy Diff | Side by side | Side by side | Stacked, Before collapsed |
| Feature cards | 2-col grid | 2-col | 1-col |
| ICP cards | 3 across | 3 compact | Snap carousel 88% |
| Right rail | Visible | Hidden, paywall inline | Hidden, paywall inline |
| Tabs | Full label + count | Full label | Scroll, active tab centred |
| Hero product shot | Right column | Below CTA | Below CTA, 100% wide |
| Scan stepper | Centred 480px | Centred | Full width 16px padding |

Mesh gradient hero background: visible on all sizes, never cropped to hide it at mobile.
Touch targets ≥ 44×44px below 768px.

---

## 15. Agents: Rules for Every UI Change

### Must do

1. Use token classes (`bg-card`, `text-muted-foreground`, `border-success/25`) — never raw hex, never `bg-green-600`, never `style={{ color: '#...' }}` except the Score Ring SVG arc stroke.
2. Build from components in Section 6 before creating new ones. New shared components get an entry in this file.
3. Place a Source Chip on every claim, every feature card, every radar card.
4. Ship loading, empty, error and locked states with every data component.
5. Verify 360px mobile and dark mode (the default theme) before declaring a task done.
6. Add `tabular-nums` to every number that updates.
7. Wrap untrusted source content with `aria-hidden` or `<span>` isolation so screen readers do not announce internal pipeline data.
8. For animated components from ReactBits: copy the component source into `components/animated/` rather than adding a heavy npm dependency. Keep the import side lean.

### Must not do

1. Gradients on cards, glassmorphism, backdrop-blur, animated gradient borders, neon text (neon border on `NeonCard` is the only neon permitted).
2. `Sparkles`, `Wand2`, `Bot`, `Brain`, `Rocket` icons.
3. Chat-bubble layout for any AI output. Output is a report panel.
4. CSS blur over real paid text in the DOM.
5. More than one `variant="default"` button in the same viewport.
6. Countdown timers, fake scarcity, strikethrough fake prices.
7. Fake sample data presented without a `SAMPLE` badge.
8. Modals for content; use inline expansion or a dedicated page. Dialogs only for destructive confirm and payment redirect notice.
9. The mesh gradient background outside the marketing hero section.
10. The NeonCard style on more than one card in a visible batch.
11. Any code path that calls a social-platform API to post, like, follow or interact.

---

## 16. Design QA Checklist

Run before merging any UI change:

- [ ] Token audit: `grep -RE "#[0-9a-fA-F]{6}|bg-(red|green|blue|amber|emerald|yellow)-[0-9]" app components` returns nothing outside `globals.css` and `logo.tsx`
- [ ] No raw hex in any `className` or `style` prop outside the Score Ring SVG fill
- [ ] Dark mode renders correctly at 360px (the default theme)
- [ ] Light mode renders correctly at 1440px
- [ ] Both themes reviewed; no white flash on route change in dark mode
- [ ] Every data component has a skeleton, empty and error state
- [ ] No paid text in unpaid page source (`curl` the RSC payload and grep)
- [ ] Keyboard-only navigation passes for the changed flow
- [ ] Contrast ≥ 4.5:1 for any new colour pairing
- [ ] Every claim shows at least one Source Chip
- [ ] Animated components: `prefers-reduced-motion` test passes (disable in OS and reload)
- [ ] NeonCard visible on at most one card per rendered batch
- [ ] MeshGradient appears only on the marketing hero
- [ ] Only one `variant="default"` button per viewport at any breakpoint
- [ ] Copy passes the banned-word list in Section 13
- [ ] Lucide banned icon list checked
- [ ] `npm run typecheck && npm run lint && npm run build` exits 0
- [ ] Lighthouse accessibility ≥ 95 on landing, login and report
