---
id: 3
type: story
title: "Miesiąc raportu i kolumny warsztatu"
parent: epic-panel-lpa-v2
covers: [FR-19, FR-25, FR-95, FR-96, FR-111, INV-11]
invariants: [INV-11, INV-12]
context: [_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v2-delta.md, _bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v2-delta.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md]
after: [2]
refined: false
hitl: true
risk: high
---

# Miesiąc raportu i kolumny warsztatu

## Description

Replace generated `report_month` with a stored column, allow null dates, and add the workshop v2 columns. No form yet.

## User path

A draft workshop can be stored without dates and still belong to one month. A trainer cannot move it to another month.

## Requirements

- **E08-03-REQ-01:** The migration shall rebuild `report_month` as a stored `date not null`, drop `NOT NULL` on `delivery_date`, and recreate `workshops_trainer_report_month_idx`.
- **E08-03-REQ-02:** A `BEFORE INSERT` trigger shall set `report_month` from `delivery_date` when the insert omits the month.
- **E08-03-REQ-03:** An insert with neither month nor date shall fail. A non-admin update shall not change `report_month`.
- **E08-03-REQ-04:** A date that is present shall fall in `report_month`. If both dates are set, the end shall be on or after the start. A draft may omit either date.
- **E08-03-REQ-05:** The migration shall add the workshop columns and checks in AD-93, including the composite rule that an order number requires organizer `foundation`.
- **E08-03-REQ-06:** The `teaching_periods` check shall become `null OR >= 1` only when no row stores `0`. If any row stores `0`, the migration shall stop.
- **E08-03-REQ-07:** The migration shall add `workshops (facility_id, report_month)` where `facility_id` is not null.
- **E08-03-REQ-08:** The file comment shall say the generated column cannot be restored after a null `delivery_date` exists.
- **E08-03-REQ-09:** `co_trainer_text` shall have no foreign key to a user.
- **E08-03-REQ-10:** pgTAP shall accept a value at each AD-93 workshop ceiling and reject one character over it: `classes` 2000, `course_text` 2000, `foundation_order_number` 100, `co_trainer_text` 200. The order-number case uses organizer `foundation`.

## Dependencies

Story 2.

## Out of scope

Submit gates, the form, Pulpit, export cells.

## Invariants & Boundaries

- Binding invariants: `INV-11`, `INV-12`
- Governing decisions: AD-92, AD-93
- High because the column rebuild is irreversible after the first null date. No screen in this story.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E08-03-REQ-01, E08-03-REQ-02 | An insert with only `delivery_date`, then an insert with an explicit month and null dates | The trigger fills the month. The null-date row keeps the explicit month. | pgTAP |
| E08-03-REQ-03, E08-03-REQ-04 | A non-admin changes `report_month`. A date falls outside the month. End is before start. | Each write fails. A same-month end equal to the start succeeds. | pgTAP |
| E08-03-REQ-05, E08-03-REQ-09 | Order number with organizer `own`. Co-trainer text. | The order number is rejected. Co-trainer text stores with no user foreign key. | pgTAP |
| E08-03-REQ-10 | `classes` and `course_text` at 2000 and at 2001. `foundation_order_number` at 100 and at 101 with organizer `foundation`. `co_trainer_text` at 200 and at 201. | Each ceiling length is stored. Each over-limit length is rejected. | pgTAP |
| E08-03-REQ-06 | A row with `teaching_periods` 0, if the fixture has one | The migration stops before tightening the check. The empty-database path tightens it. | Migration test |

Verify: pgTAP proves the stored month, null dates, and the new checks.

## References

- parent — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-lpa-v2/epic-panel-lpa-v2.md`
- prd — `_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v2-delta.md`
- architecture — `_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v2-delta.md`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md`
- No screen mockup.

## Notes

- Decision: 2026-12-16 — Drafted from the owner-accepted architecture package. `refined: false` until Sally, Winston, and the owner accept the epic.
- Risk: high. High because the column rebuild is irreversible after the first null date. No screen in this story.
