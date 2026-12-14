# RUN — start the next story

Do this in the delivery session. Do not write the code here.

`{project-root}` is the folder that contains `_bmad/`. `tickets.py` is:

```bash
uv run "{project-root}/_bmad/method/scripts/tickets.py" --project-root "{project-root}"
```

## 1. Read the board

Run `status` and `next` on the active container. If either command fails, stop and report the output.

If `problems`, `drift`, `order_conflict`, `unpinned_after`, or `undeclared_after` is non-empty, stop. Report the key and the rows. Do not start a story on a broken tree.

## 2. Pick the story

Take the first `ready_to_start` row in build order. When the owner named a story, `find` that ref instead and continue only when that row is `ready_to_start`.

When `ready_to_start` is empty, report `ready_to_refine`, `in_progress`, and `blocked`. Do not pull a story forward.

Read the leaf file `find` names. Use its `hitl`, `risk`, `context`, `invariants`, and `after`. When `drift` was empty, the leaf and the entry already agree.

## 3. Start guard

Refuse, and do not open a branch, when any of these is true:

- `hitl` is true and the project owner has not said yes to starting this story in this conversation. A yes for another story does not count.
- A required check on the current `main` SHA is red. Name the job. How to read checks is `references/gates.md`. A SHA with no quality-gates run is not red.
- `risk` is `high` and Winston has not, in a separate session, confirmed that the story needs no `AD-*` change, or the owner has not approved that change. Hand off with `references/escalate.md`. Do not load Winston in this chat.
- The story conflicts with an `AD-*` or `INV-*` decision. Same handoff. Do not edit the decision.

## 4. Hand off to a coding agent

Follow `references/context-pack.md` for the coder. Then start a fresh coding session that has not seen this chat:

- Skill: `bmad-build`. One story, one branch, one pull request into `main`.
- Model: `composer-2.5`, fast off. When the host cannot select that model, stop and tell the owner. Do not substitute.
- The branch name starts with `cursor/` and includes the story slug. The repository allows any suffix.
- The agent loads the context pack and follows `bmad-build`. It does not read Linear for requirements. It does not merge, does not push to `main`, and does not write to a live database.

You do not implement the story in this session. When the pull request exists, follow `references/review.md`, then `references/monitor.md`.

You do not set `done` or `dropped`.
