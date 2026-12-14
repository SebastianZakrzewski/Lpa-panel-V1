---
name: Terminy i statusy
status: draft
sources:
  - ../../../ux-system-panel-lpa-v1/DESIGN.md
  - ../../../ux-system-panel-lpa-v1/EXPERIENCE.md
updated: 2026-12-14
---

# Doświadczenie — Terminy i statusy

Behavioral contract for E04. Tokens come from the parent [DESIGN.md](../../../ux-system-panel-lpa-v1/DESIGN.md). Shared shell, voice, and state rules come from the parent [EXPERIENCE.md](../../../ux-system-panel-lpa-v1/EXPERIENCE.md). This file adds only the timing epic.

UI sentences live under [Microcopy and accessibility](#microcopy-and-accessibility). Elsewhere, „quotes” are those sentences.

The owner accepted this contract on 2026-12-14 05:17 Europe/Warsaw. Where it conflicts with [miesiace-trenera.html](../../../ux-system-panel-lpa-v1/mockups/miesiace-trenera.html), this file and the parent DESIGN.md win. This pass does not edit that mockup.

## Screens and routes

No new route. The month list and the month report stay the E03 routes.

| ID | Surface | Route | Reached from | Purpose |
| --- | --- | --- | --- | --- |
| SCR-03 | Miesiące | `/months` | Trainer rail or bottom bar | Obligation window and the timing chip |
| SCR-07 | Raport miesiąca | `/months?month=YYYY-MM` | A month row | Timing sentence and late submit |
| SCR-08 | Macierz | The route E06 names | Admin shell | Same timing chip. E06 owns the table |
| SCR-14 | Przegląd miesiąca | The route E06 names | Admin shell | Same timing chip. E06 owns the cards |
| SCR-15 | Trenerzy | The route E06 names | Admin shell | Same timing chip. E06 owns the row |

SCR-19 stays the E03 delete dialog. SCR-20 stays unused. Below 640 px the trainer rail is the bottom bar. Miesiące stays the current item on SCR-03.

The list contains only months `classifyMonths` returns. A month after the current Warsaw month is absent.

## Key flows

### Months before registration

Protagonist: a trainer registered in 2026, on a phone. Requirements: FR-33, FR-34, FR-35, FR-36, FR-37, UJ-4.

1. The trainer opens SCR-03.
2. Each month from January 2026 through the month before registration shows the chip Zaległy.
3. The registration month does not show Zaległy.
4. The trainer opens one backlog month and files the E03 zero report or the E03 workshop report.
5. That month still shows Zaległy after submit.
6. A trainer registered in 2027 sees no 2026 month.

Climax: each backlog month can reach stage Złożony without losing Zaległy.

Failure: a skipped month stays Brak plus Zaległy. Other months stay open.

### Late month

Protagonist: a trainer on a phone, after Warsaw day 5 of the next month. Requirements: FR-31, FR-32, FR-38, INV-8.

1. An ordinary open month shows Spóźniony on SCR-03 and on SCR-07.
2. SCR-07 shows the late sentence.
3. The trainer submits. A missing file or an incomplete facility still blocks submit. Lateness does not.
4. After submit the stage is Złożony and the timing chip stays Spóźniony.
5. A backlog month on that same date stays Zaległy.

Climax: the late report is submitted in the panel.

Failure: the E03 gap list stays. The timing chip does not change because of that gap.

## State patterns

Parent empty, loading, read error, offline, and focus rules stay. This epic adds the timing chip to those rows.

| Surface | Cold | Empty | Error | Timing |
| --- | --- | --- | --- | --- |
| SCR-03 | Row skeleton | „Brak miesięcy obowiązku.” when the registration month is null or the window is empty | Parent read banner. The previous rows disappear | One timing chip on every obligation row, including stage Brak |
| SCR-07 | Section skeleton | The E03 empty report, plus the timing chip for that month | Parent save banner. Typed fields stay | Late or backlog sentence above the form. Absent when the chip is W terminie |
| SCR-08, SCR-14, SCR-15 | E06 skeleton | E06 empty sentence | E06 read banner | The same timing word. No late sentence and no backlog sentence |

Kind chip: present only when a report row exists. Stage Brak has no kind chip.

A zero report uses the same timing chip as a workshop report.

Keyframe, SCR-03 row: K0 is the month name and the chips. K1 is the row skeleton on reload. K2a restores the chips from `classifyMonths`. K2b is the parent read banner and no stale chips.

Keyframe, late submit on SCR-07: K0 shows Spóźniony and an enabled „Złóż raport” when no E03 gap remains. K1 disables „Złóż raport” while submit runs. K2a shows Złożony, Spóźniony, and the read-only submitted screen. K2b keeps the draft and the gap list. The chip stays Spóźniony.

## Component patterns

No new component and no new token.

| Use | Parent piece | Rule |
| --- | --- | --- |
| Timing chip | `badges` | Text is „W terminie”, „Spóźniony”, or „Zaległy”. Color comes from the parent status pair. Late uses the warning pair, not the error pair. |
| Stage chip | `badges` | Szkic, Złożony, or Brak. The word stays visible beside the timing chip. |
| Kind chip | `badges` | Z warsztatami or Zerowy. Hidden when the stage is Brak. |
| Trainer sentence | text under the chips | Late or backlog sentence on SCR-03 and on SCR-07. Not on an admin surface. |
| Submit | `button` | Stays the E03 control. Lateness does not disable it. |

The panel shall show the timing chip on every obligation month.

WHEN the stage is Brak, the panel shall still show that timing chip.

WHEN the stage is Brak, the panel shall hide the kind chip.

The panel shall not show a chip whose text is „Zwykły”.

On a viewport below 640 px the chips wrap under the month name. „Złóż raport” stays full width and at least 44 px tall.

## Microcopy and accessibility

Voice matches the parent: Polish, the same form for both roles, no exclamation mark. Chip words are the same for the trainer and the administrator. No personal name, no real mailbox, and no amount.

### Chips

- `on_time`: „W terminie”
- `late`: „Spóźniony”
- `backlog`: „Zaległy”
- The epic outcome word „zwykły” is the class name in prose. It is not a chip.

### Trainer only

- Late, on SCR-03 and SCR-07: „Raport jest spóźniony. Złożenie jest nadal możliwe.”
- Backlog, on SCR-03 and SCR-07: „Ten miesiąc jest zaległy. Złóż raport zerowy albo raport z warsztatami.”
- Empty window: „Brak miesięcy obowiązku.”

### Administrator

- Same three chip words.
- Draft body: „Szkic. Treść jest niewidoczna.”
- The admin cell does not say „Złóż raport” and does not use the late sentence or the backlog sentence.

### Accessibility

The accessible name of the timing chip is the Polish word. The color pair is additional. Contrast stays the parent pairs: late uses the warning pair (8,53:1), backlog uses `#6B2D3C` on `#F6E4E8` (8,32:1). The chip is not an icon without text. Focus uses the parent 2 px ring. The sentences are text, not only a color change on the row.
