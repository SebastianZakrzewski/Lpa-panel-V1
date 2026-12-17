# GATES — read required checks

Required checks are defined in `{project-root}/docs/engineering/implementation/quality-gates.md`. Read it. Who may merge is `{project-root}/docs/engineering/implementation/implementation-management.md` (Autonomous mode). The job names live in `{project-root}/.github/workflows/quality-gates.yml`. When the doc and the workflow disagree on a job name, the workflow file is the name to read and the architecture spine is the gate's purpose. Report the mismatch. Do not invent a third list.

## Read status

Use the host's GitHub interface.

- For a pull request, read each job on that pull request. `gh pr checks <number>` is the right command when the GitHub CLI is authenticated.
- For `integration/panel-v1`, resolve the current SHA (`git rev-parse origin/integration/panel-v1`) and read the quality-gates run for that SHA. `gh run list --commit <sha> --workflow quality-gates` is the right command when the CLI is authenticated.

When neither the CLI nor the host's GitHub tools can read checks, stop and say the gate step was not read. Do not guess green.

The workflow runs on pull requests to `main` and to `integration/panel-v1`, not on a push to either branch. A SHA with no quality-gates run is not red.

## Before a start

Run the `integration/panel-v1` read above. A failed job blocks every new story. Name the job and stop. A missing run does not block the start.

## Before Delivery squash-merges a story

On the story's pull request, every job in the workflow must be green on the pull request head, including `specs`. That is 11 required checks. A missing job is not green. A skipped required check is not green.

An optional preview smoke run is not a gate.

Green checks are one merge condition. The others (independent review, leak check, acceptance criteria, `INV-*` tests, Winston for `risk: high` or an `AD-*` / `INV-*` conflict) are in implementation-management.md. When they all hold, Delivery squash-merges into `integration/panel-v1`. The commit title includes `(#N)`. Delivery does not ask the owner to merge the story.

The pull request from `integration/panel-v1` into `main` waits for the owner. Delivery does not merge it.

## Closure

A story is `done` only after that squash-merge. An epic is `done` only after every story in it is `done`. Green checks do not set `done` by themselves. The initiative stays open until the owner merges `integration/panel-v1` into `main`. `dropped` waits for the owner's word.
