---
name: TractionDiff
description: Mobbin-inspired high-contrast editorial showcase and research-library workspace for technical SaaS founders.
colors:
  primary: "#141414"
  primary-foreground: "#ffffff"
  neutral-bg: "#ffffff"
  surface-subtle: "#f5f5f5"
  surface-secondary: "rgba(64, 64, 64, 0.06)"
  surface-accent: "rgba(64, 64, 64, 0.08)"
  surface-hover: "rgba(64, 64, 64, 0.12)"
  text-primary: "#141414"
  text-muted: "#666666"
  border-hairline: "rgba(64, 64, 64, 0.08)"
  border-strong: "rgba(64, 64, 64, 0.16)"
  brand-blue: "#006eff"
  focus-ring: "rgba(0, 132, 255, 0.5)"
  success-text: "#166534"
  success-tint: "#ecfdf3"
  warning-text: "#92400e"
  warning-tint: "#fffbeb"
  danger-text: "#b42318"
  danger-tint: "#fef3f2"
  dark-bg: "#141414"
  dark-card: "#1f1f1f"
  dark-muted-text: "#adadad"
typography:
  display:
    fontFamily: "var(--font-geist-sans), ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "clamp(2.75rem, 6.2vw, 5rem)"
    fontWeight: 650
    lineHeight: 1
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "var(--font-geist-sans), ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "clamp(2rem, 3.5vw, 2.75rem)"
    fontWeight: 650
    lineHeight: 1.08
    letterSpacing: "-0.02em"
  title:
    fontFamily: "var(--font-geist-sans), ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 650
    lineHeight: 1.25
    letterSpacing: "-0.015em"
  body:
    fontFamily: "var(--font-geist-sans), ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 450
    lineHeight: 1.5
    letterSpacing: "0em"
  label:
    fontFamily: "var(--font-geist-mono), ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.33
    letterSpacing: "0.02em"
  stage:
    fontFamily: "var(--font-geist-sans), ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "clamp(2.5rem, 9.5vw, 8.75rem)"
    fontWeight: 600
    lineHeight: 0.88
    letterSpacing: "-0.04em"
rounded:
  sm: "0.5rem"
  md: "0.75rem"
  lg: "1rem"
  card: "24px"
  pill: "9999px"
spacing:
  sm: "0.5rem"
  md: "1rem"
  lg: "1.5rem"
  xl: "3rem"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "44px"
  button-secondary:
    backgroundColor: "{colors.surface-accent}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "44px"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "40px"
  card-default:
    backgroundColor: "{colors.neutral-bg}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.card}"
    padding: "24px"
  input-pill:
    backgroundColor: "{colors.surface-secondary}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.pill}"
    padding: "8px 16px"
    height: "44px"
---

# Design System: TractionDiff

## Overview

**Creative North Star: "The Curated GTM Library"**

TractionDiff adapts Mobbin's calm, high-contrast editorial showcase and research-library workspace to technical go-to-market diagnostics. Pure white `#FFFFFF` primary canvases and `#F5F5F5` neutral tonal surfaces keep the focus on code evidence, copy diffs, and live buyer complaints rather than decorative chrome. Marketing pages transition cleanly into a `#141414` dark footer anchored by an interactive full-width letter stage.

Every control uses explicit geometry: `9999px` pill buttons, search inputs, segmented toggles, and filter chips sit inside `24px`-rounded cards bordered by hairline `1px` dividers (`rgba(64, 64, 64, 0.08)`). Typography relies on Geist Sans (`650` semibold display headlines with tight `-0.025em` tracking) and restricts Geist Mono strictly to source paths, numeric scores, and technical metadata.

**Key Characteristics:**
- Light-first primary surface (`#ffffff`) paired with `#141414` inverse pill CTAs and a `#141414` dark footer.
- Full-pill interactive controls (`9999px`) contrasted against generous `24px` bento card radii.
- Hairline-only resting elevation (`1px` borders or `#f5f5f5` tonal contrast) with shadow reserved for elevated workspace showcase frames.
- Strict separation of prose (`Geist Sans`) and machine evidence (`Geist Mono` with `tabular-nums`).

## Colors

A monochrome neutral spine carries 90%+ of every viewport, leaving blue (`#006eff` / focus ring) and semantic status tints strictly for interaction, focus, and diagnostic outcomes.

### Primary
- **Obsidian Ink** (`#141414`): Primary pill buttons, active workspace tabs, high-contrast headings, and the dark marketing footer ground.
- **Signal Blue** (`#006eff`): Hero squircle highlight and focus-visible halo (`rgba(0, 132, 255, 0.5)`).

### Neutral
- **Pure Canvas** (`#ffffff`): Primary background and elevated card surface.
- **Soft Neutral** (`#f5f5f5`): Secondary card grounds, full-bleed alternating marketing sections, and workspace preview wells.
- **Alpha Secondary** (`rgba(64, 64, 64, 0.06)`): Pill input fills and subtle badges.
- **Alpha Accent** (`rgba(64, 64, 64, 0.08)`): Secondary pill buttons, segmented control tracks, and progress tracks.
- **Muted Slate** (`#666666`): Secondary descriptions and metadata, tuned to clear 4.5:1 contrast on both `#ffffff` and `#f5f5f5`.
- **Hairline Divider** (`rgba(64, 64, 64, 0.08)`): Card borders, section rules, and list dividers.

### Named Rules
**The Monochrome Spine Rule.** Never apply decorative gradients or multi-color card accents. Semantic green (`#166534` on `#ecfdf3`), amber (`#92400e` on `#fffbeb`), and red (`#b42318` on `#fef3f2`) appear only for scan status, Go/No-Go channels, and jargon flags.

## Typography

**Display & UI Font:** `Geist` (`--font-geist-sans`, fallback `ui-sans-serif, system-ui, sans-serif`)
**Evidence / Mono Font:** `Geist Mono` (`--font-geist-mono`, fallback `ui-monospace, Menlo, monospace`)

**Character:** Swiss neo-grotesque clarity with tight, confident display tracking (`-0.025em`) and `tabular-nums` alignment across Clarity Scores, confidence percentages, and timestamps.

### Hierarchy
- **Display** (650 weight, `clamp(2.75rem, 6.2vw, 5rem)`, line-height `1`): Marketing hero headlines only.
- **Headline** (650 weight, `clamp(2rem, 3.5vw, 2.75rem)`, line-height `1.08`): Section headers and pricing titles.
- **Title** (650 weight, `1.5rem`, line-height `1.25`): Authenticated workspace page headings (`/app`, `/app/new`, report header).
- **Body** (450 weight, `0.875rem–1rem`, line-height `1.5`): Descriptions, FAQ answers, and copy diffs; prose columns cap at `72ch`.
- **Label / Evidence** (`Geist Mono`, 600 weight, `0.75rem`): `source_ref` paths, intent scores, budget caps, and timestamps.

### Named Rules
**The Monospace Evidence Rule.** Reserve `Geist Mono` strictly for file paths, URLs, numeric scores, and rule caps; never use monospace for marketing headlines or narrative prose.

## Layout

Marketing pages span up to `1440px` (`1180px` on `/pricing`) with `16px–32px` responsive horizontal padding and generous vertical section rhythm (`py-20 sm:py-28`). The authenticated workspace (`/app/*`) constrains content to `1280px` beneath a sticky `68px` top header (`backdrop-blur-md`) so tables, 2–3 column card grids, and long copy diffs scan cleanly without eye travel.

## Elevation & Depth

Surfaces rely on hairline borders (`1px solid rgba(64, 64, 64, 0.08)`) and `#ffffff` vs `#f5f5f5` tonal contrast at rest. Only elevated preview frames (`.mobbin-frame-elevated`: `box-shadow: 0 12px 48px rgba(0, 0, 0, 0.06)`) cast a soft ambient shadow.

### Named Rules
**The Single-Boundary Elevation Rule.** Declare elevation once per surface—either a hairline border or a soft shadow, never a heavy border combined with a wide drop shadow.

## Shapes

Every primary container (`Card`, bento tiles, workspace preview frame) uses `24px` (`1.5rem`) corner radii (`20px` for compact nested subcards). Every interactive control (`Button`, `Badge`, `Input`, `TabsTrigger`, `select`) uses full-pill `9999px` geometry, while inline headline proof badges use `28%` squircle radii.

## Components

Controls mirror Mobbin's tactile minimalism with clear hover shifts and `4px` blue focus rings (`rgba(0, 132, 255, 0.5)`).

### Buttons
- **Shape:** Full pill (`9999px`).
- **Primary:** Solid `#141414` fill with `#ffffff` text (`h-11 px-5` for `lg`, `h-10 px-4` default), transitions to `#262626` on hover.
- **Secondary / Ghost:** `rgba(64, 64, 64, 0.08)` fill (`hover:rgba(64, 64, 64, 0.12)`) or transparent ghost with `rgba(64, 64, 64, 0.06)` hover tint.

### Chips & Badges
- **Style:** Full-pill (`9999px`), `h-6 px-2.5 text-xs font-semibold`.
- **Variants:** Solid `#141414` for status/scores, `rgba(64, 64, 64, 0.08)` for categories, and semantic status tints for Go/No-Go/Jargon flags.

### Cards / Containers
- **Corner Style:** `24px` outer radius (`20px` inner subcards).
- **Background:** `#ffffff` or `#f5f5f5` (`bg-muted/40`).
- **Border:** `1px solid rgba(64, 64, 64, 0.08)`.
- **Internal Padding:** `24px` (`--card-spacing`).

### Inputs / Fields
- **Style:** Full-pill (`9999px`) for single-line inputs and selects (`h-11`, `rgba(64, 64, 64, 0.06)` fill); `16px` radius for multi-line textareas.
- **Focus:** Transitions to `#ffffff` ground with `#141414` border and `4px` blue focus halo.

### Navigation
- **Style:** Sticky `68px` header (`bg-background/90 backdrop-blur-md`) with geometric `BrandMark`, single-line links, and primary pill CTA. Mobile header (`< 640px`) compacts CTA copy (`Scan free`) to keep zero horizontal overflow.

### Segmented Control & Workspace Showcase
- **Tabs:** Pill segmented track (`bg-accent p-1 rounded-full`) with elevated `#ffffff` active pill (`Product`, `Copy`, `Channels`, `Buyer Radar`) and `GitHub | Live URL` `aria-pressed` source toggle.

## Do's and Don'ts

### Do:
- **Do** label every sample preview and synthetic row explicitly (`Sample data - not live results`).
- **Do** use `tabular-nums` and `Geist Mono` on all Clarity Scores, percentages, and file paths.
- **Do** keep mobile headers (`390px`) single-row with zero horizontal overflow.

### Don't:
- **Don't** add eyebrow kickers above display headings or `01 / 02 / 03` decorative section counters.
- **Don't** use banned marketing buzzwords (`seamless`, `AI-powered`, `streamline`, `all-in-one`, `unlock`) in UI copy.
- **Don't** combine `1px` borders with heavy shadows on resting cards or use colored `border-left` stripes on callouts.
