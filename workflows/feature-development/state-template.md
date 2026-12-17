# Change request — persistent state

## Location

Each change request owns a folder:

`_bmad-output/change-requests/<YYYY-MM-DD-slug>/state.md`

Example slug: `2026-12-16-navigation-rail`.

## Active change request

An **active** change request is any `state.md` whose frontmatter `status` is **not** `done`.

Before starting a new request, scan `_bmad-output/change-requests/*/state.md`. Resume the newest active file unless the owner directs otherwise.

## Template

Copy into `state.md` and keep updated through the workflow:

```markdown
---
status: active
track: QUICK | FEATURE | MODULE
slug: <YYYY-MM-DD-short-name>
opened: <YYYY-MM-DD>
current_phase: <phase name from workflow.md>
---

# Change request: <title>

## Approvals

| Gate | Approver | Date | Notes |
| --- | --- | --- | --- |
| Track selected | Owner | | |
| Planning artifacts | Owner | | |
| Epic stories (batch) | Owner | | |

## Artifacts

- PRD / delta:
- UX (EXPERIENCE / DESIGN / mockups):
- Architecture (AD / arch-epic):
- Tickets / stories:
- Branches / PRs:

## Open questions

-

## Next step

One sentence: skill to open in a new chat and deliverable.
```

Set `status: done` only when [Completion criteria](../../.agents/skills/feature-development/SKILL.md#completion) in the feature-development skill are met.