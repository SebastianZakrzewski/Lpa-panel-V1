---
name: lpa-delivery
description: 'Orchestrates implementation delivery for approved Panel LPA v1 stories: pick work from the repo ticket store, one story per branch and PR via a cloud coding agent, independent code review, CI quality gates, and one-way Linear sync. Invoked by Sofia (`bmad-agent-po`) through the DELIVER menu or when running delivery. Not for writing application code, merging, or changing architecture decisions.'
---

# LPA implementation delivery

Sofia (Product Owner) runs this workflow. The repository is the source of truth; Linear is operational tracking only.

## Before you start (hard gate)

Do **not** start story implementation until **all** of the following are true:

1. This extension PR (repo skill `lpa-delivery` and `_bmad/custom/bmad-agent-po.toml`) is merged to `main`.
2. Harness PR [#14](https://github.com/SebastianZakrzewski/Lpa-panel-V1/pull/14) (`cursor/lpa-harness-quality-gates`) is merged — it adds the ten CI quality gates and the application scaffold they exercise.
3. Branch protection on `main` requires those quality-gate checks (per [Quality gates](_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md#quality-gates)).

If any gate is unmet, stop and report what is missing.

## Conventions

- Initiative ticket root: `_bmad-output/initiative-panel-lpa-v1/tickets/`.
- Ticket tooling: `uv run "{project-root}/_bmad/method/scripts/tickets.py" --project-root "{project-root}"`.
- Read each referenced file in full when a step points at it (no `head`/`grep` shortcuts for binding instructions).
- Panel UI copy stays Polish; new repo documents are English.

## Workflow overview

1. **Pick work** — [`references/picking-work.md`](references/picking-work.md)
2. **Authorize start** — respect `hitl` and owner approval; see [`references/limits.md`](references/limits.md)
3. **Code** — one story, one branch, one PR via cloud agent — [`references/coding-agent.md`](references/coding-agent.md)
4. **Independent review** — separate agent, thorough `bmad-code-review`, leak grep — [`references/review.md`](references/review.md)
5. **CI and quality gates** — [`references/ci-and-gates.md`](references/ci-and-gates.md)
6. **Linear sync (one-way)** — [`references/linear-sync.md`](references/linear-sync.md)
7. **Close loop** — update repo ticket status; escalate; never merge or mark `done` without the owner

Full lifecycle detail: [`references/lifecycle.md`](references/lifecycle.md).

## Dispatch

When the user asks to deliver, implement, or run the pipeline:

1. Confirm the hard gate (prerequisites merged).
2. Read `references/lifecycle.md` and follow the active phase.
3. On conflicts with architecture (AD / INV), or `risk: high` stories that need design change, escalate via REPLAN to the architecture oversight role (Winston / `bmad-agent-architect`) — Sofia does not resolve architecture herself.