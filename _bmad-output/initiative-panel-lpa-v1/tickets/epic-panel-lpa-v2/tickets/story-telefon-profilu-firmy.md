---
id: 4
type: story
title: "Telefon profilu firmy"
parent: epic-panel-lpa-v2
covers: [FR-03, FR-73]
invariants: [INV-1]
context: [_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v2-delta.md, _bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v2-delta.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/The existing company profile screen. No new mockup.]
after: [3]
refined: false
hitl: false
risk: low
---

# Telefon profilu firmy

## Description

The company profile gains optional „Telefon kontaktowy” on `trainers.company_phone` and shows no invoice fields.

## User path

A trainer saves a profile with an empty phone and with a phone, and never sees an invoice, bank, or billing field.

## Requirements

- **E08-04-REQ-01:** The migration shall add `trainers.company_phone text null` and shall not read or write `trainers.phone` or `trainers.billing`.
- **E08-04-REQ-02:** The profile form shall show company name, NIP, address, and „Telefon kontaktowy”.
- **E08-04-REQ-03:** An empty phone shall save. A filled phone shall round-trip.
- **E08-04-REQ-04:** The form shall show no invoice name, no bank field, and no billing address beyond the existing company address.
- **E08-04-REQ-05:** An empty profile shall still not block a report.

## Dependencies

Story 3 in the accepted order. The column does not depend on workshop SQL.

## Out of scope

Facility fields, Pulpit, dictionary editor.

## Invariants & Boundaries

- Binding invariants: `INV-1`
- Governing decisions: AD-91
- Low: one nullable column and a form field. The profile guard already allows it.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E08-04-REQ-01, E08-04-REQ-03 | Save with a null phone, then with a phone | Both saves succeed. `company_phone` matches. `billing` is unchanged. | Vitest integration and pgTAP column presence |
| E08-04-REQ-02, E08-04-REQ-04 | The profile screen | The four fields are present. No invoice or bank control is in the DOM. | Playwright |
| E08-04-REQ-05 | A trainer with an empty profile submits under the existing rule | The empty profile does not block submit | Vitest unit |

Verify: A trainer saves the company profile with and without a phone and sees no invoice fields.

## References

- parent — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-lpa-v2/epic-panel-lpa-v2.md`
- prd — `_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v2-delta.md`
- architecture — `_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v2-delta.md`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/The existing company profile screen. No new mockup.`

## Notes

- Decision: 2026-12-16 — Drafted from the owner-accepted architecture package. `refined: false` until Sally, Winston, and the owner accept the epic.
- Risk: low. Low: one nullable column and a form field. The profile guard already allows it.
