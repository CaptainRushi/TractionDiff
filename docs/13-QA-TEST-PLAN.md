## Test pyramid

| Layer | Tool | Must cover |
| --- | --- | --- |
| Unit | Vitest | URL validation, file scoring, truncation, canonical URLs, banned terms, redaction |
| Integration | Vitest + Supabase test project/local | RLS, inserts, entitlement checks, webhook idempotency |
| UI | Playwright | sign-in redirect, scan form, progress, report tabs, paywall |
| Live smoke | Manual/script | GitHub, Firecrawl, Serper, model, Inngest, payment, email |
| Security | Script/manual | SSRF, cross-user access, secret/client leakage, unpaid leakage |

## Unit cases

### URL validation

- Accept `https://example.com`.
- Normalise trailing slash.
- Reject non-http protocols.
- Reject localhost, raw IPs and private ranges.
- Reject credentialed URLs.
- Prefer `/pricing`, `/features`, `/docs` over blog/archive pages during page ranking.

### Repo file selection

Positive high-signal paths:
- `README.md`
- `package.json`
- `app/**/page.tsx`
- `app/api/**/route.ts`
- `src/features/**`
- `prisma/schema.prisma`
- `supabase/migrations/**`
- public documentation.

Negative paths:
- `node_modules`
- `.next`
- `dist`
- lockfiles.
- snapshots.
- generated clients.
- images/binaries.
- `.env*`, certificates and keys.

Assert no more than 15 selected and no file content over 40KB after truncation.

### AI schemas

- Valid fixture parses.
- Missing source reference fails.
- Four Micro-ICPs fail.
- Clarity breakdown exceeding category maxima fails.
- Guardrail budget over $500 fails.
- Intent score outside 0–100 fails.

### Redaction

Paid DTO includes complete copy, guardrails and signals.
Free DTO includes:
- Feature inventory.
- Micro-ICPs.
- Clarity score.
- Three signal metadata rows only.
It contains none of:
- rewritten hero.
- rewritten bullets.
- guardrail details.
- snippets.
- drafted replies.
- drafted DMs.

## Integration cases

### RLS matrix

| Actor | Own project | Other project | Child insert | Own signal update |
| --- | ---: | ---: | ---: | ---: |
| Anonymous | Deny | Deny | Deny | Deny |
| Authenticated user | Allow | Deny | Deny | Allow |
| Service role job | Allow | Allow only after ownership check in code | Allow | Allow |

### Scan idempotency

- Send the same project event twice within the idempotency window.
- Assert one set of feature rows after upsert.
- Assert no duplicate signal URLs.
- Assert one completed project state.

### Webhook

- Valid paid event grants entitlement.
- Duplicate event returns 200 and creates no duplicate.
- Bad signature returns 400.
- Correct signature with wrong product id creates no entitlement.
- Refund event revokes or flags entitlement if refund support is implemented.

## End-to-end happy paths

### HP-1 URL-only free scan

1. Sign in.
2. Submit a public SaaS URL.
3. Watch all stages complete.
4. Verify product summary, ≥3 features, 3 ICPs and score.
5. Verify paid sections are absent from page source.
6. Verify email arrives.

### HP-2 Public GitHub repo-only scan

1. Submit owner/repo.
2. Confirm features cite real paths.
3. Confirm `.env` and lockfiles are absent from run diagnostics.
4. Confirm no Firecrawl request was made.

### HP-3 Full scan

1. Submit URL + repo.
2. Confirm both source types appear in feature evidence.
3. Confirm scan finishes under 180 seconds.
4. Open three radar links and compare title/snippet.

### HP-4 Purchase

1. Start unpaid.
2. Open test checkout.
3. Complete payment.
4. Return to report.
5. Confirm entitlement without manual database changes.
6. Confirm hidden sections appear.
7. Confirm receipt arrives.

### HP-5 Degraded scan

1. Use an invalid Firecrawl key in a non-production test.
2. Submit a repo + URL.
3. Confirm report completes repo-only.
4. Confirm visible warning, not a generic failure.

## Browser matrix

Minimum:
- Chrome latest desktop.
- Safari latest mobile width.
- Firefox latest desktop.
- One actual mobile device if available.

## Performance checks

- Marketing page LCP under 2.5s on a production preview.
- Report initial shell under 2s.
- Poll endpoint p95 under 300ms.
- Scan p50 under 90s across five varied products.
- No report query causes N+1 requests; inspect server logs.

## Secret leakage commands

Run before every production deploy:

```bash
# Values must be supplied locally and must produce no matches.
grep -R --exclude-dir=node_modules --exclude-dir=.next "$SUPABASE_SERVICE_ROLE_KEY" .
grep -R --exclude-dir=node_modules --exclude-dir=.next "$FIRECRAWL_API_KEY" .
grep -R --exclude-dir=node_modules --exclude-dir=.next "$SERPER_API_KEY" .

# Look for forbidden imports/unsafe patterns.
grep -R "SUPABASE_SERVICE_ROLE_KEY" app components --include="*.ts" --include="*.tsx"
grep -R "provider_token" components app --include="*.tsx"
grep -R "JSON.parse" lib/ai
grep -R "@ts-ignore\|: any\b" app lib components
```

Expected: key-value searches produce no committed-file matches; name searches only appear in approved server files.

## Release blockers

- Any cross-user data access.
- Any secret in client output.
- Any paid output in unpaid source.
- Any unsigned webhook granting access.
- More than one failed scan in five normal inputs.
- Radar containing fabricated or mismatched links.
- Build, typecheck or migration failure.
- No way to delete project data.
