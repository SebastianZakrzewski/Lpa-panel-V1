---
id: 9
type: story
title: "Warsztaty w placówce"
parent: epic-panel-lpa-v2
covers: [FR-112, FR-113, FR-114, FR-115, FR-116, FR-121, FR-122]
invariants: [INV-7, INV-11]
context: [_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v2-delta.md, _bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v2-delta.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/placowka-v2.html, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/raport-szkic-v2-nowa-z-placowki.html, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/wybor-miesiaca-dialog.html]
after: [8]
refined: false
hitl: false
risk: medium
---

# Warsztaty w placówce

## Description

Trainer facility detail shows „Warsztaty w tej placówce” above the form, with a year count, add, and a link into the filtered workshop list.

## User path

A trainer on a facility adds a workshop for an open month with that facility preselected, or opens the filtered list. An administrator does not see the add control.

## Requirements

- **E08-09-REQ-01:** Trainer facility detail shall show „Warsztaty w tej placówce” under the title and above „Dane placówki”, with a year control and Polish plural on the count.
- **E08-09-REQ-02:** „Zobacz wszystkie” shall open Moje warsztaty on Lista warsztatów with that facility selected.
- **E08-09-REQ-03:** „+ Dodaj warsztat” on this page shall use the same month-picker rules as the Moje warsztaty header, then open the editor with that facility preselected.
- **E08-09-REQ-04:** An incomplete facility shall still allow add and shall show helper text that submission stays blocked until the required facility fields are filled.
- **E08-09-REQ-05:** Zero open months shall disable this add control with the same helper text as the header control.
- **E08-09-REQ-06:** Administrator facility detail shall not show the section and shall not show „+ Dodaj warsztat”.
- **E08-09-REQ-07:** The section component shall live in `features/report`. The facility page shall compose it. `features/facilities` shall not import a report repository.
- **E08-09-REQ-08:** A keyboard user shall reach the year control, both buttons, and the helper.

## Dependencies

Stories 7 and 8.

## Out of scope

Export, county seed, admin workshop list.

## Invariants & Boundaries

- Binding invariants: `INV-7`, `INV-11`
- Governing decisions: AD-98, AD-99
- Medium: composition of two existing modules. Admin detail stays free of workshop reads.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E08-09-REQ-01, E08-09-REQ-02, E08-09-REQ-03 | A trainer facility with workshops in the selected year | The count uses the Polish plural. „Zobacz wszystkie” presets the facility filter. Add preselects the facility. | Playwright at 1280 and 390 against placowka-v2.html and raport-szkic-v2-nowa-z-placowki.html |
| E08-09-REQ-04, E08-09-REQ-05 | An incomplete facility, then a trainer with no open month | Add stays available with the helper, then add is disabled with the shared helper | Vitest unit and Playwright |
| E08-09-REQ-06, E08-09-REQ-07 | Admin facility detail and the facilities import graph | No workshops section and no add control. No facilities import of a report repository. | Playwright and Vitest unit |

Verify: A trainer adds a workshop from facility detail with the facility preselected. The administrator does not see that control.

## References

- parent — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-lpa-v2/epic-panel-lpa-v2.md`
- prd — `_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v2-delta.md`
- architecture — `_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v2-delta.md`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/placowka-v2.html`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/raport-szkic-v2-nowa-z-placowki.html`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/wybor-miesiaca-dialog.html`

## Notes

- Decision: 2026-12-16 — Drafted from the owner-accepted architecture package. `refined: false` until Sally, Winston, and the owner accept the epic.
- Risk: medium. Medium: composition of two existing modules. Admin detail stays free of workshop reads.
