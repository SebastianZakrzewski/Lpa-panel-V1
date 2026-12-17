# Quality gates

The required gates are the Quality gates list in the architecture spine:

[`_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md`](../../../_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md#quality-gates)

The testing standard that defines each level is the section above that list:

[`#testing-standard`](../../../_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md#testing-standard)

This file does not copy those gates. If the spine and a workflow disagree, the spine wins until the owner changes it.

Direct DB connections from tests/scripts are loopback-only (127.0.0.1/localhost/::1), fail closed, argv/parameterised only — E02 learning, PR #23.

## How a required CI check maps

Check names are the `name:` of each job in [`.github/workflows/quality-gates.yml`](../../../.github/workflows/quality-gates.yml). Read that file when you bind a check. Do not keep a second copy of the job list here.

Ten of those jobs implement the ten Quality gates in the spine, matched by purpose: `typecheck`, `lint`, `unit`, `integration`, `pgtap`, `migrations`, `e2e`, `build`, `secret-scan`, `types-drift`. The spine's wording of each gate stays in the spine.

The eleventh job, `specs`, is required by the same workflow. It lints the ticket tree (`spec_lint.py` and `tickets.py trace`). It is not one of the ten spine gates. Delivery still treats it as a required check, because the workflow runs it on every pull request to `main` and to `integration/panel-v1`.

The workflow triggers on pull requests to `main` and to `integration/panel-v1`. It does not run on a push to either branch.

## How Delivery uses the map

- **Before a start.** During autonomous mode, read the quality-gates run for the current `integration/panel-v1` SHA with the host's GitHub interface. A failed job blocks every new start. Name the job. A SHA with no quality-gates run is not red. Who merges is [implementation-management.md](implementation-management.md).
- **On the story's pull request.** All eleven jobs must be green on the pull request head before Delivery squash-merges into `integration/panel-v1`. A missing job is not green. An optional smoke run against a preview is not a gate; the spine says so. The other merge conditions are in implementation-management.md.
- **Closure.** A story is `done` after Delivery squash-merges it into `integration/panel-v1` with those checks green. The initiative stays open until the owner merges `integration/panel-v1` into `main`. `dropped` still waits for the owner's word.
- **A flaky test.** The spine's rule holds: fix it, or quarantine it with an issue. Do not skip it in silence, and do not count a skipped required check as green.

Coding and review sessions load this file so they halt on a failed required gate instead of merging past it. They do not restate the gate list in the pull request.

## Learnings (engineering standards)

- **Pre-push gate:** [`implementation-workflow.md`](../process/implementation-workflow.md) and `scripts/prepush-gate.sh` — typecheck, lint, unit, throwaway `postgres:17`, pgTAP; not a substitute for full CI.
- Direct DB connections from tests/scripts go only through the local-DB guard: loopback host allowlist, no query params except `sslmode`, sanitized PG\* env, argv/psql-variables only — E02.T / AD-44.
- Facility list and page tests scope assertions on text the deterministic seed can repeat to a labelled region or row locator; control sort order with `setFacilityCreatedAt` from `tests/support/fixtures.ts` — E02.T / AD-44.
- More defects and test patterns: [`db-and-test-pitfalls.md`](../process/db-and-test-pitfalls.md).
