## Product rules

1. TractionDiff may read products but never modify repos.
2. TractionDiff drafts replies but never posts them.
3. A result without a source URL/path is not a result.
4. Fewer high-intent buyer signals are better than a large feed of noise.
5. Paid acquisition advice is locked until there is evidence of organic conversion.
6. Every recommendation must contain an action and a threshold.
7. User source code is product input, not training material or public content.
8. The free report must prove understanding before asking for payment.
9. A failed audit is not chargeable.
10. No dark patterns, false urgency or fabricated social proof.

## Engineering rules

1. `main` must always build and deploy.
2. One migration per schema concern; migrations are immutable once production runs them.
3. Every external boundary is parsed with Zod.
4. Every external client has a timeout, retry policy and typed error class.
5. Retries are only for transient failures: 408, 429 and 5xx. Never retry a 400/401 without changing input.
6. All writes triggered by webhooks or jobs are idempotent.
7. UI never trusts a project id from the URL without RLS.
8. The service-role key cannot be imported into an action, component or ordinary route.
9. No log contains access tokens, repo contents, full scraped page text, webhook bodies or model prompts.
10. Any feature that increases external requests must update `15-COST-MODEL.md`.

## Code review checklist

- [ ] Scope matches one phase.
- [ ] No `any`, `@ts-ignore` or disabled lint rule without an ADR.
- [ ] No secret in client bundle.
- [ ] RLS covers every new table.
- [ ] New model output has a Zod schema.
- [ ] New external call has a cap and timeout.
- [ ] Failure produces a usable UI state.
- [ ] Tests cover permission and idempotency, not only pure functions.
- [ ] Docs and memory were updated.
- [ ] `npm run build` passes.

## Git rules

- Branches: `feat/<short-name>`, `fix/<short-name>`, `chore/<short-name>`.
- Commits: conventional commits, one concern each.
- Do not commit `.env*`, generated scan output, user data or request logs.
- Tag the Day 1 checkpoint and production release.
- Agent-authored pull requests include: files changed, test commands run, known gaps, external requests added.

## AI-agent rules

- The agent must state its plan in the terminal or task log before editing.
- It reads installed package types before writing integration code.
- It may not replace a failed integration with a mock and call the phase done.
- It may create test fixtures, but fixtures must be clearly named and never displayed as live product data.
- It stops after two failed attempts and records the blocker.
- It does not silently broaden OAuth scopes.
- It does not add autonomous outreach.
- It updates Memory after every phase.
