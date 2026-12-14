# REVIEW — independent review

The reviewer is a new session. It does not receive this chat, the coding agent's chat, or a summary of how the code was written. Merge conditions are in `{project-root}/docs/engineering/implementation/implementation-management.md`.

## 1. Confirm the handoff

You need the story leaf path, the plan path beside it, the pull request number, and the branch. When any of these is missing, stop and get it from `tickets.py find` and the host's GitHub interface. Do not review from memory.

## 2. Start the session

- Skill: `bmad-code-review`, review `thorough`. The team override locks `thorough` and adds the `lpa-leak-and-invariants` lens (emails outside `example.com`, amounts and rates, hostnames other than `panel.<foundation-domain>`, secrets and key material, and the `INV-*` ids the story names).
- Model: `grok-4.7` with model_params `{"fast": "false", "reasoning_effort": "medium"}` (string values; reasoning medium, not high). Never fast. When the host cannot apply those model_params, stop and tell the owner. Do not substitute.
- Prompt: include verbatim in the review session prompt: "Subagents only on grok-4.7 medium fast off; if the model can't be set, run lenses sequentially yourself." The `bmad-code-review` team override in `_bmad/custom/bmad-code-review.toml` states the full LPA model rule for the skill and its lens subagents.
- Context: the reviewer section of `references/context-pack.md`.
- The session may apply an ordinary patch finding on the story branch. It does not merge and does not push to `main` or to `integration/panel-v1`. A security, database, or production finding is reported, not fixed in that session. Delivery then follows `references/escalate.md` with no automatic fix attempt.

## 3. Bring the result back

Record whether the review found nothing, left patch findings on the branch, or escalated. You do not re-review the diff in this chat.

A blocking finding, or a failed public-repo leak check, stops the story merge. Follow `references/escalate.md`.

When the review reports no blocking findings and the leak check passed, and the branch changed, the pull request's checks must run again. Follow `references/gates.md`. Delivery squash-merges only when implementation-management.md says every merge condition holds. Delivery does not ask the owner to merge the story.
