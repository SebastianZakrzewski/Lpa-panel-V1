---
name: Panel administratora i eksporty
status: accepted
sources:
  - ../../ux-system-panel-lpa-v1/DESIGN.md
  - ../../ux-system-panel-lpa-v1/EXPERIENCE.md
updated: 2026-12-14
---

# Doświadczenie — Panel administratora i eksporty

Behavioral contract for E06. Tokens come from the parent [DESIGN.md](../../ux-system-panel-lpa-v1/DESIGN.md). Shared shell, voice, and state rules come from the parent [EXPERIENCE.md](../../ux-system-panel-lpa-v1/EXPERIENCE.md). Decisions are in [joint-e06.md](joint-e06.md).

UI sentences live under [Microcopy and accessibility](#microcopy-and-accessibility). Elsewhere, „quotes” are those sentences.

The owner accepted this contract on 2026-12-14 05:52 Europe/Warsaw. Where it conflicts with [macierz-administratora.html](../../ux-system-panel-lpa-v1/mockups/macierz-administratora.html), this file and the parent DESIGN.md win.

## Screens and routes

No new screen id. SCR-20 stays unused. SCR-10 stays on E02.

| ID | Surface | Route | Reached from | Purpose |
| --- | --- | --- | --- | --- |
| SCR-14 | Przegląd miesiąca | `/admin` | Admin home. A solo admin lands here | Month counts and both exports |
| SCR-08 | Macierz | `/admin/matrix` | Rail or a SCR-14 card | Trainers by month, 25 per page |
| SCR-15 | Trenerzy | `/admin/trainers` | Rail or a SCR-14 card | One month, status filter, side preview |
| SCR-09 | Odczyt raportu | The submitted-report route E06 names | „Otwórz” on a Złożony cell | Read-only submitted fields |

`month=YYYY-MM` is the selected month. `page` is the trainer page. SCR-08 reads no other search param.

## Key flows

### Read the month

Protagonist: an administrator. Requirements: FR-41, FR-42, FR-43, FR-44, FR-45, FR-69, NFR-05, NFR-07.

1. The administrator opens SCR-14 and sees counts for the selected month. A draft count does not open workshop content.
2. SCR-08 lists 25 trainers. From 1024 px the columns run from January of that year through the selected month, floored at 2026-01. Below 1024 px each card shows that month only.
3. A cell shows „Szkic”, „Złożony”, or „Brak”, a kind chip only when the stage is not Brak, and the timing word. „Szkic” and „Brak” have no „Otwórz”.
4. „Otwórz” on „Złożony” opens SCR-09. The screen has no edit, no accept, no return, and no unit rate. Closing it returns focus to that cell.
5. The command menu, from 1024 px, navigates to overview, matrix, trainers, and facilities.

Climax: the administrator reads a submitted report and cannot change it.

Failure: a trainer session shows „Nie znaleziono.” A failed read replaces the table and offers „Spróbuj ponownie”.

### Download the month

Protagonist: an administrator. Requirements: FR-46, FR-47, FR-48, FR-49, FR-50, FR-51, FR-52, FR-67, NFR-06.

1. The administrator selects one month on SCR-14 or SCR-08. Both download buttons stay disabled until that month is set.
2. One click downloads one `.xlsx` file for the whole month. The SCR-15 filter does not change the file.
3. The command menu starts the same two files for the `month` param. A missing param leaves those two items inactive.
4. A failed download shows „Nie udało się pobrać pliku.” The selected month stays.

Climax: one click delivers one whole-month file.

Failure: the file is refused, or the session is not admin. The month stays selected. A trainer session sees „Nie znaleziono.”

## State patterns

Inherited floor: skeleton in the final shape, focus ring 2 px, reduced motion, `lang="pl"`.

| Surface | Empty | Error | Draft | Submitted |
| --- | --- | --- | --- | --- |
| SCR-08 | „Brak trenerów.” | „Nie udało się wczytać danych.” and „Spróbuj ponownie” | Chips and the draft sentence. No link | „Otwórz” |
| SCR-14 | „Brak danych tego miesiąca.” Both exports stay visible | Read banner, and a separate file banner | Count card with no workshop body | Card opens the same month on SCR-15 |
| SCR-15 | „Brak trenerów.” A miss shows „Nic nie pasuje.” and „Wyczyść filtr” | Read banner | Row with no content link | Preview plus „Otwórz” |
| SCR-09 | Does not open for a draft | Read banner | Route does not exist for a draft | Read-only fields |

Offline uses the parent banner. There is no offline queue.

## Component patterns

No new component. The pager is two buttons, as on SCR-10. The command menu is the parent FREE modal and input.

| Piece | Rule |
| --- | --- |
| Stage chip | „Szkic”, „Złożony”, or „Brak”. The word is visible. |
| Kind chip | Present only when the stage is not Brak. |
| Timing chip | „W terminie”, „Spóźniony”, or „Zaległy”. Spóźniony is not the error color. |
| Draft sentence | „Szkic. Treść jest niewidoczna.” No late sentence and no backlog sentence. |
| Export buttons | Two secondary buttons. Each downloads one whole-month file. |
| Preview | From 1024 px, 360 px, focus is not trapped. Below 1024 px, a full-width overlay. Esc returns focus to the card. |

## Microcopy and accessibility

Copy stays the parent sentences. This epic adds no new error sentence.

- Matrix caption names trainers by month.
- A cell's accessible name is the company, the month, and the chip words.
- Keyboard order follows the visual order (NFR-05). One tab stop per cell. „Otwórz” is the link inside a submitted cell.
- The command menu is `role="dialog"` and `aria-modal="true"`. Esc returns focus to the opener.
- Color is not the only signal. The chip word is the name.
