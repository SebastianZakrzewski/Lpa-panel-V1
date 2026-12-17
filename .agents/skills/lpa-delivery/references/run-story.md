# RUN — start the next story

Do this in the delivery session. Do not write the code here. Autonomous mode is in `{project-root}/docs/engineering/implementation/implementation-management.md`. Follow it.

`{project-root}` is the folder that contains `_bmad/`. `tickets.py` is:

```bash
uv run "{project-root}/_bmad/method/scripts/tickets.py" --project-root "{project-root}"
```

## 1. Read the board

Run `status` and `next` on the active container. If either command fails, stop and report the output.

If `problems`, `drift`, `order_conflict`, `unpinned_after`, or `undeclared_after` is non-empty, stop. Report the key and the rows. Do not start a story on a broken tree.

## 2. Pick the story

Take the first `ready_to_start` row in build order. When the owner named a story, `find` that ref instead and continue only when that row is `ready_to_start`.

When `ready_to_start` is empty, report `ready_to_refine`, `in_progress`, and `blocked`. Do not pull a story forward. A blocked story stays blocked. Start the next unblocked story when one is ready.

Read the leaf file `find` names. Use its `hitl`, `risk`, `context`, `invariants`, and `after`. When `drift` was empty, the leaf and the entry already agree.

## 3. Start guard

Refuse, and do not open a branch, when any of these is true:

- A required check on the current `integration/panel-v1` SHA is red. Name the job. How to read checks is `references/gates.md`. A SHA with no quality-gates run is not red.
- `risk` is `high` and Winston has not, in a separate session, confirmed that the story needs no `AD-*` change, or the owner has not approved that change. Hand off with `references/escalate.md`. Do not load Winston in this chat.
- The story conflicts with an `AD-*` or `INV-*` decision. Same handoff. Do not edit the decision.

`hitl: true` is pre-approved for this autonomous run. Start the story without asking the owner.

## 4. Hand off to a coding agent

Follow `references/context-pack.md` for the coder. Then start a fresh coding session that has not seen this chat:

- Skill: `bmad-build`. One story, one branch `cursor/<story-slug>`, one pull request into `integration/panel-v1`.
- Model: `composer-2.5`, fast off. When the host cannot select that model, stop and tell the owner. Do not substitute.
- The agent loads the context pack and follows `bmad-build`. It does not read Linear for requirements. It does not merge, does not push to `main` or to `integration/panel-v1`, and does not write to a live database. External services use a local or fake adapter and a row in `docs/engineering/implementation/integrations-backlog.md`.

You do not implement the story in this session. When the pull request exists, follow `references/review.md`, then `references/monitor.md`.

You set `done` only after the squash-merge into `integration/panel-v1`, as implementation-management.md describes. You do not set `dropped`.
