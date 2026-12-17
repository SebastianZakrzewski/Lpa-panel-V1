---
type: epic
title: "Panel LPA v3 integration hardening"
parent: initiative-panel-lpa-v1
covers: ["E09"]
okrs: ["OKR-1"]
invariants: ["INV-10", "INV-11"]
sources:
  - _bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v3-delta.md
  - _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v3-delta.md
  - docs/engineering/implementation/integration-arch-review-2026-12-17.md
companions:
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/ux-validation-integration-2026-12-17.md
after:
  - epic-panel-lpa-v2
refined: false
risk: high
---

# Panel LPA v3 integration hardening

## Description

Stories 14–18 are done on `integration/panel-v1` at `d170587`. The owner then pushed `1a1cf80`, `fad56d2`, `8549514`, and `3e7547f`. This epic keeps every feature in those commits and every valid leftover from `origin/cursor/ui-design` at `b2bcb0c`. Where that code breaks the architecture, the type checker, or the list/dialog split, the story says to rewrite it. `refined` stays false. This file is not an epic sign-off.

## Outcome

The integration tip typechecks, lints, and passes e2e. A trainer archives only their own facility, after confirmation, and sees an error when it fails. Workshop lists share one dialog and one delete path. The phone Menu shows the same account and role switch as the desktop menu. Admin chrome and auth links catch up to the prototype without breaking W1–W7.

## OKRs

| ID | Measure | How this epic uses it |
| --- | --- | --- |
| OKR-1 | Trainers on the Foundation list submit the month report | No new threshold. The epic only keeps the report path working after the UI commits. |

No rate and no amount is added to git.

## Invariants

- **INV-10 — One report.** Unchanged.
- **INV-11 — Workshop month.** Delete and archive do not write `report_month`. W1 and W2 stay.
- **AD-109 — Facility archive.** Amends A-5. Story 20. Risk high.

## Requirements

Parent sentences are FR-114 (as amended), FR-125, FR-124, FR-127, FR-128, and NFR-08. The architecture review names the rewrite. The UX validation names the leftovers.

- **Story 19** makes CI green and rewrites the Raporty row type and the edit-composer effect.
- **Story 20** hardens Placówki: confirmation, errors, IDOR, dialog title, save back to the list.
- **Story 21** unifies workshop lists, dialogs, `editWorkshop`, and draft delete.
- **Story 22** keeps banners, the list standard, add-button placement, flags, sharp mobile WebP, and restores the phone Menu.
- **Story 23** ports the remaining prototype chrome. It does not port heavy PNGs, the month-picker, or the company-name-only admin cells.

## Boundaries

- No application code in the docs pull request that creates this epic.
- No live database access. Migrations #16–#21, including `20251217010000`, are already on production. Do not apply them again.
- No Linear issue from this draft.
- Do not merge `cursor/ui-design`.
- Do not start stories 14–18 again.
- `panel-rail-header.tsx` is accounted for in story 23 and stays unmounted unless the owner says otherwise.
- No restore-from-archive screen in this epic.

## Notes

- Decision: 2026-12-17 — Owner commits on `integration/panel-v1` are the product source for banners, lists, dialogs, trash, save-return, and mobile WebP. W1–W7 stay.
- Status: drafted. `refined: false`.
