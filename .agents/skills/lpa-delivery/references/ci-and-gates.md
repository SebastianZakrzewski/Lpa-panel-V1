# CI and the ten quality gates

Required checks are defined in the architecture spine:

[_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md#quality-gates](_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md#quality-gates)

After harness PR #14 merges, GitHub Actions workflow `quality-gates` on pull requests to `main` implements:

1. **typecheck**
2. **lint** (including service-client import restriction)
3. **unit** tests
4. **integration** tests
5. **pgtap**
6. **migrations** (empty and seeded)
7. **e2e** (critical journeys)
8. **build** (production build)
9. **secret scan**
10. **generated-types** drift check

Job names in CI should match branch protection required checks.

## Sofia's CI role

1. After review pass, ensure the story PR is pushed and checks are running.
2. Watch required checks to completion (subscribe or poll via GitHub).
3. **At most one automatic fix attempt**: if a single check fails for a clear, localized defect, Sofia may launch **one** follow-up coding-agent pass scoped to that failure, then re-run review leak-grep on the new diff.
4. If checks still fail after that pass — or failure is ambiguous, structural, or security-related — **escalate to the owner** with:
   - failing job name and link
   - relevant log excerpt
   - hypothesis
   - options (fix forward, split story, REPLAN, quarantine flaky test per architecture policy)

Sofia does **not** merge when red. She does **not** disable checks or bypass branch protection.

## Local expectation

Coding agents should run targeted tests before push; full gate parity may require CI (Supabase ephemeral stack).