---
id: 10
type: story
title: "Eksport warsztatów v2"
parent: epic-panel-lpa-v2
covers: [FR-47]
invariants: [INV-7, INV-2]
context: [_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v2-delta.md, _bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v2-delta.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/No new screen. The existing admin export buttons.]
after: [9]
refined: false
hitl: true
risk: high
---

# Eksport warsztatów v2

## Description

The workshop `.xlsx` keeps the v1 columns and adds every v2 column. Draft rows stay out. The summary file does not gain these columns.

## User path

An administrator downloads the workshop file for a submitted month and sees the new columns, with no rate column and no draft body.

## Requirements

- **E08-10-REQ-01:** The workshop file shall keep the v1 columns: trainer company, facility, dates, model, children, hours, and the fee.
- **E08-10-REQ-02:** It shall add every column in the PRD v2 export list, in that order, beside the v1 columns.
- **E08-10-REQ-03:** Dates shall be two columns, start and end. Hours shall be filled for every model. The order-number cell shall be empty when the model is not „Zlecenie KF”. The funding-description cell shall be empty when the source is not „Inne”.
- **E08-10-REQ-04:** Declaration cells on a row submitted under AD-94 shall be „Tak”, the same company-name text as the trainer column, or „Profil bez nazwy firmy”, and the stored confirmation time.
- **E08-10-REQ-05:** A report submitted before AD-94 shall leave the declaration cells blank.
- **E08-10-REQ-06:** The file shall add no amount column and no rate column. Who is included shall stay the v1 submitted population.
- **E08-10-REQ-07:** A draft workshop's children, fee, and v2 text shall be absent from the file.
- **E08-10-REQ-08:** The summary workbook shall keep its current columns. NIP shall stay out of both files.

## Dependencies

Story 6, so submitted rows can carry the v2 fields and a declaration.

## Out of scope

Summary column changes, admin overview counters, phase-2 RLS.

## Invariants & Boundaries

- Binding invariants: `INV-7`, `INV-2`
- Governing decisions: AD-100, AD-85, AD-96
- High because AD-100 puts facility contact data into an admin file. The population stays submitted-only.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E08-10-REQ-01, E08-10-REQ-02, E08-10-REQ-03 | A submitted workshop for each model | V1 headers stay. V2 headers match the PRD list. KF-only and Inne-only cells are empty on the other rows. Hours are present on every model. | Vitest unit |
| E08-10-REQ-04, E08-10-REQ-05 | One row submitted with a declaration and one older submitted row | The new row has „Tak”, the company name, and the timestamp. The older row has blank declaration cells. | Vitest unit |
| E08-10-REQ-06, E08-10-REQ-07, E08-10-REQ-08 | A month with a draft workshop and a submitted workshop | The file contains the submitted row only. No rate column. The summary file's headers are unchanged. | Vitest integration |

Verify: The workshop export contains the v2 columns for submitted rows only and no rate column.

## References

- parent — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-lpa-v2/epic-panel-lpa-v2.md`
- prd — `_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v2-delta.md`
- architecture — `_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v2-delta.md`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/No new screen. The existing admin export buttons.`

## Notes

- Decision: 2026-12-16 — Drafted from the owner-accepted architecture package. `refined: false` until Sally, Winston, and the owner accept the epic.
- Risk: high. High because AD-100 puts facility contact data into an admin file. The population stays submitted-only.
