## TractionDiff

Paste your SaaS URL or GitHub repo. TractionDiff reads what you actually built, strips the engineering jargon out of your copy, tells you which channels to ignore, and hands you a feed of real people complaining about the problem you solve this week.

### Status

MVP v0.1 — 4 features shipped, $29 one-time Validation Pass live.

### Stack

| Layer | Choice | Why |
| --- | --- | --- |
| App | Next.js App Router + TypeScript + Tailwind + shadcn/ui | One deploy target, server actions, agent-friendly |
| DB / Auth | Supabase Postgres + RLS + GitHub OAuth | Auth and DB in one, free tier covers launch |
| Jobs | Inngest v4 | Scans run 60–120s, past any serverless request timeout |
| AI | AI SDK, `generateText` + `Output.object` with Zod | Typed JSON out of the model, no parse hacks |
| Repo read | Octokit REST | Free, 5,000 req/hr with a user token |
| Web read | Firecrawl `/map` + `/scrape` | 1,000 free credits/mo, handles JS pages |
| Search | Serper.dev (`tbs=qdr:w`) + HN Algolia | Date-filtered Reddit/X/IH + free HN |
| Payments | Lemon Squeezy (MoR) or Stripe, behind one interface | Swap without touching app code |
| Email | Resend | Digest + receipt |
| Host | Vercel | Zero-config, Inngest integration |

### Quick start

1. `cp .env.example .env.local` and fill every key (see `docs/11-ENV-SETUP.md`).
2. `npm install`
3. `supabase db push` (or paste `docs/03-DATA-MODEL.md` SQL into the SQL editor).
4. Terminal A: `INNGEST_DEV=1 npm run dev` · Terminal B: `npx inngest-cli@latest dev`
5. Open `http://localhost:3000`, sign in with GitHub, paste a URL, watch the run at `http://localhost:8288`.

### Docs index

`docs/00-PRD.md` · `01-ARCHITECTURE.md` · `02-REPO-STRUCTURE.md` · `03-DATA-MODEL.md` · `04-API-CONTRACTS.md` · `05-AI-PROMPT-SPEC.md` · `06-UI-SPEC.md` · `07-PHASES-2DAY.md` · `08-RULES.md` · `09-MEMORY.md` · `10-DECISIONS.md` · `11-ENV-SETUP.md` · `12-SECURITY.md` · `13-QA-TEST-PLAN.md` · `14-LAUNCH-CHECKLIST.md` · `15-COST-MODEL.md`

### Rule for every contributor, human or agent

Read `AGENTS.md` before writing a line. Update `docs/09-MEMORY.md` after every phase.
