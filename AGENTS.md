> This file is read automatically by Claude Code, Cursor, Codex and Windsurf. It overrides their defaults. Keep it under 300 lines so it always fits in context.

## Project

ProofGate: a GTM operating system for technical SaaS founders. A founder connects a GitHub repo and/or live URL; we scan it, rewrite the positioning, generate channel guardrails, and surface live buyer complaints from Reddit/X/HN with drafted replies.

## Non-negotiable rules

1. **Never invent an API.** If you need a method from Octokit, Firecrawl, Serper, Inngest, Supabase or the AI SDK and you are not certain of its current signature, read the installed package types in `node_modules` or ask. Do not guess.
2. **AI SDK syntax:** use `import { generateText, Output } from 'ai'` and `output: Output.object({ schema })`. Do **not** import `generateObject` — that is the old API.
3. **Every model call is typed.** Define the Zod schema in `lib/ai/schemas.ts` first, then call. No `JSON.parse` on model output anywhere in this repo.
4. **Every external call lives in `lib/clients/`.** UI components and server actions never call `fetch` to a third party directly.
5. **Long work goes to Inngest.** Any operation that can exceed 8 seconds must be an Inngest function, not a route handler. Route handlers only validate, enqueue and return a job id.
6. **RLS is the security boundary.** Every table has RLS on. Server code uses the user-scoped client by default; the service-role client is only allowed inside `lib/supabase/admin.ts` and Inngest functions.
7. **Secrets never reach the client.** No key with `SECRET`, `SERVICE`, `TOKEN` or `API_KEY` in its name may appear in a file under `components/` or any file with `"use client"`.
8. **Cost caps are hard limits, not suggestions.** Max 15 repo files, max 5 scraped pages, max 2 Serper queries per platform per scan, max 20 radar signals stored per run. These numbers live in `lib/config/limits.ts` and must be imported, never hardcoded inline.
9. **Fail soft, never silent.** If Firecrawl fails, the scan continues with repo data alone and writes `scan_warnings`. A failed sub-step never fails the whole scan unless both sources are dead.
10. **No new dependencies without a line in `docs/10-DECISIONS.md`.** Prefer what is already installed.
11. **TypeScript strict. No `any`.** Use `unknown` plus a Zod parse at every boundary.
12. **Do not refactor files you were not asked to touch.** Scope your diff to the current phase.

## Style

- Server Components by default; add `"use client"` only for interactivity.
- Data mutations use server actions in `app/**/actions.ts`, each one starting with an auth check and a Zod parse.
- Tailwind utility classes inline; no CSS modules, no styled-components.
- shadcn/ui primitives only: `button card badge dialog tabs skeleton sonner input textarea progress`.
- File names kebab-case, React components PascalCase, DB columns snake_case.
- Copy in the product follows the jargon ban list in `docs/05-AI-PROMPT-SPEC.md`. ProofGate's own UI is not allowed to say "seamless", "AI-powered", "streamline" or "all-in-one".

## Definition of done for any task

- `npm run build` passes with zero TypeScript errors.
- The happy path works end to end against a real URL, not a mock.
- A row actually lands in Supabase and is visible with RLS on, signed in as that user.
- `docs/09-MEMORY.md` updated: what shipped, what broke, what is next.

## Session memory

`docs/09-MEMORY.md` is the kit build log only. Durable session memory lives in `C:\Users\rushi\OneDrive\Documents\DevMemory`: read that vault's `AGENTS.md`, then `Memory/projects/TractionDiff-ProofGate.md`; append a short entry to `Daily/YYYY-MM-DD.md` before stopping. Never store secrets.

## When you are stuck

Stop after two failed attempts at the same error. Write the error, the file, and your two attempts into `docs/09-MEMORY.md` under "Blockers", then move to the next task in the phase. Do not spiral.
