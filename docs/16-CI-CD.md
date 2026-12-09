## Pull-request checks

Create `.github/workflows/ci.yml` with:

1. Install using the committed lockfile.
2. `npm run typecheck`
3. `npm run lint`
4. `npm run test`
5. `npm run build`
6. Secret scan.
7. Dependency audit, initially non-blocking for low-severity findings.
8. Migration syntax/test against a disposable local Supabase/Postgres service when practical.

## Deployment flow

- Pull request → Vercel Preview.
- Merge to `main` → Vercel Production.
- Database migrations run manually during v0.1 before the application deploy that depends on them.
- Inngest discovers functions from the deployed endpoint.
- Do not run destructive migrations automatically.
- Payment webhooks target Production only; Preview uses provider CLI forwarding or test endpoint.

## Required branch protection

- No direct pushes to `main` after launch.
- CI must pass.
- One approval, even if it is the founder reviewing the agent's diff.
- Dismiss stale approvals after new commits.
- Prevent force-push and branch deletion.

## CI environment

Build-time placeholders may be used for services not contacted during build. Tests requiring live providers are marked `live` and run manually before release, not on every pull request. Never put production service-role keys into untrusted pull-request workflows.

## Rollback

Application:
1. Promote the last good Vercel deployment.
2. Disable broken Inngest functions if they are causing writes.
3. Keep webhooks returning 200 only if events are safely stored or idempotently replayable.

Database:
- Prefer forward-fix migrations.
- Never assume dropping a column is reversible.
- Back up before a destructive change.
- v0.1 migrations are additive only.

Payment:
- If checkout breaks, hide the paid CTA and preserve free scans.
- Never grant entitlements manually without a recorded payment or an explicitly recorded complimentary grant.
