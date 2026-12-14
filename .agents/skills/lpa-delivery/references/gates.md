# GATES — read required checks

Required checks are defined in `{project-root}/docs/engineering/implementation/quality-gates.md`. Read it. The job names live in `{project-root}/.github/workflows/quality-gates.yml`. When the doc and the workflow disagree on a job name, the workflow file is the name to read and the architecture spine is the gate's purpose. Report the mismatch. Do not invent a third list.

## Read status

Use the host's GitHub interface.

- For a pull request, read each job on that pull request. `gh pr checks <number>` is the right command when the GitHub CLI is authenticated.
- For `main`, resolve the current SHA (`git rev-parse origin/main`) and read the quality-gates run for that SHA. `gh run list --commit <sha> --workflow quality-gates` is the right command when the CLI is authenticated.

When neither the CLI nor the host's GitHub tools can read checks, stop and say the gate step was not read. Do not guess green.

The workflow runs on pull requests to `main`, not on a push to `main`. A `main` SHA with no quality-gates run is not red.

## Before a start

Run the `main` read above. A failed job blocks every new story. Name the job and stop. A missing run does not block the start.

## Before the owner is asked to merge

On the story's pull request, every job in the workflow must be green, including `specs`. A missing job is not green. A skipped required check is not green.

An optional preview smoke run is not a gate.

Do not merge. Tell the owner the pull request number, the SHA, and that the jobs are green. Remind them the merge is squash and the commit title includes `(#N)`.

## Closure

Closing a container still follows Sofia's closure check. Green checks and a merged pull request are required. They do not set `done`. The owner does, with a word, after the merge.
