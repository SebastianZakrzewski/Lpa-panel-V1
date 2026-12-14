---
title: "Powiadomienia"
template: ux-epic
label: "Epic UX Design"
version: 1.1.0
category: ux-product
status: draft
created: 2026-12-14
updated: 2026-12-14
sources:
  - ../epic-powiadomienia.md
  - ../../../prd-panel-lpa-v1/prd-panel-lpa-v1.md
  - ../../../ux-system-panel-lpa-v1/ux-system-panel-lpa-v1.md
  - ../../../ux-system-panel-lpa-v1/DESIGN.md
  - ../../../ux-system-panel-lpa-v1/EXPERIENCE.md
  - ../../../architecture-panel-lpa-v1/architecture-panel-lpa-v1.md
  - ../arch-epic-powiadomienia/arch-epic-powiadomienia.md
companions:
  - EXPERIENCE.md
---

# Powiadomienia

Epic UX for E05. Mail copy, the link, and the states are in [EXPERIENCE.md](EXPERIENCE.md). This run inherits parent tokens. It does not add a `DESIGN.md`.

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

Parent system: [ux-system](../../../ux-system-panel-lpa-v1/ux-system-panel-lpa-v1.md), [DESIGN.md](../../../ux-system-panel-lpa-v1/DESIGN.md), [EXPERIENCE.md](../../../ux-system-panel-lpa-v1/EXPERIENCE.md). Ticket: [epic](../epic-powiadomienia.md). Product: [PRD](../../../prd-panel-lpa-v1/prd-panel-lpa-v1.md) FR-39, FR-40, FR-64, FR-65, FR-66, and UJ-6. Architecture AD-66 through AD-74.

`{run}/DESIGN.md` is omitted. The pill uses `{semantic.bg-brand-solid}` and `{semantic.text-primary_on-brand}`. No new token.

The owner accepted this pack on 2026-12-14 05:40 Europe/Warsaw and chose this short note instead of a separate full review.

Non-UI, recorded so stories do not draw them:

- The cron, the claim row, the orphan sweep, and the n8n ping (AD-66, AD-67, AD-70).
- The nightly copy, `age`, and the restore drill (AD-71, AD-73).
- `classifyMonths` stays the only classifier (AD-62). Backlog gets no mail (AD-64).
- SCR-01 login without a mail return path stays W2 (AD-72).

## Screens and IA

Inventory: [EXPERIENCE.md — Screens and routes](EXPERIENCE.md#screens-and-routes).

| Surface | Reached from | Purpose | Covers |
| --- | --- | --- | --- |
| MSG-01 | Warsaw day 1, at or after 08:00 | Remind the previous obligation month | FR-39, FR-64, FR-65 |
| MSG-02 | Warsaw day 6 of the following month | One late notice | FR-40, FR-66 |
| SCR-07 | The button in either mail | Open that month | UJ-6 |
| SCR-03 | Mail failure, or the trainer opens the list | Timing chip stays visible | UJ-6 failure |

No new route and no new screen id. SCR-19 stays with E03. SCR-20 stays unused. The backup and the watcher have no screen.

## Flows and journeys

Normative steps: [EXPERIENCE.md — Key flows](EXPERIENCE.md#key-flows).

| Flow | Protagonist | Climax | Failure |
| --- | --- | --- | --- |
| Reminder and late notice (UJ-6) | Trainer, in the mailbox, then on a phone | The button opens that month | A failed send leaves the month list unchanged. A backlog month gets no mail |

The owner restore drill is not a screen flow. Story 2 holds the checklist.

## States and edge cases

Matrix: [EXPERIENCE.md — State patterns](EXPERIENCE.md#state-patterns).

The mail has four states: not sent, sent, opened while logged in, opened while logged out. A backlog month has no mail. Offline does not queue a send. Another trainer's month stays „Nie znaleziono.”

## Component and visual deltas

Rules: [EXPERIENCE.md — Component patterns](EXPERIENCE.md#component-patterns).

No new component and no new token. The mail button is the parent pill: yellow `#FFD803`, text `#081A33`, radius 30 px, at least 44 px tall. One button. No image.

## Microcopy and accessibility

Copy: [EXPERIENCE.md — Microcopy and accessibility](EXPERIENCE.md#microcopy-and-accessibility).

Subjects match the settled sentences. Both buttons read „Otwórz raport”. The duty line is „Ta wiadomość dotyczy obowiązku raportu.” There is no opt-out control. That line is a product reading, not a legal opinion.

## Mockups and visual references

One static sample: [msg-przypomnienie.html](msg-przypomnienie.html). It shows MSG-01. MSG-02 uses the same shell with its own subject and sentence. This file and the parent DESIGN.md win where the sample differs. No screen mock. SCR-20 stays unused.

## System impact and deferred

None for tokens or global IA. E01 keeps the confirmation and recovery templates. This epic does not restyle them. The opt-out question stays on the epic until the Foundation answers.

## Open questions

None for a new screen. The sender DNS, the keys, and the opt-out legal check stay owner questions on the epic.
