---
id: 5
type: story
title: "Formularz placówki v2 i filtry list"
parent: epic-panel-lpa-v2
covers: [FR-05, FR-06, FR-07, FR-08, FR-57, FR-75, FR-76, FR-77, FR-78, FR-79, FR-80, FR-106, FR-107, FR-108, FR-110, NFR-03, NFR-08, INV-13]
invariants: [INV-4, INV-13]
context: [_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v2-delta.md, _bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v2-delta.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/placowka-v2.html, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/placowki-listy-v2.html]
after: [4]
refined: false
hitl: true
risk: high
---

# Formularz placówki v2 i filtry list

## Description

The facility form offers the ten kinds, voivodeship, dependent county, and the optional fields. Both facility lists gain text search and a voivodeship filter. The trainer list shows „Niekompletna” under the five-field rule.

## User path

A trainer saves a complete facility with every optional field empty, filters both lists, and sees no second contact.

## Requirements

- **E08-05-REQ-01:** The form shall load kind, voivodeship, and county labels from the dictionaries. It shall offer the ten active kinds and no legacy kind.
- **E08-05-REQ-02:** With no voivodeship, the county control shall have no choices. Changing voivodeship shall clear a county that is not in the new list.
- **E08-05-REQ-03:** A facility with name, active kind, city, postal code, and voivodeship, and with every other field empty, shall be complete and shall not show „Niekompletna”.
- **E08-05-REQ-04:** Missing any one of those five shall show „Niekompletna” and shall still save.
- **E08-05-REQ-05:** The form shall have one contact person, one „Stanowisko”, one phone, and one email. All four may be empty.
- **E08-05-REQ-06:** Text search shall be a case-insensitive substring of name or city on the trainer list and the admin list. The voivodeship filter shall combine with it. No rows shall show „Nic nie pasuje.” and „Wyczyść filtr”.
- **E08-05-REQ-07:** Admin page size shall stay 25. The trainer list shall stay unpaged. Results shall stay that trainer's facilities for a trainer and read-only for an administrator.
- **E08-05-REQ-08:** A keyboard user shall reach the filters and the form without a pointer.
- **E08-05-REQ-09:** `features/facilities` shall not import a report repository.

## Dependencies

Stories 2 and 4. County names may be absent until story 11. The dependency rule is still testable with a fixture map.

## Out of scope

Workshop section on the facility, submit block UI beyond the existing gap, county seed.

## Invariants & Boundaries

- Binding invariants: `INV-4`, `INV-13`
- Governing decisions: AD-95, AD-101, AD-89
- High because completeness is what later blocks submit. AD-41 gains filters and keeps page size 25.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E08-05-REQ-03, E08-05-REQ-04, E08-05-REQ-05 | Five fields set and optionals empty, then one required field cleared | Complete with no badge, then „Niekompletna”, and the save still succeeds | Vitest unit and integration |
| E08-05-REQ-01, E08-05-REQ-02 | Kind and county controls | Ten launch labels. County choices follow the voivodeship. A stale county clears. | Vitest unit |
| E08-05-REQ-06, E08-05-REQ-07 | Trainer list and admin list with text and voivodeship | Combined filter. Admin stays read-only and paged at 25. Empty state copy is „Nic nie pasuje.” | Vitest integration and Playwright at 1280 and 390 |
| E08-05-REQ-08 | Keyboard only, on the trainer facility form and on both facility lists | Every filter, field, and save control is reachable. Focus stays visible. | Playwright |
| E08-05-REQ-09 | Import graph of `features/facilities` | No import from `features/report/repositories` | Vitest unit |

Verify: A trainer saves a five-field facility, sees the badge rules, and filters the list from the keyboard.

## References

- parent — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-lpa-v2/epic-panel-lpa-v2.md`
- prd — `_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v2-delta.md`
- architecture — `_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v2-delta.md`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/placowka-v2.html`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/placowki-listy-v2.html`

## Notes

- Decision: 2026-12-16 — Drafted from the owner-accepted architecture package. `refined: false` until Sally, Winston, and the owner accept the epic.
- Risk: high. High because completeness is what later blocks submit. AD-41 gains filters and keeps page size 25.
