---
name: Raport miesiąca i warsztaty
status: draft
sources:
  - ../../../ux-system-panel-lpa-v1/DESIGN.md
  - ../../../ux-system-panel-lpa-v1/EXPERIENCE.md
updated: 2026-12-14
---

# Doświadczenie — Raport miesiąca i warsztaty

Behavioral contract for E03. Tokens come from the parent [DESIGN.md](../../../ux-system-panel-lpa-v1/DESIGN.md). Shared shell, voice, and state rules come from the parent [EXPERIENCE.md](../../../ux-system-panel-lpa-v1/EXPERIENCE.md). This file adds only the month-report epic.

UI sentences live under [Microcopy and accessibility](#microcopy-and-accessibility). Elsewhere, „quotes” are those sentences.

The owner accepted this contract on 2026-12-14 05:04 Europe/Warsaw. Where it conflicts with [raport-szkic.html](../../../ux-system-panel-lpa-v1/mockups/raport-szkic.html) or with [raport-szkic-mobile.html](../../../ux-system-panel-lpa-v1/mockups/raport-szkic-mobile.html), this file and the parent DESIGN.md win. This pass does not edit those mockups.

## Screens and routes

Trainer narrow nav stays Miesiące, Placówki, Profil firmy. Below 640 px the rail is gone and the bottom bar shows those three. Miesiące is current on SCR-03. The report is not a fourth rail item.

| ID | Surface | Route | Reached from | Purpose |
| --- | --- | --- | --- | --- |
| SCR-03 | Miesiące | `/months` | Trainer rail or bottom bar | Open the only report for a month |
| SCR-07 | Raport miesiąca | `/months?month=YYYY-MM` | A month row | Draft, zero, upload, submit, read-only |
| SCR-09 | Odczyt raportu | The route E06 names | A submitted cell. E06 owns the chrome | Same submitted fields, read-only |
| SCR-19 | Usuń warsztat | Dialog on SCR-07 | Delete on a draft workshop | The only confirm in this epic |

The role check runs before the query. An anonymous request opens login. A month that is not this trainer's shows „Nie znaleziono.” and no report body. The screen does not say the row belongs to someone else. A dual-role account opens `/months` with no shell flag.

There is no „Nowy raport” control. Opening a month opens that month's report. `month=YYYY-MM` is the day-1 date of that month. SCR-17 stays unused. A draft never links to SCR-09.

While the company name is empty, SCR-03 shows „Uzupełnij profil firmy.” That line does not block the report.

The timing chip has a reserved place on SCR-03 and on SCR-07. E04 writes the words. This epic does not classify the month.

## Key flows

### Month with workshops

Protagonist: a confirmed trainer on a phone. Journey UJ-2. Requirements: FR-11, FR-14, FR-17 through FR-30, FR-56, FR-59 through FR-63, INV-2, INV-4, INV-5, INV-6, INV-10, INV-11, NFR-01, NFR-05.

1. The trainer opens SCR-03 and chooses one month. SCR-07 opens that month's only report. If no row exists yet, the trainer sees „Dodaj warsztat” and „Brak warsztatów w tym miesiącu”.
2. „Dodaj warsztat” adds one block on the same SCR-07. Every workshop stays stacked. There is no second route and no wizard.
3. The trainer picks one model. KF shows hours and children, and no file. Unpaid own-delivery shows children and the file. Paid own-delivery shows children, the file, and a read-only licence line.
4. The trainer picks one of their own facilities. A date outside the month blocks the save. Both dates of a one-day workshop are that day.
5. „Zapisz szkic” stores the draft. Own delivery may save with no file. Enter in a text field does not submit. A dirty form warns before navigation.
6. „Wybierz plik” saves the workshop first, then asks for the signed URL. Uploading shows the file name and „Wgrywanie…”. File actions and „Złóż raport” stay disabled. A stored file shows the name, „Podgląd”, and „Zamień”.
7. The gap list names the workshop and the missing item. „Złóż raport” stays visible, sticky, full width, and disabled while any gap remains. Submit does not ask a second time.
8. A successful submit removes the fields, „Zapisz szkic”, and „Złóż raport”. The sentence is „Raport złożony. Poprawki przyjmuje Fundacja poza panelem.”

Climax: the month is submitted and the screen is read-only.

Failure: the gap list stays, a file is rejected, the version is stale, or the save does not finish. The draft is not marked submitted. There is no offline queue. Deleting a workshop asks once, in SCR-19.

### Month without workshops

Protagonist: a confirmed trainer on a phone. Journey UJ-3. Requirements: FR-15, FR-16, FR-60.

1. The trainer opens a month whose workshop list is empty.
2. „Brak warsztatów w tym miesiącu” is visible only then. The trainer presses it. The panel sets kind to zero and shows the chip „Zerowy”. Workshop fields stay hidden. The press does not submit.
3. „Złóż raport” becomes enabled. The trainer presses it. The same submit function files that one report.
4. The timing-chip place matches the workshop report. The words are E04.

Climax: the zero report is submitted, and a second report for that month cannot be opened.

Failure: any workshop is still on the report. The zero action stays hidden until the last workshop is deleted. An empty „Zapisz szkic”, with no workshop and no zero choice, is refused and creates no row.

## State patterns

Inherited floor, every surface: skeleton in the final shape, no centered spinner, focus ring 2 px that stays after click, reduced motion drops the 160 ms panel motion, `lang="pl"`, contrast 4.5:1, target at least 24 px, primary action at least 44 px tall under 640 px.

### SCR-03

| State | Behavior |
| --- | --- |
| Cold load | Row skeletons. No chip until data arrives. |
| Empty | „Brak miesięcy obowiązku.” No illustration. |
| Loading | The list stays in its skeleton until rows arrive. |
| Error | Banner replaces the rows. „Spróbuj ponownie”. |
| Focus | Each month row in visual order. Enter opens SCR-07. |
| Offline | Read banner. No new report row. |
| Permission | „Nie znaleziono.” No other trainer's months. |
| Mobile | Below 640 px the rail is gone. The bottom bar is current on Miesiące. Rows are full width. |

The company reminder is a line, not a block. The timing chip is an empty place until E04.

### SCR-07

| State | Behavior |
| --- | --- |
| Cold empty month | No row yet. „Dodaj warsztat” and „Brak warsztatów w tym miesiącu”. |
| Draft, workshops | Stacked workshops. „Zapisz szkic”. „Złóż raport” disabled, with the gap list. |
| Draft, zero chosen | Chip „Zerowy”. No workshop fields. „Złóż raport” enabled. |
| Uploading | File name and „Wgrywanie…”. File actions and submit disabled. |
| File rejected | The type sentence or the retry sentence. No stored file. Submit stays disabled when the model needs a file. |
| Stale version | The reload banner. Not marked saved. Local typing is dropped. |
| Submitted | Read-only. The outside-the-panel sentence. No save and no submit. |
| Offline or save error | Parent banners. Fields stay. Submit does not flip to submitted. |
| Permission | „Nie znaleziono.” The form is not rendered. |
| Focus | Tab follows each workshop in stack order, then the sticky submit. Enter in a text field does not submit. |
| Mobile | One column. File control full width. One button chooses the file. Submit is sticky and full width, at least 44 px. |

Submit keyframes on this same screen:

- K0. Gaps are visible. Submit is disabled.
- K1. Submit stays disabled while the action runs.
- K2a. The screen is the submitted read-only state.
- K2b. The draft remains. The save banner or the gap list stays.

The zero control, the file control, and submit each have the rows above. A thin state on any of those three is a failed screen.

### SCR-09

E06 owns the shell. E03 names the fields the trainer sees on a submitted SCR-07: month, kind, each workshop's model, facility, both dates, children, hours when the model is KF, the file name when the model is own delivery, and the licence line when the model is paid own-delivery. No unit rate.

| State | Behavior |
| --- | --- |
| Cold load | Content skeletons. |
| Empty | A draft never opens this surface. The matrix cell stays put. |
| Loading | Skeletons until the submitted body arrives. |
| Error | Read banner. „Spróbuj ponownie”. |
| Focus | The read-only regions in field order. No edit control. |
| Offline | Read banner. |
| Permission | A trainer session on another trainer's report shows „Nie znaleziono.” |

There is no accept control and no return control.

### SCR-19

| State | Behavior |
| --- | --- |
| Cold load | The dialog opens with the title and two actions. The workshop stays until confirm. |
| Empty | Not used. The dialog opens only from a workshop that exists. |
| Loading | Confirm disables both actions until the delete returns. |
| Error | The dialog stays. The workshop stays. The save banner shows. |
| Focus | Focus moves inside and stays there. |
| Offline | The dialog stays. Nothing is deleted. |
| Permission | „Nie znaleziono.” The dialog does not open for another trainer's workshop. |

Esc closes the dialog and does not delete. Focus returns to the delete control.

## Component patterns

No new component and no new token.

| Use | Parent piece | Rule |
| --- | --- | --- |
| Model | `select` | One control. Fields for the chosen model appear under it. |
| Dates | `date-picker` | Both dates sit inside the report month. |
| Children and hours | `input` | Count only. Hours only for KF. |
| File | `file-upload-base` | One button, full width. States: missing, uploading, uploaded, rejected. |
| Save | `button` | „Zapisz szkic”. Not sticky. |
| Submit | `button` | „Złóż raport”. Sticky, full width, at least 44 px under 640 px. Disabled while gaps remain or an upload runs. |
| Delete | `button` then dialog | Opens SCR-19. The only confirm. |
| Licence | read-only line | Fee in the AD-57 format, or „Kwota niedostępna”. No unit rate. |
| Gap list | alert region | Names the workshop, then the missing item. |
| Banners | error region | Not PRO `alerts`. |

## Microcopy and accessibility

Voice matches the parent: Polish, the same form for both roles, no exclamation mark. Example facility text stays „Placówka przykładowa”. No personal name, no real mailbox, no amount, and no unit rate.

### Shared

- Permission: „Nie znaleziono.”
- Read failed: „Nie udało się wczytać danych.” Action: „Spróbuj ponownie”.
- Offline: „Brak połączenia. Zapis nie doszedł.”
- Save failed: „Nie udało się zapisać.”
- Leave: „Masz niezapisane zmiany.” Actions: „Zostań” and „Wyjdź”.
- Stale version: „Ten szkic zmieniono w innej karcie. Wczytaj ponownie.”
- Submitted: „Raport złożony. Poprawki przyjmuje Fundacja poza panelem.”
- Company reminder on SCR-03: „Uzupełnij profil firmy.”
- Empty month list: „Brak miesięcy obowiązku.”
- Upload hint: the file must not contain a child's identity.

### SCR-07 fields

Labels: „Model”, „Placówka”, „Data od”, „Data do”, „Liczba godzin (1 godzina = lekcja 45 minut)”, „Liczba dzieci. Wpisz liczbę. Nie wpisuj imion ani danych dzieci.”

Model options: „Zlecenie KF”, „Nieodpłatna realizacja własna”, „Odpłatna realizacja własna”.

Licence label: „Licencja”. The value is the formatted fee or „Kwota niedostępna”. Format: locale `pl-PL`, currency `PLN`, two fraction digits. Do not print a sample amount and do not print the unit rate.

File: „Wybierz plik”, „Wgrywanie…”, „Podgląd”, „Zamień”. Type or size: „Dozwolone: PDF, JPG, PNG do 10 MB.” Failed or expired upload: „Nie udało się wgrać pliku. Wybierz plik ponownie.”

KF file drop: „Plik potwierdzenia został usunięty, bo zlecenie KF go nie używa.”

Zero: „Brak warsztatów w tym miesiącu”. Chip: „Zerowy”.

Empty save gap: name the missing choice, „Dodaj warsztat” or „Brak warsztatów w tym miesiącu”.

Workshop gap: the workshop label, then the missing item, for example a missing file or an incomplete facility. Do not use a sample child count.

Actions: „Dodaj warsztat”, „Zapisz szkic”, „Złóż raport”, „Usuń warsztat”.

### SCR-19

Title: „Usuń warsztat”. Actions: „Usuń warsztat” and „Zostaw”. Esc matches „Zostaw”.

### Currency and keyboard

The fee line uses the format above. A missing amount is the sentence „Kwota niedostępna”, not a zero figure and not a blank that looks saved.

Keyboard: the trainer can add a workshop, save, choose a file, and submit with the keyboard (NFR-05). Tab order follows the stack. The sticky submit stays in the tab order. The dialog traps focus. The focus ring is `{semantic.focus-ring}`, 2 px, and it stays after a click.
