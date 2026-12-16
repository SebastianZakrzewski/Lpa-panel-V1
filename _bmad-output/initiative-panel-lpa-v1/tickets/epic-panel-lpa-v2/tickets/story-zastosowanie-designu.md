---
id: 12
type: story
title: "Zastosowanie designu"
parent: epic-panel-lpa-v2
covers: [NFR-08]
invariants: []
context: [_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v2-delta.md, _bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v2-delta.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/pulpit.html, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/moje-warsztaty.html, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/placowka-v2.html, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/placowki-listy-v2.html, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/raport-szkic-v2.html, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/raport-szkic-v2-nowa-z-placowki.html, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/raport-przeslij-dialog.html, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/wybor-miesiaca-dialog.html]
after: [11]
refined: false
hitl: false
risk: low
---

# Zastosowanie designu

## Description

Visual check of the v2 screens against the approved mockups at 1280 and 390, and the SCR-22 disabled-button pill.

## User path

A reviewer compares each v2 screen with its mockup. The disabled „+ Dodaj warsztat” is a pill, same as the enabled „Dalej” control.

## Requirements

- **E08-12-REQ-01:** The panel shall match layout, spacing, type, and copy of the mockups named in this story at 1280 and at 390.
- **E08-12-REQ-02:** The disabled „+ Dodaj warsztat” used when no month is open shall use the same pill as the enabled primary action: border radius 9999px, min-height 44px, and opacity 0.4. The enabled „Dalej” pill in SCR-22 is the reference.
- **E08-12-REQ-03:** The mockup `wybor-miesiaca-dialog.html` shall give that disabled control the same pill, so the reference and the panel match.
- **E08-12-REQ-04:** Keyboard focus shall remain visible on Pulpit, Moje warsztaty, both facility lists, the facility workshops section, the month picker, and the submit dialog.
- **E08-12-REQ-05:** This story shall not change schema, grants, submit rules, or copy other than the pill treatment.

## Dependencies

Stories 1 through 11, so every screen exists.

## Out of scope

New product behaviour, schema, and a change to the truth-checkbox sentence.

## Invariants & Boundaries

- Binding invariants: None added.
- Governing decisions: AD-2, AD-97
- Low: visual alignment after the screens exist. The nit is the disabled control sitting outside the action row, so it lost the pill radius.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E08-12-REQ-01, E08-12-REQ-04 | Each named screen at 1280 and 390 | Layout and copy match the mockup. Focus is visible. | Playwright screenshots and a visual check |
| E08-12-REQ-02, E08-12-REQ-03 | Zero open months, header and facility add controls, and the mockup's disabled button | The control is a pill with radius 9999px, min-height 44px, and opacity 0.4 | Playwright and the mockup CSS |

Verify: At 1280 and 390 the v2 screens match their mockups, and the disabled add button keeps the pill.

## References

- parent — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-lpa-v2/epic-panel-lpa-v2.md`
- prd — `_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v2-delta.md`
- architecture — `_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v2-delta.md`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/pulpit.html`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/moje-warsztaty.html`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/placowka-v2.html`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/placowki-listy-v2.html`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/raport-szkic-v2.html`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/raport-szkic-v2-nowa-z-placowki.html`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/raport-przeslij-dialog.html`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/wybor-miesiaca-dialog.html`

## Notes

- Decision: 2026-12-16 — Drafted from the owner-accepted architecture package. `refined: false` until Sally, Winston, and the owner accept the epic.
- Risk: low. Low: visual alignment after the screens exist. The nit is the disabled control sitting outside the action row, so it lost the pill radius.
