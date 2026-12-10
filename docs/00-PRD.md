## 1. Summary

TractionDiff turns a technical founder's repo or live URL into a concrete go-to-market plan and a daily feed of real buyers. The 2-day MVP ships four features: the Deep Scanner, the Zero-Buzzword Rewriter, the Channel & Money Guardrail, and the Live Buyer Radar with drafted replies. Monetisation is a single $29 one-time Validation Pass that unlocks the full report and 15 radar signals. Target on launch day: 10 dogfood audits sent to real founders, 1 paying customer.

## 2. Problem

AI coding tools compressed building from months to days; distribution did not compress. Technical founders ship, then stall at zero users because they never validated demand, their copy describes architecture instead of outcomes, they market into dead channels, and they run growth tactics in the wrong order.

## 3. Target user

**Primary persona — "Shipped, Stuck":** a solo technical founder, 24–40, who launched a SaaS in the last 90 days, has under 50 users and under $200 MRR, lives on `r/SaaS`, IndieHackers and X, uses Cursor or Claude Code daily, and will spend $29 on an impulse but resists a $59/mo subscription before seeing value.

**Secondary — "Pre-Launch Builder":** currently coding something, has not launched, wants to know if anyone wants it.

**Explicit non-user:** funded startups with a marketing hire, agencies, non-technical founders with no repo. Do not design for them.

## 4. Goals and success metrics

| Metric | Target by end of Day 3 | How measured |
| --- | --- | --- |
| Completed free scans | 25 | `projects.scan_status = 'ready'` count |
| Scan completion rate | ≥ 85% | ready / (ready + failed) |
| Median scan duration | ≤ 90s | Inngest run duration p50 |
| Free → paid conversion | ≥ 4% | paid users / completed scans |
| Paying customers | ≥ 1 | payments table |
| Radar signals with intent ≥ 70 per scan | ≥ 5 | avg over ready projects |
| Cost per full audit | ≤ $0.20 | see `15-COST-MODEL.md` |

## 5. Scope

### In scope (2 days)

| # | Feature | User-visible output |
| --- | --- | --- |
| F1 | **Deep Scanner** — GitHub repo sample (≤15 files) + Firecrawl page scrape (≤5 pages) | Feature Inventory split into Differentiators / Table-Stakes, plus 3 Micro-ICPs with job title, pain trigger, budget band |
| F2 | **Zero-Buzzword Rewriter** | Before/After hero, subheadline, 3 outcome bullets, jargon flags, Clarity Score 0–100 |
| F3 | **Channel & Money Guardrail** | Go list, No-Go list, spend rules, money traps, free-tier tool stack |
| F4 | **Live Buyer Radar + Reply Composer** | 15–20 scored threads from Reddit/X/HN/IH with a public reply and a 3-line DM each |
| F5 | **Paywall** | Free teaser (features + clarity score + 3 blurred signals) → $29 unlock |

### Out of scope (write it down, do not build it)

Competitor 1-star mining from G2/Capterra, daily cron digests, multi-project support, Stripe revenue attribution, GitHub-to-social posts, smoke-test page builder, MCP server, team accounts, the $59/mo tier billing logic (show the tier, collect emails on a waitlist).

### Deliberate simplifications

- One project per user. The second scan overwrites the first after a confirm dialog.
- Competitor data comes from one Serper query inside the scan prompt, surfaced as "likely rivals" with no review mining. Labelled as such in the UI.
- Email is transactional only: "your audit is ready" and the receipt.

## 6. User stories

1. As a stuck founder, I sign in with GitHub in one click so I do not fill a form.
2. I paste my live URL and pick a repo, then see a progress view with named steps so the 90-second wait does not feel broken.
3. I see my own features listed back to me accurately, so I trust everything that follows.
4. I see my current hero line next to a rewritten one and a Clarity Score, so the gap is obvious.
5. I see 3 blurred buyer threads with the platform and intent score visible, so I know what I am buying.
6. I pay $29 and immediately see the full report and all signals, with no account upgrade dance.
7. I copy a drafted reply with one click, tweak it, and paste it into Reddit myself.
8. I mark a signal replied/dismissed so my list stays clean.

## 7. Functional requirements

**FR-1 Auth.** GitHub OAuth via Supabase, PKCE flow, scopes `read:user` and `public_repo`. The `provider_token` is captured at callback and stored encrypted-at-rest in `user_integrations`, because Supabase does not persist it across refreshes.

**FR-2 Project creation.** Accepts a URL, a repo full name, or both. At least one required. URL validated as http/https, public, not localhost, not an IP literal.

**FR-3 Scan pipeline.** Enqueues `tractiondiff/scan.requested`. Steps, in order: fetch repo tree → select ≤15 high-signal files → fetch contents (≤40KB each, truncate) → Firecrawl map → scrape ≤5 pages → LLM extract features + ICPs → LLM copy rewrite → LLM guardrails → radar search → radar scoring → status `ready` → send email.

**FR-4 Degradation.** No repo → URL-only scan. No URL → repo-only scan. Firecrawl error or quota → continue, append warning. Serper error → report ships without radar, with a retry button.

**FR-5 Paywall.** Free tier returns everything but hides rewritten copy body, guardrail details and signals 4+. Blur is server-side: unpaid responses must not contain the hidden strings.

**FR-6 Radar.** Queries built from `radar_keywords` plus templates (`"[problem] alternative"`, `"hate [competitor]"`, `"recommend a tool for [job]"`). Restricted with `site:` to reddit.com, x.com, news.ycombinator.com, indiehackers.com, date-filtered to the last 7 days. Deduped on `external_url`.

**FR-7 Reply drafting.** Generated for signals with intent ≥ 60 only. Public reply: 60–110 words, answers the question first, mentions TractionDiff's user's product only if genuinely relevant, never links in the first sentence. DM: 3 lines, under 50 words, no pitch in line 1.

**FR-8 Human in the loop.** Nothing is ever posted by TractionDiff. Copy button only. This is a product principle and a ban-avoidance requirement; state it in the UI.

## 8. Non-functional requirements

- p50 scan ≤ 90s, p95 ≤ 180s, hard timeout 240s then `failed` with a reason.
- Every page renders a skeleton inside 1s on a cold cache.
- Zero client-side secrets; verified by the grep check in `13-QA-TEST-PLAN.md`.
- Mobile-readable report (founders open email on phones), but the dashboard is desktop-first.
- Cost ceiling $0.20 per audit enforced by the limits file.

## 9. Pricing

| Tier | Price | Contains |
| --- | --- | --- |
| Teaser | $0 | Feature map, 3 Micro-ICPs, Clarity Score, 3 blurred signals |
| Validation Pass | $29 one-time | Full rewrite, guardrail matrix, 15 unlocked signals with replies, PDF export |
| Founder Copilot | $59/mo | **Waitlist only in v0.1.** Daily radar, unlimited drafts, multi-project |

## 10. Risks

| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| Radar returns generic noise, product feels fake | High | Intent scoring with a hard floor of 60 to display; show fewer, better signals |
| Firecrawl free credits exhausted on launch day | Medium | 1,000 credits = ~166 scans at 6 credits each; cap free scans per user per day at 1 |
| Scan takes 3 minutes and users bounce | Medium | Stream step progress; send email when ready so they can leave |
| Model hallucinates features not in the repo | Medium | Require `source_ref` (file path or URL) on every extracted feature; drop any without one |
| Replies get the founder banned from Reddit | Medium | Human-in-the-loop only, plus an in-UI etiquette note per subreddit |
| Two days is not enough | High | Phases are ordered so Phase 5 is a shippable product; Phases 6–8 are upside |

## 11. Launch definition of done

A stranger can sign in with GitHub, scan a real SaaS URL, get a correct feature map and Clarity Score, pay $29 through a live checkout, see 15 real threads from the last 7 days with usable replies, and receive an email with a link back. Deployed on a real domain with error tracking on.
