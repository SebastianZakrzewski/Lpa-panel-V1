# Quality gates

The required gates are the Quality gates list in the architecture spine:

[`_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md`](../../../_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md#quality-gates)

The testing standard that defines each level is the section above that list:

[`#testing-standard`](../../../_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md#testing-standard)

This file does not copy those gates. If the spine and a workflow disagree, the spine wins until the owner changes it.

## How a required CI check maps

Check names are the `name:` of each job in [`.github/workflows/quality-gates.yml`](../../../.github/workflows/quality-gates.yml). Read that file when you bind a check. Do not keep a second copy of the job list here.

Ten of those jobs implement the ten Quality gates in the spine, matched by purpose: `typecheck`, `lint`, `unit`, `integration`, `pgtap`, `migrations`, `e2e`, `build`, `secret-scan`, `types-drift`. The spine's wording of each gate stays in the spine.

The eleventh job, `specs`, is required by the same workflow. It lints the ticket tree (`spec_lint.py` and `tickets.py trace`). It is not one of the ten spine gates. Delivery still treats it as a required check, because the workflow runs it on every pull request to `main`.

The workflow triggers on pull requests to `main`. It does not run on a push to `main`.

## How Delivery uses the map

- **Before a start.** Read the quality-gates run for the current `main` SHA with the host's GitHub interface. A failed job blocks every new start. Name the job. A SHA with no quality-gates run is not red.
- **On the story's pull request.** All eleven jobs must be green before Delivery tells the owner the pull request is ready to merge. A missing job is not green. An optional smoke run against a preview is not a gate; the spine says so.
- **Closure.** Sofia's closure check refuses to close the work until the pull request is merged and those required checks are green. That still does not set `done`. The owner does, with a word, after the merge.
- **A flaky test.** The spine's rule holds: fix it, or quarantine it with an issue. Do not skip it in silence, and do not count a skipped required check as green.

Coding and review sessions load this file so they halt on a failed required gate instead of merging past it. They do not restate the gate list in the pull request.
