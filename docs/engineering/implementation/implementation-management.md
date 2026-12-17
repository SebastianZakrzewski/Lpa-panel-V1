# Implementation management

Status: active. Owner-approved 2026-12-14. Autonomous mode is active from 2026-12-14. This file is the lifecycle for implementation. The ticket tree in the repository remains the source of truth. Linear is an operational mirror only, under [`docs/engineering/integrations/linear-policy.md`](../integrations/linear-policy.md).

LPA Delivery is Sofia (`bmad-agent-po`) plus `.agents/skills/lpa-delivery/`. The procedures live in that skill. This file is the policy those procedures follow.

## Autonomous mode (active from 2026-12-14)

The owner mandate for E01–E06 (stories SEL-200 through SEL-211) is one autonomous run. Delivery implements every epic on `integration/panel-v1`. The owner reviews once, after that run, on the single pull request into `main`. There is no per-story owner approval and no per-story owner merge.

- **Base branch.** Story pull requests target `integration/panel-v1`. They do not target `main`. One story, one branch `cursor/<story-slug>`, one pull request.
- **Merge by Delivery.** LPA Delivery squash-merges a story pull request into `integration/panel-v1` when every condition below holds. The commit title includes `(#N)` for that pull request. Coding agents and review agents do not merge, and they do not push to `main` or to `integration/panel-v1`.
  1. All 11 required checks are green on the pull request head. The check names are the jobs in [`.github/workflows/quality-gates.yml`](../../../.github/workflows/quality-gates.yml). A missing job is not green.
  2. Tiered independent review on **grok-4.7** with model_params `{"fast": "false", "reasoning_effort": "medium"}` (reasoning medium, not high; never fast mode or Composer), with no blocking findings, and the public-repo leak check passed:
     - **`risk: high`:** separate `bmad-code-review` session, review `thorough`, full pull request diff (first round) or full diff since story start when appropriate.
     - **`risk: medium` / `low`:** CI 11/11 green, plus a separate `bmad-code-review` session on the **diff only** (first round: full PR diff; follow-up rounds: diff since the previous reviewed head only). Review depth follows the diff-only brief in [`brief-template.md`](../process/brief-template.md), not `thorough` over unchanged files.
     - **Follow-up review rounds** (any risk): diff since the previous reviewed head only. Maximum two review rounds per pull request, then REPLAN. See [`implementation-workflow.md`](../process/implementation-workflow.md).
  3. Tests cover the story's acceptance criteria and its `INV-*` checks.
  4. For a `risk: high` story, or any conflict with an `AD-*` or `INV-*` decision, Winston (the LPA Software Engineer bot) has signed off in a separate session. A pre-start sign-off still covers the merge when the diff adds no new `AD-*` or `INV-*` conflict. A conflict found later needs a new sign-off before the merge.
- **`hitl: true`.** The owner pre-approved every `hitl: true` story for this run. Delivery starts those stories without asking.
- **Continue on block.** A failed required check gets one automatic fix attempt on the same branch. A second failure marks the story blocked with one reason and reports that reason to the owner. Delivery continues with other unblocked stories in the meantime.
- **Stop the story.** Security findings, anything that needs a live database write, a production deploy, a new paid service, a new `AD-*` decision, or a change to an `AD-*` or `INV-*` decision go to the owner. That story stops. Delivery does not spend the automatic fix attempt on them. Other unblocked stories continue.
- **Integrations last.** Every external service sits behind a small adapter interface with a local or fake implementation used in dev and CI. Examples: email to a console or local mailbox (Supabase Inbucket), Turnstile test keys or a verify-always fake, a Sentry no-op, a backup job writing to a local directory. No real credentials and no calls to real external services. Each seam is a row in [`integrations-backlog.md`](integrations-backlog.md): service, adapter path, env vars the owner supplies, and the story that introduced it. The owner wires those rows at the end.
- **Database.** Delivery and coding agents never touch the live Supabase project. Migrations run only in the CI or local Supabase stack.
- **Ticket state after a story merge.** Delivery sets that story `done` with `tickets.py mark` on `integration/panel-v1`. When every story in an epic is `done`, Delivery sets that epic file `status: done` so the next epic's gate opens. `dropped` still waits for the owner. The initiative stays open until the owner merges the final pull request.
- **Final step.** When all 12 stories are merged into `integration/panel-v1`, Delivery opens one pull request from `integration/panel-v1` into `main`. The body has a summary per story and the integrations backlog. Only the owner merges that pull request.
- **Models.** Coding uses `composer-2.5` with fast mode off (model_params `fast: "false"`), and no other coding model. Review uses `grok-4.7` with model_params `{"fast": "false", "reasoning_effort": "medium"}` (string values; reasoning medium, not high). When the host cannot select the model the role requires or cannot apply the role's model_params, Delivery stops and tells the owner. Delivery does not substitute a model. No agent in this process runs in fast mode.
- **Session prompts.** Every coding and review prompt must include this line verbatim: "Subagents only on grok-4.7 medium fast off; if the model can't be set, run lenses sequentially yourself." Independent review also applies the LPA model rule in `_bmad/custom/bmad-code-review.toml` (including lens subagents on `grok-4.7`, reasoning medium, fast off).

## Lifecycle

1. Sofia has already sliced the work. A story is ready when `tickets.py next` lists it under `ready_to_start` and its leaf is refined.
2. Delivery reads `hitl` and `risk` from the story (the leaf file wins when `tickets.py` reports drift; drift is fixed before a start).
3. A story with `risk: high`, a REPLAN, or a conflict with an `AD-*` or `INV-*` decision goes to Winston first. See Roles. Winston's sign-off is also a merge condition for those stories. See Autonomous mode.
4. Delivery starts the story. For this run, `hitl: true` is already approved. See Approvals.
5. A coding agent follows `bmad-build` on one branch `cursor/<story-slug>` and opens one pull request into `integration/panel-v1`.
6. A different agent follows tiered `bmad-code-review` in a separate session (`risk: high` → full/`thorough`; `risk: medium` or `low` → diff-only after CI 11/11).
7. Delivery monitors CI and blocks. See Escalation. A blocked story does not stop the other stories.
8. When the merge conditions in Autonomous mode hold, Delivery squash-merges into `integration/panel-v1`, sets the story `done`, and mirrors Linear. Sofia sets `dropped` only when the owner says so.
9. When all 12 stories are on `integration/panel-v1`, Delivery opens the one pull request into `main`. The owner merges that pull request and reviews the run once.

`tickets.py` is `uv run "{project-root}/_bmad/method/scripts/tickets.py" --project-root "{project-root}"`.

## Roles

| Role | Who | Does | Does not |
| --- | --- | --- | --- |
| Implementation management | LPA Delivery (Sofia + `lpa-delivery`) | Picks the next story (`tickets.py next` / `status`), starts allowed work including pre-approved `hitl: true` stories, monitors, enforces gates, squash-merges a story pull request into `integration/panel-v1` when Autonomous mode allows it, sets `done` after that merge, mirrors Linear one way, escalates, continues other stories after a block, opens the final pull request into `main` | Write code, merge into `main`, push to `main`, change an architecture decision, load another agent inside this chat, set `dropped` |
| Architecture oversight | Winston, through the LPA Software Engineer bot (principal engineer), in a separate session | Reviews a REPLAN that moves a technical seam, any conflict with an `AD-*` or `INV-*` decision, and every story with `risk: high`. Signs off before Delivery merges those stories | Write the story's code, merge, or change an `AD-*` decision without the owner |
| Coding | A cloud coding agent running `bmad-build` | One story, one branch `cursor/<story-slug>`, one pull request into `integration/panel-v1`. Model `composer-2.5` with fast mode off (model_params `fast: "false"`). Context from the story's `context:` list. Local or fake adapters only, with a row in the integrations backlog | Read Linear for requirements, merge, push to `main` or to `integration/panel-v1`, touch a live database, call a real external service, see the reviewer's chat |
| Independent review | A separate session running `bmad-code-review` on **grok-4.7** with model_params `{"fast": "false", "reasoning_effort": "medium"}` | **`risk: high`:** review `thorough`, full PR scope. **`risk: medium` / `low`:** diff-only after CI 11/11. Follow-ups: diff since last reviewed head. Leak check and story `INV-*` checks. No blocking findings | Share the coder's conversation, merge, push to `main` or to `integration/panel-v1`, treat a leak as optional |
| Project owner | The owner | Pre-approved this autonomous run, including every `hitl: true` story. Reviews once, on the final pull request. Merges only `integration/panel-v1` into `main`. Approves a live database write, a production deploy, a new paid service, and every new or changed `AD-*` decision. Wires the integrations backlog at the end | Per-story start approval or per-story merge during this run |

Sofia's standing rules stay in force for the delivery chat: she never loads `bmad-agent-pm`, `bmad-agent-ux-designer`, or `bmad-agent-architect` inside her own chat, and she never pushes to `main`. Story `done` and epic `status: done` during this run follow Autonomous mode so the next epic gate can open. `dropped` still waits for the owner's word.

## State ownership

| State | Owner of the write |
| --- | --- |
| Story text, `hitl`, `risk`, `context:` | Sofia, in the repo story file and `tickets.toml` |
| Ready to start | Derived by `tickets.py next`. Nobody hand-writes it |
| Start of a story, including `hitl: true` | Delivery, under the start guard in Approvals. `hitl: true` is pre-approved for this run |
| In progress, on the plan | The coding agent, through `bmad-build` |
| Blocked | Delivery: `tickets.py mark <id> blocked --blocked "<reason>"`, then the owner is told, and other unblocked stories continue |
| Pull request | The coding agent. One story, one branch `cursor/<story-slug>`, one pull request into `integration/panel-v1` |
| Merge of a story pull request | Delivery, into `integration/panel-v1` only, when every Autonomous mode merge condition holds. Squash merge. The commit title includes `(#N)` |
| Merge of `integration/panel-v1` into `main` | The owner only, on the one final pull request |
| `done` on a story | Delivery, on `integration/panel-v1`, after the story pull request is squash-merged |
| `done` on an epic | Delivery, on the epic file, after every story in that epic is `done` |
| `dropped` on the ticket | Sofia, only after the owner says so |
| Linear card state and links | Delivery, one way, onto SEL-200 through SEL-211. See the skill's `linear-sync.md` |
| `AD-*` / `INV-*` text | Winston proposes in a separate session. An `AD-*` change needs the owner's approval. The architecture spine stays the record |
| Integrations backlog row | The story that adds the adapter. The owner fills the real env vars at the end |

Agents never apply migrations and never write to a live database. Tests use a clean ephemeral Supabase, as the architecture spine already requires.

## Approvals

- **Start.** Delivery may start the story, including when `hitl: true`. The owner pre-approved those stories for this run on 2026-12-14. A start still waits when the integration branch is red, when `risk: high` lacks Winston's sign-off, or when the story conflicts with an `AD-*` or `INV-*` decision.
- **Integration branch is red.** Do not start a new story while a required check on the current `integration/panel-v1` SHA is red. Name the check. How those checks are read is [`quality-gates.md`](quality-gates.md). A SHA with no quality-gates run is not red.
- **Story merge.** Delivery, under Autonomous mode. Squash into `integration/panel-v1`. Title includes `(#N)`.
- **Final merge.** The owner, and only the owner, merges `integration/panel-v1` into `main`.
- **Critical changes.** A live database write, a production deploy, a new paid service, and a new or changed `AD-*` decision need the owner's approval before that story proceeds. Delivery escalates these immediately and does not spend the automatic CI-fix attempt on them. Migrations on the CI or local Supabase stack are part of the story and do not need a separate approval.
- **Architecture decisions.** A change to an `AD-*` or `INV-*` decision needs the owner's approval. Delivery does not edit the decision.

## Escalation

| Condition | What Delivery does |
| --- | --- |
| Story cannot proceed | `tickets.py mark <id> blocked --blocked "<reason>"`, then tell the owner. One reason, dated in the message. Continue other unblocked stories |
| A CI check on the story's pull request failed, and the failure is not security, a live database write, a production deploy, a new paid service, or an `AD-*` / `INV-*` change | At most one automatic fix attempt by the coding agent on the same branch. A second failure marks the story blocked with the diagnosis and tells the owner. Do not loop. Continue other unblocked stories |
| Security finding, live database write, production deploy, new paid service, new `AD-*`, or a change to an `AD-*` or `INV-*` | Escalate immediately. No automatic fix attempt. That story stops. Do not touch the live database. Continue other unblocked stories |
| `risk: high` | Do not hand the story to a coding agent until Winston, in a separate session, has confirmed it does not require an `AD-*` change, or the owner has approved that change. Do not squash-merge until Winston has signed off |
| Conflict with an `AD-*` or `INV-*` decision | Stop that story. Hand the conflict to Winston in a separate session. Do not load Winston here. Do not edit the decision |
| REPLAN | Sofia's REPLAN path. Technical seams go to Winston in a separate session. Product or UX gaps go to John or Sally in a fresh chat, as Sofia already requires |
| Required check missing on a pull request that is otherwise ready | Not green. Do not merge the story. Report which gate has no check |
| Model the role requires is unavailable | Stop and tell the owner. Do not substitute a model |

The diagnosis names the failing check, the story ref, the pull request, what the one fix attempt changed if it happened, and two or three options. Delivery recommends one option and does not take it on the blocked story. Other unblocked stories keep moving.

## Where the rest lives

- Pre-push gate, tiered review, story sizing, and brief shape: [`../process/implementation-workflow.md`](../process/implementation-workflow.md).
- Quality gates, and how CI checks map onto them: [`quality-gates.md`](quality-gates.md). The gate list itself is the architecture spine, not this folder.
- External seams the owner wires at the end: [`integrations-backlog.md`](integrations-backlog.md).
- What each role loads: [`context-packs.md`](context-packs.md).
- Procedures: `.agents/skills/lpa-delivery/`.
- UI correct-course status on `integration/panel-v1` (stories 14–18 merged, local owner session not committed): [`ui-design-integration-status.md`](ui-design-integration-status.md). Read it before starting another UI story or merging `cursor/ui-design`.
