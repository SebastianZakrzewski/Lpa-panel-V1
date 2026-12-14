# ESCALATE — block, one fix, or the owner

Use the escalation table in `{project-root}/docs/engineering/implementation/implementation-management.md`. This file is how to carry it out.

`tickets.py` is `uv run "{project-root}/_bmad/method/scripts/tickets.py" --project-root "{project-root}"`.

## Mark blocked

When the story cannot proceed, run:

```bash
uv run "{project-root}/_bmad/method/scripts/tickets.py" --project-root "{project-root}" mark <folder> <ref> blocked --blocked "<reason>"
```

`<folder>` is the epic folder `find` reports. The reason is one sentence. Then tell the owner the ref, the reason, and that the story is blocked. Do not delete the entry.

## One CI fix attempt

This path is only for a failed required check that is not security, the database, or production.

Look at the plan's notes and the pull request conversation for a line that a fix attempt was already spent. When it was, do not start another. Escalate.

When it was not:

1. Send one message to the coding agent on the same branch: the job name, the failing command's relevant output, and the instruction to fix that failure only.
2. Record on the plan, under Notes, `Decision: <date> one CI fix attempt spent on <job name>.`
3. Wait for the checks to run again. A second failure escalates. Do not send a third message.

The coding run itself does not loop. `bmad-build-auto` halts. This one message is the only automatic attempt.

## Escalate immediately

Do this with no fix attempt when the failure is security, the database, or production; when the review found a leak or an `INV-*` conflict; when the story is `risk: high` and Winston has not cleared it; or when the work would write to a live database or apply a migration there.

Do not touch the live database. Do not apply a migration to it.

## What the owner receives

One message:

- Story ref and plain title.
- Pull request number and URL, when one exists.
- The failing job or the decision id (`AD-*` or `INV-*`).
- What the single fix attempt changed, or that none was spent.
- Two or three options.
- One recommended option. Do not take it.

## Winston

For a REPLAN that moves a technical seam, a conflict with an `AD-*` or `INV-*` decision, or `risk: high`, hand off to a new session of the LPA Software Engineer bot (Winston). Do not load `bmad-agent-architect` in this chat.

Give that session the container path, the story path, the conflicting id, and the architect section of `references/context-pack.md`. An `AD-*` change is a proposal until the owner approves it. Coding does not start while that approval is open.
