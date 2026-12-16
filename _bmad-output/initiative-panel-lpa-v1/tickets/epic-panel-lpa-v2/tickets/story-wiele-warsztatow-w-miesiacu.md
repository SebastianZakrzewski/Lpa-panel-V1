---
id: 1
type: story
title: "Wiele warsztatów w miesiącu"
parent: epic-panel-lpa-v2
covers: [FR-14]
invariants: [INV-10, INV-11]
context: [_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v2-delta.md, _bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v2-delta.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/raport-szkic.html, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/raport-szkic-v2.html]
after: []
refined: false
hitl: false
risk: medium
---

# Wiele warsztatów w miesiącu

## Description

The month editor lets the trainer add a second workshop in a month that already has one. This is the known v1 defect. It is not a v2 field change.

## User path

A trainer who already saved one workshop in the open month presses add and edits the new workshop without losing the first.

## Requirements

- **E08-01-REQ-01:** The month editor shall show a way to add another workshop when the month already has one or more workshops.
- **E08-01-REQ-02:** Each workshop in the month shall be reachable for edit. The composer shall not stay bound to the first workshop only.
- **E08-01-REQ-03:** Adding a workshop shall keep the existing workshops in that same report month.
- **E08-01-REQ-04:** A submitted month shall stay read-only. This story shall not add a workshop there.
- **E08-01-REQ-05:** This story shall not add columns, dictionary tables, or a new route.

## Dependencies

Shipped E03 month editor. No v2 migration.

## Out of scope

v2 columns, declaration, Pulpit, Moje warsztaty chrome, facility form.

## Invariants & Boundaries

- Binding invariants: `INV-10`, `INV-11`
- Governing decisions: AD-55
- Must not change v2 fields, Pulpit, facility completeness, or the export. Must not drop the zero-report path.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E08-01-REQ-01, E08-01-REQ-02 | A month that already has one draft workshop | The trainer can add a second workshop and edit each one | Playwright, mobile and desktop |
| E08-01-REQ-03 | Two workshops in one month | Both rows keep the same report month | Vitest integration |
| E08-01-REQ-04 | A submitted month | No add control and no write | Vitest integration |

Verify: On a mobile viewport a trainer with one workshop in an open month adds a second workshop and can edit both.

## References

- parent — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-lpa-v2/epic-panel-lpa-v2.md`
- prd — `_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v2-delta.md`
- architecture — `_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v2-delta.md`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/raport-szkic.html`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/raport-szkic-v2.html`

## Notes

- Decision: 2026-12-16 — Drafted from the owner-accepted architecture package. `refined: false` until Sally, Winston, and the owner accept the epic.
- Risk: medium. Must not change v2 fields, Pulpit, facility completeness, or the export. Must not drop the zero-report path.
