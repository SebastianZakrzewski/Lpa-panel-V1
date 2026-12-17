---
id: 7
type: story
title: "Moje warsztaty"
parent: epic-panel-lpa-v2
covers: [FR-97, FR-98, FR-99, FR-100, FR-101, FR-114, FR-117, FR-118, FR-119, FR-120, FR-122, NFR-08]
invariants: [INV-7, INV-10]
context: [_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v2-delta.md, _bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v2-delta.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/moje-warsztaty.html, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/wybor-miesiaca-dialog.html]
after: [6]
refined: false
hitl: false
risk: medium
---

# Moje warsztaty

## Description

The trainer nav label for `/months` becomes „Moje warsztaty”. The screen has the month grid and the cross-month list, and two of the three „+ Dodaj warsztat” entry points (selected month panel and header). The facility-detail entry is story 9.

## User path

A trainer opens Moje warsztaty, filters the workshop list by year and facility, and adds a workshop from the header or from the selected month.

## Requirements

- **E08-07-REQ-01:** The path shall stay `/months`. The nav label shall be „Moje warsztaty”. Query `tab`, `year`, and `month` shall select the tab, the year, and the month tile.
- **E08-07-REQ-02:** The list shall show only the signed-in trainer's workshops. The year shall default to the current calendar year. Another year shall hide the rest. An empty year shall show „Brak warsztatów w wybranym roku.”
- **E08-07-REQ-03:** The facility filter shall offer „Wszystkie placówki” and that trainer's facilities.
- **E08-07-REQ-04:** The status cell shall be „Szkic” or „Złożony”, matching the month report. The row shall open the month editor and shall not edit inline.
- **E08-07-REQ-05:** „+ Dodaj warsztat” on the selected-month panel shall open that month's editor with a new workshop and no month picker.
- **E08-07-REQ-06:** The header control shall open SCR-22 when more than one open non-future month exists, skip it when exactly one exists, and disable with helper text when none exist. „Dalej” shall open the chosen month with a new workshop.
- **E08-07-REQ-07:** SCR-22 shall title „Za który miesiąc?”. Złożony and future months shall be disabled. The default selection shall be the newest open non-future month.
- **E08-07-REQ-08:** The control shall not appear on Pulpit, facility list rows, or navigation. This story does not add the facility-detail control.
- **E08-07-REQ-09:** A keyboard user shall reach the tabs, year, filters, and row links without a pointer.
- **E08-07-REQ-10:** The trainer navigation shall have exactly four destinations: Pulpit, Moje warsztaty, Placówki, and Profil, on the rail and on the mobile bar.

## Dependencies

Stories 1 and 6.

## Out of scope

Pulpit counters, the facility-detail section, export.

## Invariants & Boundaries

- Binding invariants: `INV-7`, `INV-10`
- Governing decisions: AD-97
- Medium: UI on the existing month classifier and the editor from story 1. No new table.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E08-07-REQ-01, E08-07-REQ-02, E08-07-REQ-03, E08-07-REQ-04 | Two years of workshops and two facilities | The list filters by year and facility. Status matches the month. A row opens the editor. | Vitest integration and Playwright at 1280 and 390 against moje-warsztaty.html |
| E08-07-REQ-05, E08-07-REQ-06, E08-07-REQ-07 | Zero, one, and many open months | The header control disables, skips the dialog, or opens SCR-22. The selected-month control skips the dialog. | Vitest unit and Playwright |
| E08-07-REQ-08 | Pulpit route and facility list, even if Pulpit is not built yet | Those surfaces do not render „+ Dodaj warsztat”. This story does not add the facility-detail control. | Playwright |
| E08-07-REQ-10 | Trainer rail and the mobile bar | Exactly four destinations: Pulpit, Moje warsztaty, Placówki, Profil | Playwright at 1280 and 390 |

Verify: A trainer filters Moje warsztaty and adds a workshop from the header through the month picker.

## References

- parent — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-lpa-v2/epic-panel-lpa-v2.md`
- prd — `_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v2-delta.md`
- architecture — `_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v2-delta.md`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/moje-warsztaty.html`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/wybor-miesiaca-dialog.html`

## Notes

- Decision: 2026-12-16 — Drafted from the owner-accepted architecture package. `refined: false` until Sally, Winston, and the owner accept the epic.
- Risk: medium. Medium: UI on the existing month classifier and the editor from story 1. No new table.
