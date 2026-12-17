# Feature development — routing policy

Classify every change request into exactly one track before loading [`workflow.md`](workflow.md). When criteria overlap, **choose the higher track** (QUICK &lt; FEATURE &lt; MODULE).

## Forced elevation

Any of the following forces **at least FEATURE** and requires **Winston** (`bmad-agent-architect`) before stories:

- Database schema or migration.
- Grants, RLS, or other security-semantics change.
- New or amended **AD-*** architecture decision.

## QUICK

All must hold:

- No new functional requirement (FR) ID; bugfix or tweak within an existing FR only.
- No DB/schema, grants/RLS, or security change.
- No new screen (UI tweak using existing Untitled UI FREE components is allowed).
- Deliverable fits a **single** story, one branch, one PR.

Typical output: bug/tweak story in [`_bmad-output/initiative-panel-lpa-v1/tickets/`](../../_bmad-output/initiative-panel-lpa-v1/tickets/), then developer session.

## FEATURE

Use when extending an **existing** business domain:

- Adds or changes FRs within a domain already in the initiative.
- May add fields, endpoints, or screens.
- May require PRD delta, UX mockups, architecture notes, and multiple stories — but not a new domain.

If UI changes: Sally. If DB/security/AD: Winston before PO stories.

## MODULE

Use when the change introduces or substantially reshapes a **business domain**:

- New roles, data ownership, or cross-cutting capability.
- New external integration or platform surface.
- Work that naturally spans **several epics** or needs discovery before PRD.

Start with Mary (`bmad-agent-analyst`) when discovery is unclear.

## Tie-breaker

If QUICK and FEATURE both seem plausible → **FEATURE**.  
If FEATURE and MODULE both seem plausible → **MODULE**.

Document the chosen track and rationale in change-request [`state.md`](../../_bmad-output/change-requests/) (see [`state-template.md`](state-template.md)).