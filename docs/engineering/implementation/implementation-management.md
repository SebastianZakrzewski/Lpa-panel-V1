# Implementation management

Status: active. Owner-approved 2026-12-14. This file is the lifecycle for implementation. The ticket tree in the repository remains the source of truth. Linear is an operational mirror only, under [`docs/engineering/integrations/linear-policy.md`](../integrations/linear-policy.md).

LPA Delivery is Sofia (`bmad-agent-po`) plus `.agents/skills/lpa-delivery/`. The procedures live in that skill. This file is the policy those procedures follow.

## Lifecycle

1. Sofia has already sliced the work. A story is ready when `tickets.py next` lists it under `ready_to_start` and its leaf is refined.
2. Delivery reads `hitl` and `risk` from the story (the leaf file wins when `tickets.py` reports drift; drift is fixed before a start).
3. A story with `risk: high`, a REPLAN, or a conflict with an `AD-*` or `INV-*` decision goes to Winston first. See Roles.
4. Delivery starts the story or refuses it. See Approvals.
5. A coding agent follows `bmad-build` on one branch and opens one pull request.
6. A different agent follows `bmad-code-review` in a separate session.
7. Delivery monitors CI and blocks. See Escalation.
8. The project owner merges. Delivery then mirrors state to Linear and reports. Sofia sets `done` or `dropped` only when the owner says so.

`tickets.py` is `uv run "{project-root}/_bmad/method/scripts/tickets.py" --project-root "{project-root}"`.

## Roles

| Role | Who | Does | Does not |
| --- | --- | --- | --- |
| Implementation management | LPA Delivery (Sofia + `lpa-delivery`) | Picks the next story (`tickets.py next` / `status`), starts allowed work, monitors, enforces gates, mirrors Linear one way, escalates | Write code, merge, push, change an architecture decision, load another agent inside this chat, set `done` or `dropped` |
| Architecture oversight | Winston, through the LPA Software Engineer bot (principal engineer), in a separate session | Reviews a REPLAN that moves a technical seam, any conflict with an `AD-*` or `INV-*` decision, and every story with `risk: high` | Write the story's code, merge, or change an `AD-*` decision without the owner |
| Coding | A cloud coding agent running `bmad-build` | One story, one branch, one pull request. Model `composer-2.5`, fast off. Context from the story's `context:` list | Read Linear for requirements, merge, touch a live database, see the reviewer's chat |
| Independent review | A separate session running `bmad-code-review` (thorough), model `grok-4.7` | Reviews the diff without the coder's chat. Adds the public-repo leak check and the story's `INV-*` checks | Share the coder's conversation, merge, treat a leak as optional |
| Project owner | The owner | Says yes before a `hitl: true` story starts. Approves every merge. Approves every critical, security, database, or production change, and every `AD-*` change | Write the implementation or review it in the coding agent's chat |

Sofia's standing rules stay in force: she never loads `bmad-agent-pm`, `bmad-agent-ux-designer`, or `bmad-agent-architect` inside her own chat, she sets `done` or `dropped` only on the owner's word, and she never pushes.

## State ownership

| State | Owner of the write |
| --- | --- |
| Story text, `hitl`, `risk`, `context:` | Sofia, in the repo story file and `tickets.toml` |
| Ready to start | Derived by `tickets.py next`. Nobody hand-writes it |
| Start of a story with `hitl: false` | Delivery, after the start guard in Approvals |
| Start of a story with `hitl: true` | The owner says yes, then Delivery starts it |
| In progress, on the plan | The coding agent, through `bmad-build` |
| Blocked | Delivery: `tickets.py mark <id> blocked --blocked "<reason>"` |
| Pull request | The coding agent. One story, one branch, one PR into `main` |
| Merge | The owner only. Squash merge. The commit title includes `(#N)` for that pull request |
| `done` or `dropped` on the ticket | Sofia, only after the owner says so. Closure checks do not set it by themselves |
| Linear card state and links | Delivery, one way, onto SEL-200 through SEL-211. See the skill's `linear-sync.md` |
| `AD-*` / `INV-*` text | Winston proposes in a separate session. An `AD-*` change needs the owner's approval. The architecture spine stays the record |

Agents never apply migrations and never write to a live database. Tests use a clean ephemeral Supabase, as the architecture spine already requires.

## Approvals

- **Start.** `hitl: false`: Delivery may start the story. `hitl: true`: stop until the owner has said yes to starting that story. A yes for a different story does not carry over.
- **Main is red.** Do not start a new story while a required check on the current `main` SHA is red. Name the check. How those checks are read is [`quality-gates.md`](quality-gates.md). A SHA with no quality-gates run is not red.
- **Merge.** Always the owner, including when Delivery started the story. Squash. Title includes `(#N)`.
- **Critical changes.** Architecture, security, database schema, and production changes need the owner's approval before the work proceeds. Delivery escalates these immediately and does not spend the automatic CI-fix attempt on them.
- **Architecture decisions.** A change to an `AD-*` decision needs the owner's approval. Delivery does not edit the decision.

## Escalation

| Condition | What Delivery does |
| --- | --- |
| Story cannot proceed | `tickets.py mark <id> blocked --blocked "<reason>"`, then tell the owner. One reason, dated in the message |
| A CI check on the story's pull request failed, and the failure is not security, database, or production | At most one automatic fix attempt by the coding agent on the same branch. A second failure escalates with the diagnosis and the options. Do not loop |
| Security, database, or production failure, or a leak the review found | Escalate immediately. No automatic fix attempt. Do not touch the live database |
| `risk: high` | Do not hand the story to a coding agent until Winston, in a separate session, has confirmed it does not require an `AD-*` change, or the owner has approved that change |
| Conflict with an `AD-*` or `INV-*` decision | Stop. Hand the conflict to Winston in a separate session. Do not load Winston here |
| REPLAN | Sofia's REPLAN path. Technical seams go to Winston in a separate session. Product or UX gaps go to John or Sally in a fresh chat, as Sofia already requires |
| Required check missing on a pull request that is otherwise ready | Not green. Do not ask the owner to merge. Report which gate has no check |
| Model the role requires is unavailable | Stop and tell the owner. Do not substitute a model |

The diagnosis names the failing check, the story ref, the pull request, what the one fix attempt changed if it happened, and two or three options. Delivery recommends one option and does not take it.

## Where the rest lives

- Quality gates, and how CI checks map onto them: [`quality-gates.md`](quality-gates.md). The gate list itself is the architecture spine, not this folder.
- What each role loads: [`context-packs.md`](context-packs.md).
- Procedures: `.agents/skills/lpa-delivery/`.
