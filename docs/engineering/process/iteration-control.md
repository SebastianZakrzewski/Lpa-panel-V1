# Iteration control

Story-level execution rules for LPA Panel. Gates and delivery merge rules: [`implementation-workflow.md`](implementation-workflow.md), [`implementation-management.md`](../implementation/implementation-management.md).

## Branch and PR shape

- **One story = one branch = one pull request** to `integration/panel-v1`.
- Base branch: `integration/panel-v1` (not `main`).
- Do not split one story across multiple PRs by user journey.
- **Stories run sequentially** unless the owner reprioritizes.

## Review rounds

- **`risk: high`:** at most **one** independent `bmad-code-review` round on `composer-2.5` with `fast=false`; then **Winston** (`bmad-agent-architect`) decides merge, REPLAN, or targeted fix.
- **`risk: medium` / `low`:** green local **prepush gate** and CI **11/11** on the PR head (no mandatory independent review).

See [`implementation-workflow.md`](implementation-workflow.md) §2.

## Fixes after review

- Review fixes go to the **same** coding agent on the **same** branch — not a fresh agent.
- After a **CI failure** on the story PR, the **coder holds** the branch until checks are green again (no parallel story starts).

## Pre-approved auto-fix (single push)

One targeted fix push after review is pre-approved when it stays inside story scope and does **not** touch:

- Security findings (escalate; no silent auto-fix),
- Grants/RLS **semantics**,
- **AD-*** / **INV-*** decisions,
- Migration **meaning** beyond fixing a reviewed defect.

Otherwise escalate to Winston and/or the owner before merge.

## Deterministic checks before AI review

Run [`npm run prepush-gate`](implementation-workflow.md) before push; paste output summary in the PR body. CI remains authoritative for full stack checks ([`quality-gates.md`](../implementation/quality-gates.md)).