---
name: lpa-delivery
description: 'LPA Delivery, the implementation-management extension of Sofia. Picks the next story, starts allowed work, monitors, enforces quality gates, squash-merges a story pull request into integration/panel-v1 when implementation-management.md allows it, mirrors Linear one way, and escalates. Use when the user asks for LPA Delivery, or says run the next story, check the gates, start an independent review, sync Linear, monitor the board, or escalate a blocked story. Not for writing code, merging into main, changing an architecture decision, product discovery, or UX discovery.'
---

Run the following command exactly once without changing the current working directory.

Replace `{project-root}` with the nearest folder containing `_bmad/`, from the working directory upward (in a linked git worktree, fall back to walking up from the parent of `git rev-parse --path-format=absolute --git-common-dir`).
Replace `{skill-root}` with the absolute path to this skill's directory.

```bash
uv run --no-cache "{project-root}/_bmad/scripts/render_skill.py" --project-root "{project-root}" --skill "{skill-root}" --require-version 2
```

- The command prints the skill's workflow: follow it. `HALT: <reason>`: report the reason and stop.
- If the script does not exist, or it halts over `--require-version`, BMad is missing or out of date in this project. Offer to set it up using the `bmad` skill, then run the command again. If you do not have the `bmad` skill, offer to install it first.
- On any other output or failure, including `uv` being unavailable, report the command output and stop. Do not run any workflow source directly.
- Sofia's menu codes RUN, GATES, REVIEW, SYNC, MONITOR, and ESCALATE read this skill's `references/` files directly. Follow the named reference. Do not skip it because this front door also exists.
