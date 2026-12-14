---
name: TractionDiff
description: Warm ivory, tactile architectural paper, and four geometric brand shapes.
---

# Design System: TractionDiff

The supplied warm ivory reference image governs landing and app presentation. Preserve real authentication, scan progress, server-side report redaction, and billing flows.

## Colors

- Canvas: `#FAF8F5`; secondary wells and rails: `#F1EFEA`; elevated cards: `#FFFFFF`.
- Hairline borders: `#E5E0D8`; strong borders: `#CFC7BB`.
- Primary ink: `#1C1B18`; body and helper text: `#5C584F`; decorative metadata: `#8A8479`.
- Cobalt: `#3558A8`, tint `#EEF2FA`, border `#C7D4F0` for interactions and technical evidence.
- Coral: `#E05A3A`, tint `#FCEEEB`, border `#F5C6BC` for audit failures and before states.
- Teal: `#2A7B6F`, tint `#EAF4F2`, border `#B8DDD7` for verified passes and after states.
- Marigold: `#E5A93B`, tint `#FDF6E7`, border `#F3DFAF` for intent scores, discovery steps, and warnings.
- Readable semantic text uses `#B44128` on coral tint and `#896014` on marigold tint.
- Canonical CSS tokens live in `app/globals.css`; SVG and JavaScript colors live in `lib/design/theme.ts`.

## Typography

Use Plus Jakarta Sans at weights 400, 500, 600, and 700. Display headlines use weight 700, tracking -0.035em to -0.04em, and line-height 1.04. Use JetBrains Mono only for scores, URLs, paths, step numbers, and keyboard shortcuts. Use tabular numerals for scores.

## Geometry and surfaces

Use full-pill buttons and single-line inputs, 24px report cards, 28px form cards, and 32px editorial banners. Cards remain white on ivory canvases. Stone wells frame nested white previews. Borders are 1px. Reserve a soft ambient shadow for the floating hero radar card and dialogs.

The brand mark is a 2x2 grid: cobalt left-rounded D, teal circle, marigold circle, coral rounded square. Decorative geometry uses the global `tactile-paper-grain` SVG filter. Noise stays subtle and never covers text or controls.

## Layout and behavior

Use a sticky 64px navigation bar. Marketing content caps at 1280px, editorial sections at 1080px, and the sculpture at 1040px. Landing uses centered two-line copy above textured architectural columns and an interactive floating radar card. The lower meet banner pairs editorial copy with four oversized shapes.

Keep mobile pages free of document-level horizontal overflow. Contain wide tables and block rails in their own scroll regions. Honor reduced-motion preferences. Keyboard shortcuts must ignore editable fields, modifiers, and dialogs.

## Product copy and evidence

Label synthetic examples as sample data. Display actual tool counts. Never claim a sample thread is live. Apply `lib/config/jargon.ts` to product-authored copy. Preserve source quotations as evidence. Paywalls render public descriptions only; never hide private payloads with blur.
