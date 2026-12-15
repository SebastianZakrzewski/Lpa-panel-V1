# Context packs

Load the section for your role and the files it names. Do not load another role's chat, and do not load Linear to learn what a story requires. Paths are relative to the repository root. `{project-root}` in a procedure is that root.

Shared facts for every implementation role:

- [`implementation-management.md`](implementation-management.md)
- [`quality-gates.md`](quality-gates.md)
- Process standards: [`implementation-workflow.md`](../process/implementation-workflow.md), [`db-and-test-pitfalls.md`](../process/db-and-test-pitfalls.md), [`brief-template.md`](../process/brief-template.md)
- [`AGENTS.md`](../../../AGENTS.md) engineering rules, which point at the architecture spine's implementation patterns and testing standard

## Manager (LPA Delivery)

Load:

- This file, the Manager section only when assembling a pack for someone else, plus the shared facts above.
- [`docs/engineering/integrations/linear-policy.md`](../integrations/linear-policy.md). Read it. Do not edit it in a delivery run.
- The active container from `tickets.py status`, then the one story `tickets.py next` puts first under `ready_to_start` or the story the owner named.
- That story's leaf file, far enough to read `hitl`, `risk`, `context:`, `invariants:`, and `after`.

Do not load the coding agent's chat or the reviewer's chat. Do not load the whole architecture spine unless a gate decision or an `AD-*` / `INV-*` conflict needs the source section.

## Coder

Model: `composer-2.5`. Fast off. If the host cannot select that model, stop and tell Delivery. Do not substitute.

Load, before editing:

- The story leaf file, in full.
- Every path in that story's `context:` list, in full. That list is the pack. Do not add files it does not name, except the shared facts above and `AGENTS.md`.
- The plan file `bmad-build` writes beside the story.

Leave Linear unread. One story, one branch `cursor/<story-slug>`, one pull request into `integration/panel-v1`. Do not merge. Do not push to `main` or to `integration/panel-v1`. External services use a local or fake adapter. Add a row to [`integrations-backlog.md`](integrations-backlog.md) for each seam.

## Reviewer

Model: `composer-2.5` with model_params `{"fast": "false"}`. If the host cannot select that model or apply those model_params, stop and tell Delivery. Do not substitute.

Independent review applies only when story `risk` is `high` (see [`implementation-workflow.md`](../process/implementation-workflow.md)). `medium` / `low` merge on green pre-push gate and CI 11/11 without a mandatory review pass. At most **one** review round on `high`; then the architect decides.

This session has not seen the coder's chat. Load:

- The story leaf file and the plan beside it.
- The story's `risk` from the leaf file.
- The diff to review (see tier below).
- The shared facts above and [`implementation-workflow.md`](../process/implementation-workflow.md) tiered review.
- Each `INV-*` id the story names, from the architecture spine's invariants section, and no other decision unless the diff cites it.

| `risk` | Review |
| --- | --- |
| `high` | Full `bmad-code-review` on the PR diff |
| `medium` / `low` | No independent review required; CI **11/11** on head |

The LPA lens checks non-`example.com` emails, amounts and rates, hostnames other than `panel.<foundation-domain>`, secrets and key material, and the named invariants. Do not merge. Do not push to `main` or to `integration/panel-v1`.

## Architect (Winston)

Trigger this pack only for a REPLAN that moves a technical seam, a conflict with an `AD-*` or `INV-*` decision, or a story with `risk: high`. It runs in a separate session (the LPA Software Engineer bot). Delivery does not load Winston inside the delivery chat.

Load:

- The architecture spine, including Accepted decisions and Invariants.
- The story leaf file and the epic architecture note linked from its `context:` list.
- The conflicting passage, quoted, with the `AD-*` or `INV-*` id.

An `AD-*` change is a proposal until the owner approves it. Do not write the story's code and do not merge.
