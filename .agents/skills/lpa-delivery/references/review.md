# Independent review

Review is **separate** from the coding agent: a new chat/session, no transcript from the coder.

## Review agent

| Setting | Value |
| --- | --- |
| Model | `grok-4.7` (or current repo standard for review tier) |
| Skill | `bmad-code-review` |
| Mode | **thorough** (`workflow.review=thorough` per skill invocation) |
| Scope | The story PR diff (and dependencies only if needed for context) |

The reviewer must **not** see the coding agent's chat history. Pass PR URL, branch name, and story file path only.

## Reviewer checklist (in addition to BMAD lenses)

1. Story requirements and verification matrix covered.
2. Layering and import restrictions (service client only from cron route).
3. Tests: unit for business rules; pgTAP when RLS/policies change.
4. No scope creep beyond the story boundaries.

## Leak grep (mandatory before approving review)

On the PR diff (or branch vs `main`), run checks equivalent to:

```bash
git diff main...HEAD
```

Flag and **block merge recommendation** if the diff introduces:

| Check | Pattern / rule |
| --- | --- |
| Email | Addresses not under `@example.com` or obvious placeholders documented in architecture |
| Money / rates | Currency amounts, rate tables, `grosz` literals tied to real tariffs, bank account numbers |
| Hostnames | Production or staging hostnames (use `example.com` / documented test hosts only in fixtures) |
| Secrets | API keys, JWTs, `service_role`, private keys, `.env` values |

Document leak-grep result in the review summary: **pass** or **fail** with file:line hits.

## Outcomes

- **Pass** → proceed to CI watch; optionally `mark` story `in-review` / `built` per owner policy.
- **Fail** → send findings to a **new** coding-agent pass (one focused fix pass); do not merge.
- **Architecture concern** → Sofia escalates REPLAN / Winston; do not patch around ADs in review.