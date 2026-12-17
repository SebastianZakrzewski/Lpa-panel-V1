---
id: 8
type: story
title: "Pulpit"
parent: epic-panel-lpa-v2
covers: [FR-102, FR-103, FR-104, FR-105, NFR-08]
invariants: [INV-2, INV-5]
context: [_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v2-delta.md, _bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v2-delta.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/pulpit.html]
after: [7]
refined: false
hitl: false
risk: medium
---

# Pulpit

## Description

After sign-in, a trainer or a dual-role account opens Pulpit. The page shows year counts and „Do uzupełnienia” and no money amount.

## User path

A trainer signs in, sees the year counts, and follows a gap link. An administrator-only account still opens Przegląd.

## Requirements

- **E08-08-REQ-01:** Trainer sign-in and dual-role sign-in shall open `/pulpit`. Administrator-only sign-in shall still open `/admin`.
- **E08-08-REQ-02:** For the selected year, workshops shall be the count of workshops whose report month is in that year. Children shall be the sum of those children counts. Facilities shall be the distinct facilities on those workshops. A zero report shall add nothing.
- **E08-08-REQ-03:** Pulpit shall show no currency symbol and no money amount.
- **E08-08-REQ-04:** „Do uzupełnienia” shall list an unsubmitted obligation month, a draft's missing required fields by name, and each incomplete facility. Each row shall link to Moje warsztaty, the month editor, or the facility.
- **E08-08-REQ-05:** Changing the year shall change the three counters and shall not remove backlog rows from other years.
- **E08-08-REQ-06:** An empty gap list shall show „Brak pozycji do uzupełnienia.”
- **E08-08-REQ-07:** Pulpit shall not show „+ Dodaj warsztat”.
- **E08-08-REQ-08:** A keyboard user shall reach the year control and the gap links.

## Dependencies

Stories 5, 6, and 7, so gap names and Moje warsztaty links exist.

## Out of scope

Facility workshop section, export, county seed.

## Invariants & Boundaries

- Binding invariants: `INV-2`, `INV-5`
- Governing decisions: AD-97, AD-98
- Medium: a new page over existing reads. Role home changes AD-24 via AD-97. Reminder links stay on `/months`.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E08-08-REQ-01 | Trainer, dual-role, and admin-only sessions | `/pulpit`, `/pulpit`, and `/admin` | Vitest integration |
| E08-08-REQ-02, E08-08-REQ-03, E08-08-REQ-05 | Two workshops in the year, children counts 10 and 12, one shared facility, plus a backlog month in another year | Counters read 2, 22, and 1. No money is rendered. The other year still has its backlog row. | Vitest unit |
| E08-08-REQ-04, E08-08-REQ-06, E08-08-REQ-07 | A missing month, a draft gap, an incomplete facility, then a year with nothing to fix | Three links, then „Brak pozycji do uzupełnienia.” No add control. | Playwright at 1280 and 390 against pulpit.html |

Verify: A trainer lands on Pulpit, reads the three counters, and opens a gap. No amount is on the page.

## References

- parent — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-lpa-v2/epic-panel-lpa-v2.md`
- prd — `_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v2-delta.md`
- architecture — `_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v2-delta.md`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/pulpit.html`

## Notes

- Decision: 2026-12-16 — Drafted from the owner-accepted architecture package. `refined: false` until Sally, Winston, and the owner accept the epic.
- Risk: medium. Medium: a new page over existing reads. Role home changes AD-24 via AD-97. Reminder links stay on `/months`.
