## 1. Visual direction

TractionDiff should look like an operating console, not a generic AI chat. Use neutral zinc/slate surfaces, one green success colour, amber warnings and red traps. No gradients, glassmorphism, floating orb graphics or chat bubbles.

**Typography:** Geist Sans for interface, Geist Mono for source references, scores and technical metadata.

**Layout:** marketing page max width 1120px; report max width 1280px; readable text columns no wider than 720px.

## 2. Routes

| Route | Purpose | Primary action |
| --- | --- | --- |
| `/` | Explain the problem and show a sample output | Scan my SaaS |
| `/pricing` | Compare free teaser, $29 pass and $59 waitlist | Get Validation Pass |
| `/login` | GitHub sign-in | Continue with GitHub |
| `/app` | Existing project or empty state | Start scan |
| `/app/new` | URL/repo form | Analyse my product |
| `/app/p/[id]` | Progress state or completed report | Copy reply / Unlock report |

## 3. Landing page

1. **Hero**
   - Eyebrow: `Built for SaaS founders stuck after shipping`
   - Headline: `Your code is done. Your distribution is not.`
   - Subheadline: `Connect a repo or paste your SaaS URL. Get a plain-English positioning rewrite, channel plan and real buyer complaints from this week.`
   - CTA: `Scan my SaaS free`
   - Secondary link: `See a sample report`
   - Trust note: `Read-only scan. Nothing is posted. Delete your data any time.`

2. **Three-output strip**
   - `What you actually built`
   - `What buyers should hear`
   - `Who is asking for it now`

3. **Sample report**
   - One copy diff.
   - One guardrail card.
   - Three mock-but-clearly-labelled sample radar rows. Never present fictional data as live results.

4. **How it works**
   - Connect → Scan → Fix the message → Reply to buyers.

5. **Pricing**
   - Free, $29 one-time, $59/mo waitlist.

6. **FAQ**
   - Does TractionDiff write to my repo? No.
   - Does it auto-post replies? No.
   - Can it read a private repo? Yes, only after GitHub permission.
   - What happens to my source code? Explain exact retention policy from Security.

## 4. Scan form

Fields:
- Product name, optional.
- Live URL, optional.
- GitHub repo selector, optional. Show public repos first; private repos only if access exists.
- Price point selector.
- At least one source required.

Submit copy: `Analyse my product`
Below button: `Usually 60–120 seconds. You can leave; we will email you.`

## 5. Progress screen

Display six stable stages even though the backend has nine:

1. Reading the product
2. Separating real features from boilerplate
3. Rewriting the landing message
4. Choosing channels and spend limits
5. Finding current buyer complaints
6. Preparing the report

Show completed steps with checkmarks, current step with a progress indicator, upcoming steps muted. Do not show fake percentages. Display elapsed time and the leave-page reassurance.

## 6. Report

Header:
- Project name and URL.
- `Ready` badge.
- Last scanned time.
- Overall Clarity Score.
- `Rescan` hidden in v0.1 to prevent accidental cost.

Tabs:
1. **Product**
2. **Copy**
3. **Channels**
4. **Buyer Radar**

### Product tab

- Product summary.
- Three Micro-ICP cards.
- Feature Inventory grouped by Differentiator, Table-Stakes and Missing Gap.
- Every feature has a source-reference chip. Clicking opens the URL or shows the repo path.

### Copy tab

- Clarity Score ring.
- Side-by-side old/new hero and subheadline.
- Three rewritten bullets.
- Jargon flags table.
- One copy button for each rewritten element.
- Free users see the score and old copy; rewritten content is server-redacted and covered by the paywall card.

### Channels tab

Two-column `Go` / `Do not go` matrix. Below it, `Spend only when` rules and tool-stack table. Free users see section headings and counts only.

### Buyer Radar tab

Filters: platform, intent score, status. Default sort: score descending, then newest. Each card contains:
- Platform badge, age, title and snippet.
- Intent score.
- Matched pain.
- `Open thread`, `Copy public reply`, `Copy DM`, `Dismiss`.
- Replies are collapsed by default.
- Persistent note: `TractionDiff never posts for you. Read the thread, edit the draft and reply yourself.`

Free users see the first three cards with title, platform and score, but snippets and replies are absent from the server response. Cards 4+ show counts only.

## 7. Paywall

Headline: `Your buyers are already talking. See where.`
Bullets:
- Full landing-page rewrite.
- Channel and spend guardrails.
- 15 current buyer threads with drafted replies.
- One-time payment, no subscription.

CTA: `Unlock this report — $29`
Secondary: `Keep the free scan`

Do not use a countdown timer or fake scarcity.

## 8. Empty and error states

| State | Copy | Action |
| --- | --- | --- |
| No sources entered | `Add a URL, a GitHub repo, or both.` | Focus URL |
| GitHub expired | `GitHub stopped sharing repo access.` | Reconnect GitHub |
| URL blocked | `That site blocked the page reader. We continued with your repo.` | Continue |
| Radar unavailable | `The audit is ready, but buyer search failed.` | Retry buyer search |
| Full scan failed | `We could not read either source. You were not charged.` | Edit sources |
| No high-intent signals | `We found discussions, but none cleared the 60/100 intent threshold.` | Show search phrases |

## 9. Accessibility

- Keyboard access for every tab, copy action and filter.
- Visible focus ring, minimum 4.5:1 contrast.
- Score cannot rely on colour alone; include the numeric value and label.
- Loading skeletons carry `aria-busy`; status changes use a polite live region.
- Blur is decorative only. Hidden paid text is not present in the DOM.
