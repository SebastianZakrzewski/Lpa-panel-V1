# MONITOR — in-progress stories

Run `tickets.py status`. For each `in_progress` row, and for any story whose pull request is still open:

1. Resolve the branch and the pull request with the host's GitHub interface. When there is no pull request, say so. Do not open one from this procedure; the coding agent does that.
2. Read the required checks with `references/gates.md`.
3. A red check that is not security, database, or production: follow `references/escalate.md` for the single fix attempt.
4. A red check that is security, database, or production, or a leak the review reported: follow `references/escalate.md` with no fix attempt.
5. All jobs green, and the independent review has not run: follow `references/review.md`.
6. All jobs green, and the review did not escalate: tell the owner the pull request is ready. Include the number, the squash reminder, and `(#N)` in the commit title. Do not merge.

Do not set `done` or `dropped`. After a merge the owner asked for, follow `references/linear-sync.md` for that story, then stop. Sofia sets `done` only when the owner says so.

A `blocked` row stays blocked until the owner answers the escalation. Do not clear it because a later check went green.
