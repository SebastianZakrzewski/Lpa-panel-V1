---
title: Signed-in navigation rail
type: feature
ticket: '7.2'
created: '2026-12-16'
status: built
baseline_revision: 'e5ede98c942bafc2fa732c4a3ae7d0038e34a563'
route: oneshot
route_source: pinned
risk: medium
review: quick
review_source: pinned
lenses_ran: [quick-self]
review_loop_iteration: 0
context:
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/szyna-navigation-base.html
  - _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** E07.2-REQ-01..29, E07

**Problem:** Signed-in shells use custom `PanelNavLink` chrome and show the trainer left rail only from `lg` (1024px), leaving a dead zone 640–1023px with no rail or dock alignment to DESIGN/SCR-RAIL-01.

**Approach:** Add a named `lpa` variant on FREE `NavItemBase`, wire shells through `sidebar-navigation-base`, set rail to `bg-tertiary` at 244px, and show trainer rail from `sm` (640px) while keeping the dock below 640px.

</frozen-after-approval>

## Implementation Notes

- `NavItemBase` gained optional `variant="lpa"` (default unchanged); `PanelNavLink` now renders LPA `NavItemBase` from `sidebar-navigation-base`.
- Trainer/admin aside: `bg-tertiary`, rail visible from `sm` (640px); SCR-18 header placement uses `sm:hidden` instead of `lg:hidden`.
- Arch spine FREE list: `sidebar-navigation-base` replaces `sidebar-simple`.
- `npm run typecheck` fails on pre-existing `table.tsx` RowProps/`onBlur` clash (unchanged in this story). Lint passes.
- Screenshots (`npm run screenshots`) and full prepush gate not run in this session (owner scoped verification to typecheck+lint).

## Review Triage Log

- quick-self: no findings (requirements E07.2-REQ-01..22 satisfied in diff; deferred E07.2-REQ-23/26 per scoped verification).

## Verification

**Commands:**
- `npm run typecheck` — expected: exit 0
- `npm run lint` — expected: exit 0