---
name: Powiadomienia
status: draft
sources:
  - ../../../ux-system-panel-lpa-v1/DESIGN.md
  - ../../../ux-system-panel-lpa-v1/EXPERIENCE.md
updated: 2026-12-14
---

# Doświadczenie — Powiadomienia

Behavioral contract for E05 mail. Tokens come from the parent [DESIGN.md](../../../ux-system-panel-lpa-v1/DESIGN.md). Shared shell, voice, and state rules come from the parent [EXPERIENCE.md](../../../ux-system-panel-lpa-v1/EXPERIENCE.md). This file adds the two trainer mails and the link back to the month.

UI sentences live under [Microcopy and accessibility](#microcopy-and-accessibility). Elsewhere, „quotes” are those sentences.

The owner accepted this contract on 2026-12-14 05:40 Europe/Warsaw. The sample [msg-przypomnienie.html](msg-przypomnienie.html) shows MSG-01. This file and the parent DESIGN.md win where the sample differs.

## Screens and routes

No new route. SCR-20 stays unused. SCR-19 stays the E03 delete dialog.

| ID | Surface | Route | Reached from | Purpose |
| --- | --- | --- | --- | --- |
| MSG-01 | Reminder mail | The month URL below | Warsaw day 1, at or after 08:00 | Previous obligation month |
| MSG-02 | Late mail | The same month URL | Warsaw day 6 of the following month | One late notice |
| SCR-07 | Raport miesiąca | `/months?month=YYYY-MM` | The mail button | That month |
| SCR-03 | Miesiące | `/months` | Trainer rail, or a failed send | Timing chip remains |
| SCR-01 | Logowanie | `/login` | A mail link with no session | Return to the month URL when the path is allowed |

`month=YYYY-MM` is the day-1 date of that month (AD-20). The backup job and the n8n watcher have no screen.

## Key flows

### Reminder and late notice

Protagonist: a trainer, in the mailbox, then on a phone. Requirements: FR-39, FR-40, FR-64, FR-65, FR-66, UJ-6.

1. On Warsaw day 1, at or after 08:00, the trainer receives one MSG-01 for the previous month when that month is an obligation and is not backlog.
2. The example from the parent stands: 1 March names luty and the deadline 5 marca. A submitted month still receives MSG-01.
3. A backlog month receives neither mail. A trainer registered in April 2026 receives no 1 April mail for March.
4. On Warsaw day 6 of the following month, the trainer receives one MSG-02 when the class is late. A month already past day 6 on the first production run receives no MSG-02.
5. The button opens that month. A logged-in session opens SCR-07. A logged-out session opens SCR-01 and then returns to that month URL.
6. A login that started on SCR-01 still opens the role home.

Climax: the trainer opens the month named in the mail.

Failure: the send does not finish. The month list still shows the timing chip. The mail is not marked sent.

## State patterns

Parent empty, loading, read error, offline, and focus rules stay on SCR-03 and SCR-07. This epic adds the mail states.

| Surface | Not sent | Sent | Open, session on | Open, session off |
| --- | --- | --- | --- | --- |
| MSG-01 | No mail. SCR-03 chip stays | One mail for the previous obligation month | SCR-07 for that month | SCR-01, then that month URL |
| MSG-02 | No mail before day 6, and no mail for backlog | One mail on day 6 | SCR-07 for that month | SCR-01, then that month URL |
| Backlog month | No MSG-01 and no MSG-02 | No mail | The trainer opens the row from SCR-03 | Same as any other month link |
| SCR-03 | Chip visible | Chip visible | Chip visible | Login, then the list |

There is no offline queue. A failed send leaves `sent_at` empty and retries on a later hour at or after 08:00.

Keyframe, mail button: K0 is the sentence and „Otwórz raport”. K1 is the month skeleton after the click. K2a is SCR-07 for that month. K2b is SCR-01 when no session exists, then the same month after login.

## Component patterns

No new component and no new token.

| Use | Parent piece | Rule |
| --- | --- | --- |
| Wordmark | text | The E01 text wordmark. No image |
| Sentence | text | One sentence from the microcopy table |
| Button | pill | „Otwórz raport”. `{semantic.bg-brand-solid}` and `{semantic.text-primary_on-brand}`. Radius 30 px. At least 44 px tall |
| Duty line | text | One line under the button. No opt-out control |
| Sender | address pattern | `panel@updates.example.com` |

The panel shall send MSG-01 and MSG-02 as short HTML with one pill button.

The panel shall not put an image in that HTML.

WHEN the session is missing, the panel shall open login and then the mail month URL.

WHEN login starts on SCR-01, the panel shall open the role home.

## Microcopy and accessibility

Voice matches the parent: Polish, a plain statement, no exclamation mark, no emoji. No personal name, no real mailbox, and no amount. The sample address pattern is `panel@updates.example.com`.

### Subjects

- MSG-01: „Raport za {poprzedni miesiąc}. Termin: 5 {bieżący miesiąc}.”
- MSG-02: „Raport za {miesiąc} jest spóźniony.”

### Body

- MSG-01: „Raport za {poprzedni miesiąc}. Termin: 5 {bieżący miesiąc}.” Example: 1 March, luty, termin 5 marca.
- MSG-02: „Raport za {miesiąc} jest spóźniony. Złożenie jest nadal możliwe.”
- Button, both mails: „Otwórz raport”
- Duty line, both mails: „Ta wiadomość dotyczy obowiązku raportu.”
- The duty line is a product reading. It is not a legal opinion. There is no opt-out control.

### Month forms

The parent example uses „luty” after „za” and „marca” in the deadline date. The build uses those forms for each month. It does not invent a second sentence.

### Accessibility

The button text is the accessible name. Color is not the only signal. The yellow fill is `#FFD803` and the label is `#081A33` (12,50:1). The button target is at least 44 px tall. The mail is HTML with the sentence in text, not only in an image.
