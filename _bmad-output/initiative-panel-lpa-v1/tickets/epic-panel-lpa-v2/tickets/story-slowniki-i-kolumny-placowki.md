---
id: 2
type: story
title: "Słowniki i kolumny placówki"
parent: epic-panel-lpa-v2
covers: [FR-06, FR-07, FR-08, FR-09, FR-74, FR-75, FR-91, FR-92, INV-4, INV-13]
invariants: [INV-4, INV-13]
context: [_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v2-delta.md, _bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v2-delta.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md]
after: [1]
refined: false
hitl: true
risk: high
---

# Słowniki i kolumny placówki

## Description

Migration for the four dictionaries, facility columns, the kind foreign key, the five-field completeness function, and the declaration columns with their trigger. No county rows. No application screens.

## User path

A later story can read launch kinds and voivodeships from the database, and a trainer cannot write a declaration by updating the report row.

## Requirements

- **E08-02-REQ-01:** The migration shall create `lpa.facility_kinds`, `lpa.voivodeships`, `lpa.counties`, and `lpa.funding_sources` as specified in AD-88, including the ten launch kinds and the two inactive legacy kinds.
- **E08-02-REQ-02:** `authenticated` shall have `SELECT` only on those tables. Write grants and write policies shall be absent. `lpa_backup_dump` shall have `SELECT`.
- **E08-02-REQ-03:** `facilities.kind` shall reference `facility_kinds`. Existing `school` and `organization` rows shall stay unchanged and shall be incomplete.
- **E08-02-REQ-04:** The migration shall add `voivodeship_code`, `county_code`, `rspo`, `website`, and `contact_position` as nullable columns with the AD-93 ceilings on RSPO, website, and position.
- **E08-02-REQ-05:** `lpa.facility_is_complete` shall return true only for name, an active launch kind, city, canonical postal code, and voivodeship.
- **E08-02-REQ-06:** The migration shall add `declaration_at` and `declaration_by`. A trigger shall reject changes to those columns outside submit context.
- **E08-02-REQ-07:** The migration shall not insert county rows and shall not rebuild `report_month`.
- **E08-02-REQ-08:** The file comment shall name the rollback: drop only objects this file added. Do not drop pre-existing tables.

## Dependencies

Story 1 is the ordered predecessor. This story does not need its UI.

## Out of scope

County seed, workshop columns, company phone, screens, submit signature.

## Invariants & Boundaries

- Binding invariants: `INV-4`, `INV-13`
- Governing decisions: AD-88, AD-89, AD-90, AD-95
- High because this is schema, a security-definer predicate, and a new write boundary. Owner applies production. Phase-2 policies stay.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E08-02-REQ-01, E08-02-REQ-02 | Role `authenticated` on each dictionary | SELECT succeeds. INSERT, UPDATE, and DELETE fail. | pgTAP |
| E08-02-REQ-03, E08-02-REQ-05 | A facility with the five fields and an active kind, then one missing field, then kind `school` | Complete, then incomplete, then incomplete | pgTAP |
| E08-02-REQ-04 | `contact_position` at 200 and at 201. `rspo` at 32 and at 33. `website` at 500 and at 501. | Each ceiling length is stored. Each over-limit length is rejected. | pgTAP |
| E08-02-REQ-06 | A trainer updates `declaration_at` outside submit context | The trigger rejects the update | pgTAP |
| E08-02-REQ-07 | The migration file | No county inserts and no `report_month` rebuild | Migration test |

Verify: pgTAP proves dictionary grants, five-field completeness, legacy kinds incomplete, and the declaration trigger.

## References

- parent — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-lpa-v2/epic-panel-lpa-v2.md`
- prd — `_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v2-delta.md`
- architecture — `_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v2-delta.md`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md`
- No screen mockup.

## Notes

- Decision: 2026-12-16 — Drafted from the owner-accepted architecture package. `refined: false` until Sally, Winston, and the owner accept the epic.
- Risk: high. High because this is schema, a security-definer predicate, and a new write boundary. Owner applies production. Phase-2 policies stay.
