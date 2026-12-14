# REVIEW — independent review

The reviewer is a new session. It does not receive this chat, the coding agent's chat, or a summary of how the code was written.

## 1. Confirm the handoff

You need the story leaf path, the plan path beside it, the pull request number, and the branch. When any of these is missing, stop and get it from `tickets.py find` and the host's GitHub interface. Do not review from memory.

## 2. Start the session

- Skill: `bmad-code-review`, review `thorough`. The team override locks `thorough` and adds the `lpa-leak-and-invariants` lens (emails outside `example.com`, amounts and rates, hostnames other than `panel.<foundation-domain>`, secrets and key material, and the `INV-*` ids the story names).
- Model: `grok-4.7`. When the host cannot select that model, stop and tell the owner. Do not substitute.
- Context: the reviewer section of `references/context-pack.md`.
- The session may apply an ordinary patch finding on the story branch. It does not merge and does not push to `main`. A security, database, or production finding is reported, not fixed in that session. Delivery then follows `references/escalate.md` with no automatic fix attempt.

## 3. Bring the result back

Record whether the review found nothing, left patch findings on the branch, or escalated. You do not re-review the diff in this chat. When the review changed the branch, the pull request's checks must run again before the owner is asked to merge. Follow `references/gates.md`.
