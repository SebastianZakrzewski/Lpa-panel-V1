---
title: "Placówki trenera"
template: ux-epic
label: "Epic UX Design"
version: 1.1.0
category: ux-product
status: draft
created: 2026-12-14
updated: 2026-12-14
sources:
  - ../epic-placowki-trenera.md
  - ../../../prd-panel-lpa-v1/prd-panel-lpa-v1.md
  - ../../../ux-system-panel-lpa-v1/ux-system-panel-lpa-v1.md
  - ../../../ux-system-panel-lpa-v1/DESIGN.md
  - ../../../ux-system-panel-lpa-v1/EXPERIENCE.md
  - ../../../architecture-panel-lpa-v1/architecture-panel-lpa-v1.md
  - ../arch-epic-placowki-trenera/arch-epic-placowki-trenera.md
companions:
  - EXPERIENCE.md
---

# Placówki trenera

Epic UX for E02. Screen, flow, state, and microcopy rules are in [EXPERIENCE.md](EXPERIENCE.md). This run inherits parent tokens. It does not add a `DESIGN.md`.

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

Parent system: [ux-system](../../../ux-system-panel-lpa-v1/ux-system-panel-lpa-v1.md), [DESIGN.md](../../../ux-system-panel-lpa-v1/DESIGN.md), [EXPERIENCE.md](../../../ux-system-panel-lpa-v1/EXPERIENCE.md). Ticket: [epic](../epic-placowki-trenera.md). Product: [PRD](../../../prd-panel-lpa-v1/prd-panel-lpa-v1.md) FR-05 through FR-10, FR-57, FR-68, FR-70 through FR-72, NFR-03, NFR-04, and NFR-07. Architecture AD-38 through AD-42.

`{run}/DESIGN.md` is omitted. The chip uses `{colors.warning-700}` on `{colors.warning-50}`. The preview width is `{spacing.detail-width}`. The rail width is `{spacing.sidebar-width}`.

The owner accepted this pack on 2026-12-14 04:48 Europe/Warsaw. This ux-epic overrides the parent facility mock where a missing field is drawn as `aria-invalid`.

Non-UI, recorded so stories do not redraw them:

- The completeness function is pure and the chip is not stored (AD-39).
- `postal_code` is nullable. Empty text is stored as null (AD-40).
- Kind codes, `kind` nullability, and the guard body wait for the baseline pull (AD-42).
- E03 calls the function and copies the case table. This epic does not create the submit function.
- The digit-sequence check is the E01 function. The screen never prints PESEL.
- Sentry gains no new tag (AD-37).

## Screens and IA

Inventory and routes: [EXPERIENCE.md — Screens and routes](EXPERIENCE.md#screens-and-routes).

| Surface | Reached from | Purpose | Covers |
| --- | --- | --- | --- |
| SCR-05 Lista placówek | Trainer rail „Placówki”, bottom bar below 640 px | Own facilities, newest first | FR-08, FR-10, NFR-04 |
| SCR-06 Placówka | „Dodaj placówkę”, a row on SCR-05 | Create or update one own facility | FR-05, FR-06, FR-07, FR-57, FR-68, FR-72, NFR-03 |
| SCR-10 Placówki wszystkich | Admin rail „Placówki”, later the E06 command menu | Read-only list and preview | FR-70 |

No new screen id. SCR-19 stays free. The preview below 1024 px is the same SCR-10, as an overlay.

Anonymous requests open login (NFR-07). A cross-role URL shows „Nie znaleziono.” and no row contents. A facility has no account (FR-71).

## Flows and journeys

Normative steps: [EXPERIENCE.md — Key flows](EXPERIENCE.md#key-flows).

| Flow | Protagonist | Climax | Failure |
| --- | --- | --- | --- |
| Own facilities | Confirmed trainer | An incomplete save stays open, with the chip and a gap list | Bad postal or bad email. Another trainer's id shows „Nie znaleziono.” |
| Every facility | Administrator | A read-only preview of one row, on the desktop pane or the narrow overlay | A trainer session on this URL shows „Nie znaleziono.” |

## States and edge cases

Matrix: [EXPERIENCE.md — State patterns](EXPERIENCE.md#state-patterns).

Shared parent floor: a skeleton in the shape of the final list or form, no centered spinner, a 2 px focus ring that stays after a mouse click, `prefers-reduced-motion` drops the 160 ms panel motion, page language `pl`, text contrast 4.5:1, a target of at least 24 px, and a primary action at least 44 px tall under 640 px. WCAG 2.2 AA is the parent sketch target. This epic inherits it. There is no offline queue.

## Component and visual deltas

None new. [EXPERIENCE.md — Component patterns](EXPERIENCE.md#component-patterns) places the parent `input`, `button`, `table`, and `slideout-menu` only. The chip is the warning pair plus the word. Color is not the only signal. Error red is for a rejected save. No PRO component.

## Microcopy and accessibility

Polish strings: [EXPERIENCE.md — Microcopy and accessibility](EXPERIENCE.md#microcopy-and-accessibility).

The same sentences serve both roles. No exclamation. `aria-invalid` is only for a rejected postal code or email. Focus moves to the first rejected field, and that sentence is repeated above the fields.

## Mockups and visual references

One new file, three frames: [placowki-listy.html](../../../ux-system-panel-lpa-v1/mockups/placowki-listy.html).

- Trainer, under 640 px: bottom bar, two example rows, one chip „Niekompletna”, second line street or „Bez ulicy”.
- Admin, from 1024 px: rail, four columns, pager „Strona 1 z 2”, a 360 px read-only preview.
- Admin, under 1024 px: cards and a full-width overlay of that same preview.

The parent [placowka.html](../../../ux-system-panel-lpa-v1/mockups/placowka.html) is SCR-06 only, and it marks kind, postal, and contact invalid. Spines win on conflict: this `EXPERIENCE.md` and the parent `DESIGN.md` win over that file.

## System impact and deferred

Parent `EXPERIENCE.md` still says a missing facility field is marked and does not cancel the save, in the same SCR-06 cell. This epic separates those: the gap list is the incomplete mark, and only a bad postal code or a bad email is a field error. Fold that cell upstream when the parent inventory is next edited. No token goes upstream.

E06's command menu links to `/admin/facilities` and does not paint a second list. The information-architecture diagram, the admin rail, and that menu are three entries to one page.

Kind labels on screen stay the two FR-06 sentences. Codes wait for the pull. See [Open questions](#open-questions).

## Open questions

- **Kind codes and nullability — non-blocking for this copy.** Who decides: the owner, after the baseline pull. The two visible labels stay. A `NOT NULL` kind with an empty control shows „Wybierz rodzaj.” before insert. Extra codes stop for an owner map. No story redraws the labels before that pull.
- **Digit-sequence count — non-blocking for copy.** Who decides: the owner, after the pull, count only. The screen sentence is already „To pole nie przyjmuje tego ciągu cyfr.”
