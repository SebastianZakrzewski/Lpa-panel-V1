---
name: Placówki trenera
status: draft
sources:
  - ../../../ux-system-panel-lpa-v1/DESIGN.md
  - ../../../ux-system-panel-lpa-v1/EXPERIENCE.md
updated: 2026-12-14
---

# Doświadczenie — Placówki trenera

Behavioral contract for E02. Tokens come from the parent [DESIGN.md](../../../ux-system-panel-lpa-v1/DESIGN.md). Shared shell, voice, and state rules come from the parent [EXPERIENCE.md](../../../ux-system-panel-lpa-v1/EXPERIENCE.md). This file adds only the facilities epic.

UI sentences live under [Microcopy and accessibility](#microcopy-and-accessibility). Elsewhere, „quotes” are those sentences.

The owner accepted this contract on 2026-12-14 04:48 Europe/Warsaw. Where it conflicts with [placowki-listy.html](../../../ux-system-panel-lpa-v1/mockups/placowki-listy.html) or with [placowka.html](../../../ux-system-panel-lpa-v1/mockups/placowka.html), this file and the parent DESIGN.md win.

## Screens and routes

Trainer narrow nav stays Miesiące, Placówki, Profil firmy. Below 640 px the rail is gone and the bottom bar shows those three. Placówki is current on SCR-05. Admin rail item four is Placówki.

| ID | Surface | Route | Reached from | Purpose |
| --- | --- | --- | --- | --- |
| SCR-05 | Lista placówek | `/facilities` | Trainer rail or bottom bar | Own rows, newest first, no pager |
| SCR-06 | Placówka | `/facilities/new`, `/facilities/[id]` | „Dodaj placówkę” or a row | Create or update one own facility |
| SCR-10 | Placówki wszystkich | `/admin/facilities` | Admin rail. E06 command menu links here later | Read-only list, page size 25, preview |

The role check runs before the query. An anonymous request opens login. A trainer id that is not theirs, an admin-only session on a trainer route, or a trainer session on `/admin/facilities` shows „Nie znaleziono.” and no row contents. The screen does not say the row belongs to someone else. A dual-role account opens both URLs. The switcher does not set a mode.

SCR-10 from 1024 px keeps the list and a 360 px preview. Below 1024 px the rows are cards and the preview is a full-width modal overlay of the same SCR-10. Esc closes it and focus returns to that card. No new screen id.

## Key flows

### Own facilities

Protagonist: a confirmed trainer. Requirements: FR-05, FR-06, FR-07, FR-08, FR-10, FR-57, FR-68, FR-71, FR-72, NFR-03, NFR-04.

1. The trainer opens SCR-05. Rows are full width below 640 px. Each row shows the name, the city, the chip when the row is incomplete, and a muted second line: the street, or „Bez ulicy”.
2. „Dodaj placówkę” opens SCR-06 with empty fields. A row opens SCR-06 with that facility.
3. The trainer saves. Missing required fields still save. The form stays open. „Placówka zapisana.” is a status, not a dialog. The chip „Niekompletna” and a gap list appear when the row is incomplete.
4. A bad postal code or a bad email rejects the save. Typed values stay. Focus moves to the first rejected field.
5. Closing SCR-06 returns to SCR-05. The saved row is first, because the list is newest first.

Climax: the incomplete facility is saved, marked, and still on screen.

Failure: bad postal, bad email, a digit-sequence rejection, offline, or someone else's id. The chip does not appear for a save that did not finish. There is no offline queue.

### Every facility

Protagonist: an administrator. Requirements: FR-70, NFR-07.

1. The administrator opens SCR-10. From 1024 px the columns are Nazwa, Miejscowość, Firma, and the chip. There is no sort control and no filter control.
2. An empty company name reads „Profil bez nazwy firmy”. The muted second line is the street, or „Bez ulicy”.
3. A row opens the preview: the same fields as SCR-06, read-only, plus the chip and the company name. No „Zapisz”, no archive, no delete, and no draft report.
4. The pager reads „Strona {n} z {m}”, with „Poprzednia” and „Następna”. The URL carries `page` only.
5. Below 1024 px the same preview opens as a full-width overlay. Esc closes it. Focus returns to the card. The list scroll stays.

Climax: the administrator reads one facility without an edit control.

Failure: a trainer session sees „Nie znaleziono.” and not their own rows. A failed read replaces the table, hides the pager, and offers „Spróbuj ponownie”.

## State patterns

Inherited floor, every surface: skeleton in the final shape, no centered spinner, focus ring 2 px that stays after click, reduced motion drops the 160 ms panel motion, `lang="pl"`, contrast 4.5:1, target at least 24 px, primary action at least 44 px tall under 640 px.

### SCR-05

| State | Behavior |
| --- | --- |
| Cold load | Row skeletons. No chip until data arrives. |
| Empty | „Nie masz placówek.” and „Dodaj placówkę”. No illustration. |
| Error | Banner replaces the rows. „Spróbuj ponownie”. |
| Focus | „Dodaj placówkę”, then each row link in visual order. Enter opens SCR-06. |
| Offline | Banner. No chip for a save that did not finish. |
| Permission | „Nie znaleziono.” No row contents. |
| Mobile | Below 640 px the rail is gone. The bottom bar is current on Placówki. Rows are full width. |

No validation state and no submitted state. The incomplete chip sits on the row. There is no row menu.

### SCR-06

| State | Behavior |
| --- | --- |
| Cold load | New: empty fields and „Zapisz placówkę”. Existing: field skeletons, then values. |
| Empty | The form is the empty state. One primary action. |
| Loading | Submit disables the primary button. Typed values stay. |
| Error | Save, read, or offline banners above. Values stay. |
| Validation | Rejected postal or email only. Gap list after a successful incomplete save. |
| Focus | Tab follows the label order. Enter in a single-line field saves. Enter in „Notatka” inserts a newline. Esc does nothing. |
| Offline | Banner. The chip does not appear unless this save succeeded. |
| Permission | „Nie znaleziono.” The form is not rendered. |
| Mobile | One column. Primary button full width, at least 44 px. |

After save, the form stays open. Closing returns to SCR-05. IF the fields differ from the saved values, the panel warns before navigation. A clean form navigates without that warning.

### SCR-10

| State | Behavior |
| --- | --- |
| Cold load | Table skeletons from 1024 px. Card skeletons below. |
| Empty | „Brak placówek.” No add action. |
| Error | Banner replaces the table. Pager hides. |
| Focus | Rail, then rows, then pager. From 1024 px the preview does not trap focus. Esc closes it and returns focus to that row. Scroll position stays. |
| Offline | Read banner. No write. |
| Permission | Trainer session: „Nie znaleziono.” Own rows are not painted in the admin chrome. |
| Narrow | Below 1024 px, cards. The 360 px column does not appear. The preview is a full-width modal overlay. Focus moves in and returns to the card. Esc closes. |

## Component patterns

No new component and no new token.

| Use | Parent piece | Rule |
| --- | --- | --- |
| SCR-06 | `input`, `select`, `textarea`, `form` | Label on every field. Optional fields carry „nieobowiązkowe”. `aria-invalid` only on a rejected postal code or email. |
| Primary action | `button` | „Zapisz placówkę”. Pill. Full width and at least 44 px tall under 640 px. |
| Chip | warning pair | `{colors.warning-700}` on `{colors.warning-50}`, plus the word „Niekompletna”. |
| SCR-05 rows | list links | Name, city, chip, muted street line. No pager. No row menu. |
| SCR-10 from 1024 px | `table`, `slideout-menu` | Columns Nazwa, Miejscowość, Firma, chip. Preview width `{spacing.detail-width}`. Not modal. |
| SCR-10 below 1024 px | same preview, modal | Full-width overlay. Esc closes. Focus returns to the card. |
| Banners | error region | Not PRO `alerts`. |
| Pager | two buttons and a status | „Poprzednia”, „Następna”, „Strona {n} z {m}”. |

## Microcopy and accessibility

Voice matches the parent: Polish, the same form for both roles, no exclamation mark. Example names are „Placówka przykładowa A”, „Placówka przykładowa B”, and „Firma przykładowa A”. No personal name, no real mailbox, no amount.

### Shared

- Permission: „Nie znaleziono.”
- Read failed: „Nie udało się wczytać danych.” Action: „Spróbuj ponownie”.
- Offline: „Brak połączenia. Zapis nie doszedł.”
- Save failed: „Nie udało się zapisać.”
- Success: „Placówka zapisana.”
- Leave: „Masz niezapisane zmiany.” Actions: „Zostań” and „Wyjdź”.
- Postal: „Kod pocztowy ma postać 00-000.”
- Email: „Podaj poprawny e-mail.”
- Digit sequence: „To pole nie przyjmuje tego ciągu cyfr.” Do not write PESEL.
- Kind, when the column disallows null and the control is empty: „Wybierz rodzaj.”
- Gap list, shape only: „Brakuje rodzaju, kodu pocztowego i kontaktu.” Name the items that are actually missing.
- Second line when the street is empty: „Bez ulicy”.
- Empty company: „Profil bez nazwy firmy”.

### SCR-05

- Title: „Placówki”
- Empty: „Nie masz placówek.”
- Add: „Dodaj placówkę”
- Chip: „Niekompletna”

### SCR-06

Labels, in order: „Nazwa”, „Rodzaj”, „Miejscowość”, „Kod pocztowy”, „Ulica i numer”, „Osoba kontaktu”, „Telefon”, „E-mail”, „Notatka”.

„Ulica i numer”, „Osoba kontaktu”, and „Notatka” carry „nieobowiązkowe”. Kind options: „Szkoła lub placówka edukacyjna” and „Organizacja lub klub”. Primary: „Zapisz placówkę”.

Do not mark a missing field with `aria-invalid`. Do not use „Podaj kod pocztowy.”, „Wybierz rodzaj.” except the `NOT NULL` kind case above, or „Podaj telefon albo e-mail.” as field errors. Those three sentences in the parent mock lose to the gap list.

Keyboard: Tab follows the label order. Enter in a single-line field saves. Enter in „Notatka” inserts a newline. Esc does nothing on this screen.

### SCR-10

- Empty: „Brak placówek.”
- Columns: „Nazwa”, „Miejscowość”, „Firma”, chip.
- Pager: „Poprzednia”, „Następna”, „Strona {n} z {m}”.
- Preview: the SCR-06 fields, read-only, plus the chip and the company name. No „Zapisz”.

Keyboard: from 1024 px, focus can move into the preview and the preview does not trap it. Esc returns focus to the row. Below 1024 px the overlay traps focus until Esc, then focus returns to the card.

Page language is `pl`. The chip text is present, so color is not the only signal. Error red is only the rejected-save pair.
