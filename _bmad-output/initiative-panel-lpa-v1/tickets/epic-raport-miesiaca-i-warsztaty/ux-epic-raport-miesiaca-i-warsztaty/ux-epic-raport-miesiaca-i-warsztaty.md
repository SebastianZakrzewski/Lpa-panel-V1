---
title: "Raport miesiąca i warsztaty"
template: ux-epic
label: "Epic UX Design"
version: 1.1.0
category: ux-product
status: draft
created: 2026-12-14
updated: 2026-12-14
sources:
  - ../epic-raport-miesiaca-i-warsztaty.md
  - ../../../prd-panel-lpa-v1/prd-panel-lpa-v1.md
  - ../../../ux-system-panel-lpa-v1/ux-system-panel-lpa-v1.md
  - ../../../ux-system-panel-lpa-v1/DESIGN.md
  - ../../../ux-system-panel-lpa-v1/EXPERIENCE.md
  - ../../../architecture-panel-lpa-v1/architecture-panel-lpa-v1.md
  - ../arch-epic-raport-miesiaca-i-warsztaty/arch-epic-raport-miesiaca-i-warsztaty.md
companions:
  - EXPERIENCE.md
---

# Raport miesiąca i warsztaty

Epic UX for E03. Screen, flow, state, and microcopy rules are in [EXPERIENCE.md](EXPERIENCE.md). This run inherits parent tokens. It does not add a `DESIGN.md`.

## Table of Contents

- [Context and inherited system](#context-and-inherited-system)
- [Screens and IA](#screens-and-ia)
- [Flows and journeys](#flows-and-journeys)
- [States and edge cases](#states-and-edge-cases)
- [Component and visual deltas](#component-and-visual-deltas)
- [Microcopy and accessibility](#microcopy-and-accessibility)
- [Mockups and visual references](#mockups-and-visual-references)
- [System impact and deferred](#system-impact-and-deferred)
- [Open questions](#open-questions)

## Context and inherited system

Parent system: [ux-system](../../../ux-system-panel-lpa-v1/ux-system-panel-lpa-v1.md), [DESIGN.md](../../../ux-system-panel-lpa-v1/DESIGN.md), [EXPERIENCE.md](../../../ux-system-panel-lpa-v1/EXPERIENCE.md). Ticket: [epic](../epic-raport-miesiaca-i-warsztaty.md). Product: [PRD](../../../prd-panel-lpa-v1/prd-panel-lpa-v1.md) FR-11 through FR-30, FR-56, FR-59 through FR-63, NFR-01, NFR-04, and NFR-05. Architecture AD-50 through AD-57.

`{run}/DESIGN.md` is omitted. The focus ring is `{semantic.focus-ring}`, 2 px. The primary action is full width and at least 44 px tall under 640 px. The file control is full width. No new token.

The owner accepted this pack on 2026-12-14 05:04 Europe/Warsaw. Spines win over [raport-szkic.html](../../../ux-system-panel-lpa-v1/mockups/raport-szkic.html) and [raport-szkic-mobile.html](../../../ux-system-panel-lpa-v1/mockups/raport-szkic-mobile.html). This pass does not edit those files.

Non-UI, recorded so stories do not redraw them:

- The fee is `lpa.licence_amount` while draft, and the submit function freezes the integer (AD-54). Tests hold no rate.
- A second submit writes nothing (AD-50).
- The client sends `version`. A stale write reloads. There is no merge (AD-51).
- „Wybierz plik” saves the workshop first. Delete leaves the object for the E05 cron (AD-52).
- Panel actions refuse trainer writes after submit. The database trigger waits (AD-53).
- An empty „Zapisz szkic” creates no row (AD-55).
- A switch to KF deletes a stored file on save (AD-56).
- The currency pattern is locale `pl-PL`, currency `PLN`, two fraction digits, and no sample amount in git (AD-57).
- Timing words are E04. This epic reserves the chip and does not classify the month.

## Screens and IA

Inventory and routes: [EXPERIENCE.md — Screens and routes](EXPERIENCE.md#screens-and-routes).

| Surface | Reached from | Purpose | Covers |
| --- | --- | --- | --- |
| SCR-03 Miesiące | Trainer rail „Miesiące”, bottom bar below 640 px | Open the only report for a month | FR-59, FR-60 |
| SCR-07 Raport miesiąca | A month row on SCR-03 | Draft, zero, upload, submit, read-only | FR-11, FR-14 through FR-30, FR-56, FR-61 through FR-63, NFR-01, NFR-05 |
| SCR-09 Odczyt raportu | A submitted cell. E06 owns the shell | The same submitted fields, read-only | FR-12, FR-13 |
| SCR-19 Usuń warsztat | Delete on a draft workshop | The only confirm dialog | FR-14 |

No new route. SCR-17 stays unused. E01 used SCR-16 and SCR-18. Anonymous requests open login. Another trainer's month shows „Nie znaleziono.” A draft never links to SCR-09.

## Flows and journeys

Normative steps: [EXPERIENCE.md — Key flows](EXPERIENCE.md#key-flows).

| Flow | Protagonist | Climax | Failure |
| --- | --- | --- | --- |
| Month with workshops (UJ-2) | Confirmed trainer on a phone | Submit becomes read-only. The outside-the-panel sentence replaces the fields | The gap list stays. Submit stays disabled. A failed upload does not mark the draft submitted |
| Month without workshops (UJ-3) | Confirmed trainer on a phone | A zero report is submitted for that one month | The zero action stays hidden while any workshop remains |

## States and edge cases

Matrix and the submit keyframes: [EXPERIENCE.md — State patterns](EXPERIENCE.md#state-patterns).

Shared parent floor: a skeleton in the shape of the final form, no centered spinner, a 2 px focus ring that stays after a mouse click, `prefers-reduced-motion` drops the 160 ms panel motion, page language `pl`, text contrast 4.5:1, a target of at least 24 px, and a primary action at least 44 px tall under 640 px. WCAG 2.2 AA is the UX target. The PRD floor is keyboard only (NFR-05). This epic inherits the wider target on purpose. There is no offline queue and no autosave.

## Component and visual deltas

None new. [EXPERIENCE.md — Component patterns](EXPERIENCE.md#component-patterns) places the parent `input`, `select`, `date-picker`, `file-upload-base`, and `button` only. No PRO component. The licence line is read-only text, not a new component.

## Microcopy and accessibility

Polish strings: [EXPERIENCE.md — Microcopy and accessibility](EXPERIENCE.md#microcopy-and-accessibility).

One button chooses the file. Submit does not ask a second time. The only confirm dialog is „Usuń warsztat”. Focus stays inside that dialog. Esc closes it and does not delete.

## Mockups and visual references

No new mockup. The parent files stay as references, and this `EXPERIENCE.md` wins where they differ:

- [raport-szkic.html](../../../ux-system-panel-lpa-v1/mockups/raport-szkic.html) draws one workshop, a late chip, and a gap list that does not name the workshop. This epic stacks every workshop, reserves the timing chip for E04, and names the workshop in the gap list.
- [raport-szkic-mobile.html](../../../ux-system-panel-lpa-v1/mockups/raport-szkic-mobile.html) is the phone frame for one workshop and four file states. This epic keeps those file states and stacks the workshops on the same SCR-07.
- The mock rail item „Raport” loses to the parent trainer rail: Miesiące, Placówki, Profil firmy.

## System impact and deferred

Parent inventory already maps SCR-07. This epic fills fields and states. No token and no route go upstream.

Collapsing workshops is later polish. E04 owns the timing-chip words. E06 owns the SCR-09 chrome, the matrix, and both workbooks. E05 owns the orphan-object cron.

The parent A11 sentence that leaves the fee mechanism at OQ-8 is stale. AD-12 and D5 closed it. This pass does not edit the parent file.

## Open questions

- **Old app and a submitted month — blocks the phase-1 trigger only.** Who decides: the owner. Copy and the panel refusal do not wait. The trigger does.
- **Baseline pull — blocks coding, not this copy.** Who decides: the owner. Screen sentences stay as written here.
- **`valid_from` and violating-row counts — block the matching migration lines.** Who decides: the owner, from the pull. Counts only. This copy does not change.
- **G4 timing — blocks that revoke, not this epic's screens.** Who decides: the owner, from whether the old app still reads `agreement_rates`. The screen never shows the unit rate.
