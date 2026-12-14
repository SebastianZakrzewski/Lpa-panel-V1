---
title: "Terminy i statusy"
template: ux-epic
label: "Epic UX Design"
version: 1.1.0
category: ux-product
status: draft
created: 2026-12-14
updated: 2026-12-14
sources:
  - ../epic-terminy-i-statusy.md
  - ../../../prd-panel-lpa-v1/prd-panel-lpa-v1.md
  - ../../../ux-system-panel-lpa-v1/ux-system-panel-lpa-v1.md
  - ../../../ux-system-panel-lpa-v1/DESIGN.md
  - ../../../ux-system-panel-lpa-v1/EXPERIENCE.md
  - ../../../architecture-panel-lpa-v1/architecture-panel-lpa-v1.md
  - ../arch-epic-terminy-i-statusy/arch-epic-terminy-i-statusy.md
companions:
  - EXPERIENCE.md
---

# Terminy i statusy

Epic UX for E04. Screen, flow, state, and microcopy rules are in [EXPERIENCE.md](EXPERIENCE.md). This run inherits parent tokens. It does not add a `DESIGN.md`.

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

Parent system: [ux-system](../../../ux-system-panel-lpa-v1/ux-system-panel-lpa-v1.md), [DESIGN.md](../../../ux-system-panel-lpa-v1/DESIGN.md), [EXPERIENCE.md](../../../ux-system-panel-lpa-v1/EXPERIENCE.md). Ticket: [epic](../epic-terminy-i-statusy.md). Product: [PRD](../../../prd-panel-lpa-v1/prd-panel-lpa-v1.md) FR-31 through FR-38 and INV-8. Architecture AD-62 through AD-65.

`{run}/DESIGN.md` is omitted. Chip colors stay the parent status pairs. The word is the status, not the color. Late uses the warning pair, not the error pair. Backlog uses the parent backlog pair. The focus ring is `{semantic.focus-ring}`, 2 px. No new token.

The owner accepted this pack on 2026-12-14 05:17 Europe/Warsaw and chose this short note instead of a separate full review. Spines win over [miesiace-trenera.html](../../../ux-system-panel-lpa-v1/mockups/miesiace-trenera.html). This pass does not edit that file.

Non-UI, recorded so stories do not redraw them:

- `classifyMonths` is the only classifier (AD-62).
- The list ends at the current Warsaw month (AD-63).
- The whole of day 5 is on time. Backlog wins over the clock (AD-64).
- A null registration month lists no months (AD-65).
- E03 owns the report form, the file, and the submit gates other than lateness.
- E05 owns the mail. E06 owns the admin chrome.

## Screens and IA

Inventory: [EXPERIENCE.md — Screens and routes](EXPERIENCE.md#screens-and-routes).

| Surface | Reached from | Purpose | Covers |
| --- | --- | --- | --- |
| SCR-03 Miesiące | Trainer rail „Miesiące” | Show the obligation window and the timing chip | FR-33 through FR-38 |
| SCR-07 Raport miesiąca | A month row | Show the timing sentence and keep a late submit enabled | FR-31, FR-32, FR-36, INV-8 |
| SCR-08, SCR-14, SCR-15 | Admin shell. E06 owns the layout | Same timing chip. No imperative sentence | FR-38 |

No new route and no new screen id. SCR-19 stays with E03. SCR-20 stays unused.

## Flows and journeys

Normative steps: [EXPERIENCE.md — Key flows](EXPERIENCE.md#key-flows).

| Flow | Protagonist | Climax | Failure |
| --- | --- | --- | --- |
| 2026 months before registration (UJ-4) | Trainer registered in 2026, on a phone | Each earlier 2026 month shows Zaległy. The registration month does not | A skipped month stays Brak. Other months stay open |
| Late month (UJ-2, UJ-3) | Trainer on a phone, after Warsaw day 5 | Submit succeeds and the chip stays Spóźniony | A missing file or an incomplete facility still blocks submit. Lateness does not |

## States and edge cases

Matrix: [EXPERIENCE.md — State patterns](EXPERIENCE.md#state-patterns).

SCR-03 rows: Brak plus one timing chip; Szkic plus one timing chip; Złożony plus one timing chip. The kind chip is absent when the stage is Brak. A null registration month uses the existing empty sentence. A 2027 registration has no 2026 row.

SCR-07: the late sentence or the backlog sentence, then the E03 form. After submit the chips remain and the form stays read-only.

Read failure, offline, and focus stay the parent banners. This epic adds no new error type.

## Component and visual deltas

Rules: [EXPERIENCE.md — Component patterns](EXPERIENCE.md#component-patterns).

No new component and no new token. The timing chip is the parent `badges` piece. On a viewport below 640 px the chips wrap under the month name. The primary action stays full width and at least 44 px tall.

## Microcopy and accessibility

Copy: [EXPERIENCE.md — Microcopy and accessibility](EXPERIENCE.md#microcopy-and-accessibility).

Trainer and administrator share the three chip words. The late sentence and the backlog sentence are trainer-only. The admin draft sentence stays „Szkic. Treść jest niewidoczna.” The chip name is the word. Color is not the only signal.

## Mockups and visual references

No new mockup. [miesiace-trenera.html](../../../ux-system-panel-lpa-v1/mockups/miesiace-trenera.html) already shows three status dimensions, with Zaległy and Spóźniony apart. This file and the parent DESIGN.md win where that mock differs. This pass does not edit the mock.

## System impact and deferred

None for tokens or global IA. E06 adopts the three chip words. E05 adopts the class, and sends no mail for backlog. Polish sentences that replace a parent line are limited to the chip-on-Brak rule recorded on the epic.

## Open questions

None for UX. The null-count and the non-null `final_reporting_month` count stay owner questions on the epic. They have no screen.
