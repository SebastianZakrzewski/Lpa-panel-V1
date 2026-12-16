# Feature development workflow

Tracks: **QUICK**, **FEATURE**, **MODULE** ([`routing-policy.md`](routing-policy.md)).  
Integration branch: `integration/panel-v1`. Release to `main`: **owner only** ([`implementation-management.md`](../../docs/engineering/implementation/implementation-management.md)).

Persist progress in [`_bmad-output/change-requests/<slug>/state.md`](state-template.md).

## Verification (all tracks)

Before merge to `integration/panel-v1`:

- Local [`npm run prepush-gate`](../../docs/engineering/process/implementation-workflow.md) exit 0; paste summary in PR body.
- CI **11/11** on PR head ([`quality-gates.md`](../../docs/engineering/implementation/quality-gates.md)).
- Visual check vs approved mockups at **1280** and **390** when UI changed.
- Review per tier: [`implementation-workflow.md`](../../docs/engineering/process/implementation-workflow.md) §2 and [`iteration-control.md`](../../docs/engineering/process/iteration-control.md).

Merge / delivery: [`lpa-delivery`](../../.agents/skills/lpa-delivery/SKILL.md) when automated delivery is allowed.

---

## QUICK track

| Phase | Entry | Outputs (paths) | Exit gate | Approver |
| --- | --- | --- | --- | --- |
| **Story** | Routed QUICK; bug/tweak scoped | Story markdown + `tickets.toml` under [`_bmad-output/initiative-panel-lpa-v1/tickets/`](../../_bmad-output/initiative-panel-lpa-v1/tickets/) | Testable AC; `risk` tag | Sofia (`bmad-agent-po`) |
| **Develop** | Story `ready` | Branch `cursor/…` from `integration/panel-v1`, one PR | `prepush-gate` green | Amelia (`bmad-agent-dev`) |
| **Verify** | PR open | Green CI; visual check if UI | Tiered review rules | CI / Winston if `high` |
| **Merge** | Verify pass | Squash to `integration/panel-v1` `(#N)`; ticket `done` | Gates green | Delivery / owner per policy |
| **Docs** | If decisions changed | [`autonomous-decisions.md`](../../docs/engineering/implementation/autonomous-decisions.md) etc. | Consistent with code | Owner if material |

---

## FEATURE track

| Phase | Entry | Outputs (paths) | Exit gate | Approver |
| --- | --- | --- | --- | --- |
| **PRD delta** | FEATURE routed | Delta under [`prd-panel-lpa-v1/`](../../_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/) | Owner accepts product decisions | Owner |
| **UX** (if UI) | PRD delta approved | [`EXPERIENCE.md`](../../_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md), [`DESIGN.md`](../../_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md), mockups 1280+390 | Owner reviewed mockups | Owner |
| **Architecture** (if DB/security/new AD) | PRD (+ UX if UI) | [`architecture-panel-lpa-v1.md`](../../_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md), `arch-epic-*`, migrations plan | Owner approves DB/grants/RLS/security | Owner |
| **Stories** | Prior phases done | Epic stories in `tickets/`; design-application story; validation PO → Sally → Winston | Owner approves epic stories in one move | Owner |
| **Develop** | One `ready` story | 1 story = 1 branch = 1 PR; TDD | `prepush-gate` green | Amelia |
| **Verify** | PR open | CI 11/11; mockup check; review tier | Per §2 | CI / Winston |
| **Merge** | Verify pass | Squash to integration; update ticket status | Green gates | Delivery / owner |
| **Docs** | As needed | PRD/arch/ticket alignment | Repo truth | Owner if AD/INV |

John (`bmad-agent-pm`) may author PRD deltas when product discovery exceeds PO slicing; default PO remains Sofia.

---

## MODULE track

| Phase | Entry | Outputs (paths) | Exit gate | Approver |
| --- | --- | --- | --- | --- |
| **Discovery** | MODULE routed | Brief / analysis in [`_bmad-output/`](../../_bmad-output/) | Problem and scope agreed | Owner + Mary (`bmad-agent-analyst`) |
| **PRD** | Discovery done | PRD or major delta in [`prd-panel-lpa-v1/`](../../_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/) | Owner accepts | Owner |
| **UX** | PRD approved | Epic or system UX artifacts + mockups | Owner reviewed mockups | Owner |
| **Architecture** | PRD + UX | Spine + epic arch; AD entries; RLS plan | Owner approves security/DB | Owner |
| **Epics/stories** | Arch approved | Program/epic tree [`tickets/`](../../_bmad-output/initiative-panel-lpa-v1/tickets/); batch validation | Owner approves stories | Owner |
| **Develop** | Sequential `ready` stories | One story per PR | prepush + TDD | Amelia |
| **Verify** | Per story PR | CI + tiered review + visual | §2 | CI / Winston |
| **Merge** | Per story | Integration branch updated | Green | Delivery / owner |
| **Docs** | Epic/program close | Artifacts + [`state.md`](state-template.md) `done` | Complete | Owner |

---

## Release (all tracks)

- PR `integration/panel-v1` → `main`: **owner only**, after explicit end-of-epics list.
- Vercel preview on integration PRs; production deploy per owner checklist ([`implementation-management.md`](../../docs/engineering/implementation/implementation-management.md)).

## Linear

Mirror only **after** planning artifacts are owner-approved. Repository remains source of truth ([`linear-policy.md`](../../docs/engineering/integrations/linear-policy.md)).