## Session-start prompt

```prompt
Read AGENTS.md and docs/09-MEMORY.md first. Then read only the documents relevant to the current phase.

State:
1. the current phase,
2. files you expect to change,
3. acceptance criteria,
4. commands you will run.

Do not edit anything until you have stated that plan. Keep the diff inside the phase. Use installed package types and current local docs rather than recalled APIs. When finished, run typecheck, tests, lint and build; update docs/09-MEMORY.md; report only completed work, failures and the next exact command.
```

## Debug prompt

```prompt
Diagnose this failure without changing architecture.

First reproduce it and capture:
- exact command,
- complete error,
- failing file and line,
- whether it is compile-time, runtime, provider, database or permissions.

Read the installed package type definitions or relevant local source before proposing a fix. Give the three most likely causes in order. Test the smallest fix first. Stop after two failed attempts and record the blocker in docs/09-MEMORY.md. Do not replace the real integration with a mock.
```

## Security review prompt

```prompt
Act as a hostile reviewer of this TractionDiff diff. Read AGENTS.md and docs/12-SECURITY.md.

Check:
1. cross-user access and RLS,
2. service-role imports,
3. client-side secret exposure,
4. OAuth token handling,
5. SSRF,
6. prompt injection,
7. unsigned or replayed webhooks,
8. paywall data leakage,
9. logs containing source or personal data,
10. missing request caps.

For each finding provide severity, exploit path, exact file/line and smallest safe fix. Do not make style comments unless they create security risk. After reporting, fix critical and high findings, add regression tests, run the full suite and update memory.
```

## End-to-end verification prompt

```prompt
Verify the current phase against its acceptance criteria. Do not infer success from code inspection.

Run the real app and execute the relevant user path. Query the database to confirm expected rows. Inspect browser/server output for hidden errors. For external results, open at least three source URLs and compare them with stored title/snippet data. Record timings, counts and warnings in docs/09-MEMORY.md.

If a criterion cannot be tested because credentials or human approval are required, mark it HUMAN BLOCKED with the exact action needed. Do not mark the phase complete.
```

## Context-recovery prompt

```prompt
You are resuming TractionDiff after another agent session. Read AGENTS.md, docs/09-MEMORY.md, the latest five git commits and the current git diff. Do not edit yet.

Summarise:
- what is actually implemented,
- what the memory claims,
- any mismatch,
- current blockers,
- the next smallest shippable task.

Then continue only the "Next exact action" from memory. Update memory before stopping.
```

## Refactor guard prompt

```prompt
Implement the requested change with the smallest diff. Do not rename, move or reformat unrelated files. Do not add dependencies. Preserve public function signatures unless the task explicitly changes a contract. Show the intended files before editing. If the change requires a new architectural decision, stop and draft an ADR entry first.
```
