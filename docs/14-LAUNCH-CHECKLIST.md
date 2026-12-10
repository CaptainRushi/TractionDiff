## 24 hours before launch

### Product

- [ ] Run audits on 10 varied public SaaS products.
- [ ] Manually judge feature accuracy on all 10.
- [ ] Open at least 30 radar links and record mismatch rate.
- [ ] Remove any radar source with over 20% mismatch.
- [ ] Verify every recommendation names a concrete first action.
- [ ] Confirm the product never claims to post automatically.

### Infrastructure

- [ ] Production Supabase migrations applied.
- [ ] RLS test suite passes against production-like config.
- [ ] GitHub production OAuth callback works.
- [ ] Inngest functions synced and signing key set.
- [ ] Firecrawl and Serper quota alerts configured.
- [ ] Payment webhook verified in live mode.
- [ ] Resend domain verified.
- [ ] Sentry receives one deliberate test exception.
- [ ] PostHog receives all six funnel events.
- [ ] Custom domain and HTTPS working.
- [ ] Database backup enabled.

### Legal and trust

- [ ] Privacy Policy published.
- [ ] Terms published.
- [ ] Refund policy states what happens after an audit is generated.
- [ ] GitHub read permissions explained before login.
- [ ] Source handling and retention described accurately.
- [ ] Contact and deletion email working.
- [ ] No unsupported "zero retention" claim.

### Billing

- [ ] Product price is $29 USD one-time.
- [ ] Test-mode banner absent in production.
- [ ] Live purchase completed with a low-risk real card.
- [ ] Amount, currency and entitlement match.
- [ ] Receipt email works.
- [ ] Duplicate webhook test passes.
- [ ] Refund procedure documented internally.

## Launch-day sequence

### 08:00 — Final smoke

Run HP-1, HP-3 and HP-4 from QA against production using a fresh account.

### 09:00 — Dogfood outreach

Select 10 founders who publicly shared a low-traction SaaS. Run TractionDiff only on public material. Send a short, transparent note with:
- One specific observation from their public landing page.
- A private preview link or screenshot.
- No claim that they requested the audit.
- No automated posting.

### 11:00 — Public launch

Channels, in order:
1. Personal founder X account.
2. `r/SaaS`, only if the post is a build breakdown rather than a naked promotion.
3. IndieHackers product/build post.
4. Show HN if the product and technical implementation are substantial enough.
5. Relevant personal LinkedIn account.

Do not launch a generic brand Instagram account or broad ads.

### 14:00 — Watch failures

Dashboard:
- Inngest failed runs.
- Scan completion rate.
- p50 and p95 duration.
- Firecrawl credits.
- Serper quota.
- Checkout starts vs paid.
- Support email.
- Sentry issues.

Pause new traffic if failure rate exceeds 20% over the latest 10 scans.

### 18:00 — First review

Export:
- Number of scans.
- Number ready/failed.
- Median duration.
- Paywall views.
- Checkout starts.
- Paid.
- Radar reply copies.
- Top warning/error.

Fix only:
- Broken onboarding.
- Failed scans.
- Incorrect outputs.
- Payment/access bugs.
- Security problems.

Do not add requested features on launch day.

## First 72-hour decision rules

| Evidence | Decision |
| --- | --- |
| ≥25 scans, <2 paywall clicks | Rewrite the paywall and improve visible teaser value |
| ≥10 checkout starts, 0 payments | Check payment trust, provider friction and pricing |
| People pay but copy no radar replies | Radar is not delivering actionable matches; fix scoring |
| Radar links are strong but no one pays | Make three real signals more visible in teaser |
| Scan failure >15% | Stop promotion and harden sources |
| ≥3 payments from ≤50 scans | Keep $29 and build daily radar manually before automating |
| 0 payments after 100 qualified scans | Interview users; do not build the $59 tier |

## Customer support macros

### Scan failed

```email
Subject: Your TractionDiff scan did not complete

Your scan could not read enough information from the URL or repository to produce a trustworthy report.

You were not charged. Reply with the product URL or repository you expected us to read, and we will inspect the failure.

TractionDiff
```

### Radar returned few results

```email
Subject: Why your TractionDiff report has fewer buyer threads

TractionDiff only shows threads that clear a 60/100 buying-or-complaint intent score. We found discussions for your topic, but most were general advice or promotional posts.

Your report includes the search phrases we used. Reply if one of them misses how your buyers describe the problem.

TractionDiff
```

### Refund request

```email
Subject: Your TractionDiff refund

We have received your refund request for the $29 Validation Pass.

We will confirm the payment status and process it through the original payment method. Access to the paid report may be removed once the refund is confirmed.

TractionDiff
```

## Post-launch backlog order

Only after v0.1 is stable:

1. Fix radar precision based on copied/replied signals.
2. GitHub App tokens.
3. Scheduled daily radar and digest.
4. Multi-project plus $59 subscription.
5. Competitor-review ingestion through a compliant source.
6. PDF export.
7. Revenue attribution.
8. Side-car tool generator.
9. Social content engine.
10. MCP/CLI.
