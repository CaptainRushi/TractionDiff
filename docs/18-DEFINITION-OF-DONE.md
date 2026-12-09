## Feature done

A feature is done only when:

- The user-visible path works against a real service.
- Input and output boundaries are validated.
- Permission checks are exercised.
- Loading, empty, success and failure states exist.
- External calls have timeout, cap and typed errors.
- Writes are idempotent where retries are possible.
- Unit or integration tests cover the highest-risk behaviour.
- Analytics event exists when the feature is in the core funnel.
- Cost impact is documented.
- Build passes.
- Memory is updated.

## Phase done

A phase is done only when:

- Every acceptance item in `07-PHASES-2DAY.md` passes.
- Work is committed.
- No unrelated uncommitted files remain.
- Real integration verification is recorded.
- Known gaps are explicit.
- The next phase can begin without relying on the prior agent's hidden context.

## MVP done

The MVP is done when a new user can:

1. Sign in with GitHub.
2. Submit a URL, repo or both.
3. Leave the page while a durable scan runs.
4. Return to a source-backed product report.
5. See an honest free teaser.
6. Pay $29 through a verified checkout.
7. Access the complete report immediately.
8. Open genuine recent buyer threads.
9. Copy, edit and manually post a reply.
10. Delete project data.

The MVP is not done if any of those steps needs a database edit, developer impersonation or manual job trigger.
