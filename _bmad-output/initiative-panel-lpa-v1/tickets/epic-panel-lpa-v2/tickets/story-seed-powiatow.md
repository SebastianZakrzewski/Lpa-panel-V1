---
id: 11
type: story
title: "Seed powiatów"
parent: epic-panel-lpa-v2
covers: [FR-76, FR-77]
invariants: [INV-13]
context: [_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v2-delta.md, _bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v2-delta.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/placowka-v2.html]
after: [10]
refined: false
hitl: false
risk: low
---

# Seed powiatów

## Description

Seed the public GUS TERYT powiat list, including cities with powiat rights, into `lpa.counties`. Labels are public geographic names.

## User path

A trainer who picks a voivodeship sees only that voivodeship's counties. An empty county still does not block submit.

## Requirements

- **E08-11-REQ-01:** The migration shall insert counties and shall not update existing facility rows.
- **E08-11-REQ-02:** Every county row shall reference a seeded voivodeship. A county code shall not be stored on a facility with a different voivodeship.
- **E08-11-REQ-03:** The facility form shall show those counties for the selected voivodeship and no others.
- **E08-11-REQ-04:** An empty county shall remain valid for a complete facility.
- **E08-11-REQ-05:** The file shall contain no personal names, emails, amounts, or hostnames.

## Dependencies

Story 5 so the control exists. Story 2 created the empty table.

## Out of scope

A dictionary editor, renaming voivodeships, rewriting facility kinds.

## Invariants & Boundaries

- Binding invariants: `INV-13`
- Governing decisions: AD-90
- Low: insert-only reference data. Submit does not depend on it. The list is public TERYT names.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E08-11-REQ-01, E08-11-REQ-02 | The seed, then a facility county from another voivodeship | Rows exist for all 16 voivodeships. The mismatched county fails the foreign key. | pgTAP |
| E08-11-REQ-03, E08-11-REQ-04 | The form for one voivodeship, and a complete facility with a null county | The control lists only that voivodeship's counties. Submit is not blocked by the empty county. | Vitest unit |

Verify: The county control lists TERYT counties for the selected voivodeship, and an empty county stays optional.

## References

- parent — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-lpa-v2/epic-panel-lpa-v2.md`
- prd — `_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v2-delta.md`
- architecture — `_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v2-delta.md`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/placowka-v2.html`

## Notes

- Decision: 2026-12-16 — Drafted from the owner-accepted architecture package. `refined: false` until Sally, Winston, and the owner accept the epic.
- Risk: low. Low: insert-only reference data. Submit does not depend on it. The list is public TERYT names.
