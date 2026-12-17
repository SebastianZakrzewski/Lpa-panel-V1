# ESCALATE — block, one fix, or the owner

Use the escalation table in `{project-root}/docs/engineering/implementation/implementation-management.md`. This file is how to carry it out. A blocked story does not stop the run. Continue other unblocked stories.

`tickets.py` is `uv run "{project-root}/_bmad/method/scripts/tickets.py" --project-root "{project-root}"`.

## Mark blocked

When the story cannot proceed, run:

```bash
uv run "{project-root}/_bmad/method/scripts/tickets.py" --project-root "{project-root}" mark <folder> <ref> blocked --blocked "<reason>"
```

`<folder>` is the epic folder `find` reports. The reason is one sentence. Then tell the owner the ref, the reason, and that the story is blocked. Do not delete the entry. Then follow RUN for the next unblocked story.

## One CI fix attempt

This path is only for a failed required check that is not a security finding, a live database write, a production deploy, a new paid service, or a new or changed `AD-*` / `INV-*`.

Look at the plan's notes and the pull request conversation for a line that a fix attempt was already spent. When it was, do not start another. Mark the story blocked and tell the owner.

When it was not:

1. Send one message to the coding agent on the same branch: the job name, the failing command's relevant output, and the instruction to fix that failure only.
2. Record on the plan, under Notes, `Decision: <date> one CI fix attempt spent on <job name>.`
3. Wait for the checks to run again. A second failure marks the story blocked. Do not send a third message.

The coding run itself does not loop. `bmad-build-auto` halts. This one message is the only automatic attempt.

## Escalate immediately

Do this with no fix attempt when the failure is a security finding, a live database write, a production deploy, a new paid service, or a new or changed `AD-*` / `INV-*`; when the review found a leak; when the story is `risk: high` and Winston has not signed off; or when the work would write to a live database or apply a migration there.

Do not touch the live database. Do not apply a migration to it. That story stops. Continue other unblocked stories.

## What the owner receives

One message:

- Story ref and plain title.
- Pull request number and URL, when one exists.
- The failing job or the decision id (`AD-*` or `INV-*`).
- What the single fix attempt changed, or that none was spent.
- Two or three options.
- One recommended option. Do not take it on the blocked story.

## Winston

For a REPLAN that moves a technical seam, a conflict with an `AD-*` or `INV-*` decision, or `risk: high`, hand off to a new session of the LPA Software Engineer bot (Winston). Do not load `bmad-agent-architect` in this chat.

Give that session the container path, the story path, the conflicting id, and the architect section of `references/context-pack.md`. An `AD-*` change is a proposal until the owner approves it. Coding does not start while that approval is open. Delivery does not squash-merge a `risk: high` story, or a story with an `AD-*` / `INV-*` conflict, until Winston has signed off.
