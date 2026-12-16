---
title: "PRD — Panel LPA v2 delta"
template: prd
status: draft
created: 2026-12-16
updated: 2026-12-16
sources:
  - ./prd-panel-lpa-v1.md
  - ../ux-system-panel-lpa-v1/EXPERIENCE.md
  - ../../../docs/engineering/implementation/autonomous-decisions.md
---

# PRD — Panel LPA v2 delta

Change contract against the accepted v1 PRD. It lists only what changes. A v1 rule that this file does not name stays as written in [prd-panel-lpa-v1.md](./prd-panel-lpa-v1.md).

This file is a draft for build slicing. It is not a sign-off of the document. The product decisions in it were approved by the owner on 2026-12-16 and are final for this delta. No stack, schema, hosting, or migration SQL is chosen here.

Readers: the owner, the architect, and agents who slice stories. Prose is English. Panel UI copy is Polish and quoted. The thin `prd` template forbids `FR` prefixes. v1 already keeps `FR`, `NFR`, and `INV` so Linear traceability has testable rows. This delta keeps that deviation. New functional ids start at FR-73. v1 stops at FR-72.

Privacy for this public repo: no real personal names, no real email addresses (`example.com` only if an address is ever required), no amounts or rates, no real hostnames (`panel.<foundation-domain>` if a host is named). Child data stays aggregate: counts and ages only.

## How to read a requirement

The binding sentence is the single `shall` in [Functional requirements](#functional-requirements), [Invariants](#invariants), or [Quality requirements](#quality-requirements). [Acceptance criteria](#acceptance-criteria) is the test for that sentence. [UI copy](#ui-copy) and the lists under [Reference lists](#reference-lists) are the allowed values and labels those tests use.

`Extends` names the v1 epic that already owns the noun. This delta does not open or close an epic.

## Confirmed, not changed

Owner decisions on 2026-12-16 that keep a v1 rule:

- The report stays one per trainer per month. There is no per-workshop submission. FR-59, FR-60, and INV-10 stay.
- A workshop still cannot move to another report month. INV-11 and FR-61 stay.
- Both delivery dates still have to fall inside the report month. FR-25 stays and applies to the start date and the end date.
- Own realisation, paid or unpaid, still needs an uploaded confirmation file before submission. A missing file still saves a draft and still blocks submission. FR-22, FR-62, and FR-63 stay. FR-23 stays: model „Zlecenie KF” does not ask the trainer for that file. FR-94 forbids a declaration in place of the file.
- One lesson hour is still 45 minutes. FR-24 stays. The label stays „Liczba godzin (1 godzina = lekcja 45 minut)”.
- The trainer summary still sums lesson hours for „Zlecenie KF” only, plus children and licence for the paid model, plus children for the unpaid model. FR-49 and FR-50 stay. Non-KF lesson hours are stored and exported on the workshop row. They are not added into the FR-49 hour sum.
- Postal code stays required for facility completeness. FR-68 stays.
- The facility still has one email field. FR-72 stays. There is no second facility email.
- Launch still has no report approval, no send-back, and no admin edit of a trainer report. FR-12, FR-13, FR-45, and INV-6 stay. Phase 2 owns the later statuses.
- The trainer still sees only their own facilities. The administrator still sees every facility read-only. FR-10 and FR-70 stay.
- Child data is still a count, never a name or other participant identifier. INV-2 and NFR-01 stay. Age-from and age-to are integers, not a roster.
- Licence math stays FR-27 through FR-30. This delta adds no rate, no amount, and no rate screen.
- Administrator overview counters stay as they are. See OQ-D7. Do not change them from this delta.
- FR-14 stays the rule (1..N workshops in one report). The known implementation break is [Known v1 defect](#known-v1-defect). This delta does not fix it.

## Launch scope

In launch, on top of v1:

- Facility completeness is five fields only: name, kind, city, postal code, voivodeship. Every other facility field is optional and does not block submission.
- Facility kind is the ten-value dictionary. Voivodeship is the 16-value list. County depends on voivodeship and is optional. RSPO and website are optional.
- One facility contact person, with position, phone, and email, all optional.
- Optional contact phone on the company profile. No invoice fields.
- Workshop fields in [Reference lists](#reference-lists): dates, funding source, optional Foundation order number for „Zlecenie KF” only, groups, lesson hours on every model, classes, age range, optional co-trainer text, course text, and the month truth checkbox.
- Trainer landing „Pulpit”, and „Moje warsztaty” (month grid plus cross-month list in one screen; four trainer nav destinations: Pulpit, Moje warsztaty, Placówki, Profil).
- Text search and voivodeship filter on both facility lists. Trainer list shows „Niekompletna”.
- Workshop `.xlsx` gains the new columns. v1 columns and the v1 row population stay.

## Phase 2, out of launch

Each line is out of scope. No launch FR implements it.

- Trainer billing and settlements, and administrator billing and settlements, wait for phase 2 (BR-OD12).
- Statuses „Zatwierdzony” and „Zafakturowany”, and the trainer lock after approval, wait for phase 2 with billing (BR-OD13).
- „Biblioteka LPA” waits for phase 2 (BR-OD14).
- „Aktualności” waits for phase 2 (BR-OD15).
- „Kontakt z Fundacją” waits for phase 2 (BR-OD16).
- Foundation approval of an account waits for phase 2 (BR-OD01, still out of launch).
- Workshop scope „Zakres” and modules „Zrealizowane moduły” wait for phase 2 (BR-OD17).

## Changes to existing requirements

The new sentence is the binding text. The old sentence is the v1 row.

| ID | Old rule | New rule |
| --- | --- | --- |
| FR-03 | Panel shall ograniczyć profil do nazwy firmy, NIP i adresu. | The panel shall limit the company profile to company name, NIP, address, and optional phone. |
| FR-05 | Panel shall zapisać placówkę: nazwa, rodzaj, miejscowość, kod pocztowy, ulica, kontakt, telefon, e-mail, notatka. | The panel shall save name, kind, city, postal code, street, voivodeship, county, RSPO, website, contact, position, phone, email, and note. |
| FR-06 | Panel shall przyjąć rodzaj szkoła lub placówka edukacyjna, albo organizacja lub klub. | The panel shall offer exactly the ten labels in the facility-kind list. |
| FR-07 | Panel shall uznać komplet przy nazwie, rodzaju, miejscowości, kodzie pocztowym i jednym kontakcie. | The panel shall treat a facility as complete only with name, kind, city, postal code, and voivodeship. |
| FR-08 | IF brakuje pola obowiązkowego placówki, THEN panel shall oznaczyć placówkę. | IF name, kind, city, postal code, or voivodeship is missing, THEN the panel shall mark the facility incomplete. |
| FR-09 | IF warsztat wskazuje niekompletną placówkę, THEN panel shall zablokować przesłanie raportu. | IF a workshop facility lacks name, kind, city, postal code, or voivodeship, THEN the panel shall block submission. |
| FR-19 | IF model to zlecenie KF, THEN panel shall wymagać liczby godzin. | The panel shall require lesson hours as an integer of 1 or greater on every workshop. |
| FR-47 | Panel shall ująć w wierszu warsztatu trenera, placówkę, daty, model, dzieci, godziny i opłatę. | The panel shall keep the v1 export columns and add every v2 column in the export list. |
| FR-57 | Panel shall nie wymagać ulicy, osoby kontaktu, drugiego kontaktu ani notatki. | The panel shall not require street, county, RSPO, website, contact person, position, phone, email, or note. |
| NFR-03 | Panel shall ograniczyć dane kontaktu placówki do osoby, telefonu i jednego e-maila. | The panel shall limit facility contact to one person, one position, one phone, and one email. |
| INV-4 | IF warsztat wskazuje niekompletną placówkę, THEN panel shall zablokować przesłanie raportu. | IF a workshop facility lacks name, kind, city, postal code, or voivodeship, THEN the panel shall block submission. |

FR-19 reconciliation: v1 required lesson hours only for „Zlecenie KF”. Launch requires them on every model. FR-24 still defines the unit as one 45-minute lesson. FR-20 and FR-21 still require the children count on their models. FR-49 still sums hours for „Zlecenie KF” only.

Contact reconciliation: v1 completeness treated one contact as required, and the experience text treated that contact as phone or email. Launch drops contact from completeness. Position is new and optional. The second contact person is removed. FR-72 still allows only one email.

## Functional requirements

Each cell is one EARS sentence. Tests are in [Acceptance criteria](#acceptance-criteria).

| ID | Requirement | Source | Extends |
| --- | --- | --- | --- |
| FR-03 | The panel shall limit the company profile to company name, NIP, address, and optional phone. | BR-Z15 | E01 |
| FR-05 | The panel shall save name, kind, city, postal code, street, voivodeship, county, RSPO, website, contact, position, phone, email, and note. | BR-Z13, BR-Z14 | E02 |
| FR-06 | The panel shall offer exactly the ten labels in the facility-kind list. | BR-Z12 | E02 |
| FR-07 | The panel shall treat a facility as complete only with name, kind, city, postal code, and voivodeship. | BR-Z11 | E02 |
| FR-08 | IF name, kind, city, postal code, or voivodeship is missing, THEN the panel shall mark the facility incomplete. | BR-Z11 | E02 |
| FR-09 | IF a workshop facility lacks name, kind, city, postal code, or voivodeship, THEN the panel shall block submission. | BR-Z11 | E02, E03 |
| FR-19 | The panel shall require lesson hours as an integer of 1 or greater on every workshop. | BR-Z23 | E03 |
| FR-47 | The panel shall keep the v1 export columns and add every v2 column in the export list. | BR-Z21 | E06 |
| FR-57 | The panel shall not require street, county, RSPO, website, contact person, position, phone, email, or note. | BR-Z11, BR-Z13, BR-Z14 | E02 |
| FR-73 | The panel shall not show invoice fields on the trainer profile. | BR-Z15 | E01 |
| FR-74 | The panel shall reflect a facility-kind dictionary edit without an application deploy. | BR-Z12 | E02 |
| FR-75 | The panel shall require one voivodeship from the voivodeship list. | BR-Z13 | E02 |
| FR-76 | The panel shall offer a county only from the selected voivodeship. | BR-Z13 | E02 |
| FR-77 | The panel shall not require a county for report submission. | BR-Z13 | E02 |
| FR-78 | The panel shall not require an RSPO number for report submission. | BR-Z13 | E02 |
| FR-79 | The panel shall not require a website for report submission. | BR-Z13 | E02 |
| FR-80 | The panel shall keep a single facility contact person. | BR-Z14 | E02 |
| FR-81 | The panel shall require one value from the funding-source list. | BR-Z16 | E03 |
| FR-82 | WHEN the funding source is Inne, THEN the panel shall require a description of 1 to 200 characters. | BR-Z16 | E03 |
| FR-83 | IF the model is Zlecenie KF, THEN the panel shall show an optional order-number field. | BR-Z16 | E03 |
| FR-84 | IF the model is not Zlecenie KF, THEN the panel shall hide the order-number field. | BR-Z16 | E03 |
| FR-85 | The panel shall require a group count as an integer of 1 or greater. | BR-Z16 | E03 |
| FR-86 | The panel shall require non-empty classes text on each workshop. | BR-Z16 | E03 |
| FR-87 | The panel shall require age-from and age-to as integers from 1 through 99. | BR-Z16 | E03 |
| FR-88 | The panel shall reject an age-from that is greater than age-to. | BR-Z16 | E03 |
| FR-89 | The panel shall save optional co-trainer text without an account link. | BR-Z16 | E03 |
| FR-90 | The panel shall require course text of 1 to 2000 characters on each workshop. | BR-Z16 | E03 |
| FR-91 | The panel shall require the truth checkbox before month submission. | BR-Z17 | E03 |
| FR-92 | The panel shall record the signed-in trainer and the confirmation time. | BR-Z17 | E03 |
| FR-93 | The panel shall save a month draft when the truth checkbox is clear. | BR-Z17 | E03 |
| FR-94 | The panel shall not accept a possession declaration in place of the file. | BR-Z22 | E03 |
| FR-95 | The panel shall require a start date and an end date on each workshop. | BR-Z16 | E03 |
| FR-96 | The panel shall reject an end date that is before the start date. | BR-Z16 | E03 |
| FR-97 | The panel shall list only that trainer's workshops from all months. | BR-Z18 | E03 |
| FR-98 | The panel shall filter that workshop list by one calendar year. | BR-Z18 | E03 |
| FR-99 | The panel shall filter that workshop list by one of that trainer's facilities. | BR-Z18 | E03 |
| FR-100 | The panel shall set each workshop row status to its month-report stage. | BR-Z18 | E03 |
| FR-101 | The panel shall edit a workshop only from its month report. | BR-Z18 | E03 |
| FR-102 | WHEN a trainer signs in, the panel shall open Pulpit. | BR-Z19 | E03 |
| FR-103 | The panel shall show year counts for workshops, children, and facilities on Pulpit. | BR-Z19 | E03 |
| FR-104 | The panel shall not show a money amount on Pulpit. | BR-Z19 | E03 |
| FR-105 | The panel shall list missing months, incomplete facilities, and draft gaps. | BR-Z19 | E03 |
| FR-106 | The panel shall filter both facility lists by name or city text. | BR-Z20 | E02 |
| FR-107 | The panel shall filter both facility lists by one voivodeship. | BR-Z20 | E02 |
| FR-108 | The panel shall show the incomplete badge on the trainer facility list. | BR-Z20 | E02 |
| FR-109 | The panel shall list each missing required v2 field on the draft. | BR-Z16 | E03 |
| FR-110 | IF the five required facility fields are set, THEN the panel shall not block submission for empty optional fields. | BR-Z11 | E02, E03 |
| FR-111 | The panel shall save a draft with an empty v2 field when both dates are in the report month and ordered. | BR-Z16 | E03 |
| FR-112 | On trainer facility detail, the panel shall show a section „Warsztaty w tej placówce” with the workshop count for the selected calendar year (Polish plural on the count). | BR-Z25 | E02, E03 |
| FR-113 | The panel shall link „Zobacz wszystkie” from that section to Moje warsztaty Lista warsztatów with the facility filter preset to that facility. | BR-Z25 | E03 |
| FR-114 | The panel shall add a workshop from exactly three „+ Dodaj warsztat” entry points, each opening that month's report editor (SCR-07) with a new workshop: (1) the selected-month panel on Widok miesięczny, with that month and no month-picker; (2) the Moje warsztaty page header on either tab, with the month-picker flow (FR-117–FR-120) when more than one month is open; (3) trainer facility detail, with the same month-picker flow then facility preselect (FR-121). | BR-Z25 | E03 |
| FR-115 | IF the facility is incomplete, THEN the panel shall still allow „+ Dodaj warsztat” on trainer facility detail and shall show helper text that report submission stays blocked until required facility fields are filled. | BR-Z25 | E02, E03 |
| FR-116 | Administrator facility detail shall not show „+ Dodaj warsztat” or the trainer-only add control in the workshops section. | BR-Z25 | E02 |
| FR-117 | The month-picker dialog shall ask „Za który miesiąc?” and allow selection only among open obligation months that are not future (Do zaraportowania or Szkic); Złożony and future months are disabled. | BR-Z25 | E03 |
| FR-118 | IF exactly one month is open for selection, THEN the panel shall skip the month-picker dialog and open the report editor with a new workshop. | BR-Z25 | E03 |
| FR-119 | IF no month is open for selection, THEN the panel shall disable the Moje warsztaty header and facility-detail „+ Dodaj warsztat” controls and show helper text explaining why. | BR-Z25 | E03 |
| FR-120 | WHEN the trainer confirms the month-picker dialog, THEN the panel shall open that month's report editor with a new workshop. | BR-Z25 | E03 |
| FR-121 | WHEN „+ Dodaj warsztat” starts from facility detail, THEN the panel shall preselect that facility on the new workshop. | BR-Z25 | E03 |
| FR-122 | The panel shall not offer „+ Dodaj warsztat” outside the three entry points in FR-114. It shall not show that control on facility list rows, navigation, or Pulpit. | BR-Z25 | E03 |

## Invariants

- **INV-4 — Incomplete facility:** IF a workshop facility lacks name, kind, city, postal code, or voivodeship, THEN the panel shall block submission.
- **INV-12 — Co-trainer text:** The panel shall not treat co-trainer text as an account or as access.
- **INV-13 — Optional facility fields:** IF the five required facility fields are present, THEN the panel shall not block submission for empty optional fields.

INV-1, INV-2, INV-3, INV-5, INV-6, INV-7, INV-8, INV-9, INV-10, and INV-11 stay as in v1. INV-6 stays for launch. BR-OD13 replaces that stance only in phase 2.

## Quality requirements

| ID | Requirement | Source | Extends |
| --- | --- | --- | --- |
| NFR-03 | The panel shall limit facility contact to one person, one position, one phone, and one email. | BR-Z14 | E02 |
| NFR-08 | The panel shall allow keyboard use on Pulpit, Moje warsztaty, and both facility lists. | BR-Z18, BR-Z19, BR-Z20 | E02, E03 |

NFR-01, NFR-02, NFR-04, NFR-05, NFR-06, and NFR-07 stay as in v1.

## Acceptance criteria

Counts of characters use the trimmed text. A value that is only spaces is empty. Integers reject decimals and reject text.

### FR-03

- The profile fields are company name, NIP, address, and „Telefon kontaktowy”.
- An empty phone saves. An empty profile still does not block a report.
- The phone is not a facility email and is not invoice data.

### FR-05

- A saved facility round-trips every field in the new FR-05 sentence, including an empty optional field.
- Kind, voivodeship, and county are the controlled lists, not free text. RSPO, website, street, contact, position, phone, email, and note accept text when present.

### FR-06

- The kind control offers the ten facility-kind labels and no other launch value.
- The v1 pair „Szkoła lub placówka edukacyjna” and „Organizacja lub klub” is not the launch pair.
- Kind „Inna” does not open an extra description.

### FR-07, FR-08, FR-09, FR-57, FR-110

- A facility with name, kind, city, postal code, and voivodeship, and with every other facility field empty, is complete. It does not show „Niekompletna”. A workshop that uses it does not block month submission.
- A facility missing any one of those five fields shows „Niekompletna” and blocks month submission while a workshop points at it.
- Street, county, RSPO, website, contact person, position, phone, email, and note never flip that result by themselves.
- There is no second contact-person field. Saving an incomplete facility stays allowed. The block is submission, not the facility save.

### FR-19

- „Zlecenie KF”, unpaid own realisation, and paid own realisation each require lesson hours as an integer of 1 or greater before submission.
- 0, a negative number, and a decimal are rejected. This delta sets no product maximum.
- The label remains the FR-24 lesson label. The FR-49 hour sum still includes only „Zlecenie KF” rows.

### FR-47

- The workshop `.xlsx` still has the v1 columns: trainer, facility, dates, model, children, hours, and the existing fee column.
- It also has every column in the v2 export list.
- Dates are two columns, start and end. Non-KF rows still carry lesson hours. The order-number cell is empty when the model is not „Zlecenie KF”. The funding-description cell is empty when the source is not „Inne”.
- The file gains no new amount column and no rate column. Who is included stays the v1 population. Draft content stays hidden under FR-43 and INV-7.
- Declaration columns on a submitted row are „Tak”, the same company-name text as the trainer column (or „Profil bez nazwy firmy” when the profile has no company name), and the stored confirmation time.

### FR-73

- The trainer profile has no invoice name, no bank field, and no billing address beyond the v1 company address.
- NIP stays the v1 company identifier. It is not a new billing screen.

### FR-74

- After a stored facility-kind row changes its label, the facility form shows the new label without an application deploy.
- Launch has no screen that edits the dictionary. OQ-D6 is the edit path.

### FR-75

- The voivodeship control offers the 16 names in the voivodeship list and no other value.
- An empty voivodeship fails completeness.

### FR-76, FR-77

- With no voivodeship selected, the county control has no county choices.
- The county choices are only counties mapped to the selected voivodeship.
- Changing voivodeship clears a county that is not in the new list.
- An empty county does not block submission when the five required fields are set.
- This delta does not list the county names. OQ-D5 is the dataset. The dependency rule is still testable with a fixture map.

### FR-78, FR-79

- Empty RSPO and empty website do not block submission.
- A provided value is saved and shown. This delta adds no RSPO checksum and no website syntax check.

### FR-80 and FR-72

- The form has one person, one „Stanowisko”, one phone, and one email.
- All four may be empty. A second email field is absent.

### FR-81, FR-82

- Each workshop requires one funding source from the funding-source list before submission.
- When the source is not „Inne”, the description is not required and the control is hidden.
- When the source is „Inne”, the description is required, from 1 to 200 characters after trim. 200 is accepted. 201 is rejected.
- The number 200 is the launch cap in this delta. OQ-D2 records that the owner did not name it.

### FR-83, FR-84

- Model „Zlecenie KF” shows „Numer zlecenia Fundacji”. Empty text is valid. Entered text is saved.
- The other two models hide the field. Submission does not ask for it, and a hidden value is not required.

### FR-85, FR-86

- Group count is required, integer, 1 or greater. 0, negatives, and decimals are rejected. No product maximum is set.
- Classes text is required and non-empty after trim. This delta sets no maximum length on classes.

### FR-87, FR-88

- Age-from and age-to are required integers. 1 and 99 are accepted. 0 and 100 are rejected. Equal ends are accepted. Age-from greater than age-to is rejected.
- The form has no participant name, no participant list, and no participant identifier.
- The bounds 1 through 99 are the launch bounds in this delta. OQ-D3 records that the owner did not name them.

### FR-89, INV-12

- Empty co-trainer text is valid.
- Entered text is saved on the workshop. The control is free text, not an account picker.
- That text does not grant a second account access to the workshop, the facility, or the report.
- Visibility stays the v1 report rules: the owning trainer sees their draft; the administrator sees the text only after submission (FR-44, INV-7).

### FR-90

- Course text is required on every workshop, from 1 to 2000 characters after trim. 2000 is accepted. 2001 is rejected.
- The label is „Opis zajęć, obserwacje i wnioski”.
- The number 2000 is the launch cap in this delta. OQ-D2 records that the owner did not name it.

### FR-91, FR-92, FR-93

- Month submission, including a zero report, stays blocked while the checkbox is clear. The draft remains.
- A draft saves while the checkbox is clear, and that save writes no confirmation record.
- On a successful submit the panel stores the signed-in trainer account and the submit time. The co-trainer text is not that trainer.
- A later read of the submitted month shows that pair. The checkbox label at launch is the placeholder in [UI copy](#ui-copy). OQ-D1 is the final wording. Replacing the sentence does not change who or when.

### FR-94, with FR-22, FR-62, FR-63

- Own realisation still cannot be submitted without the uploaded file.
- The form has neither „Posiadam” nor „Do dostarczenia”, and neither string satisfies the file rule.
- A draft without the file still saves.

### FR-95, FR-96, with FR-25

- Each workshop needs a start date and an end date before submission.
- The end date on the same day as the start date is accepted.
- An end date before the start date is rejected on save, not only on submit.
- A date outside the report month is rejected on save, for either end, under FR-25.
- A draft may omit the dates. An omitted date does not count as an out-of-month date.

### FR-97, FR-98, FR-99, FR-100, FR-101

- „Moje warsztaty” lists workshops from every month for the signed-in trainer only.
- The year control defaults to the current calendar year. A workshop whose report month is outside that year is hidden. Choosing that year shows it. An empty year shows „Brak warsztatów w wybranym roku.”
- The facility filter offers „Wszystkie placówki” and that trainer's facilities. One facility hides the others.
- The status cell is „Szkic” or „Złożony”, the same stage as that workshop's month report. It is not a workshop-only status and it is not „Zatwierdzony” or „Zafakturowany”.
- Lista warsztatów has no inline edit. Opening a row opens that month's report. The Moje warsztaty header „+ Dodaj warsztat” uses the month-picker flow when needed (FR-114, FR-117–FR-120). The selected-month panel adds without the picker. A submitted month stays read-only under the v1 rule.

### FR-102, FR-103, FR-104, FR-105

- After sign-in, a trainer account opens „Pulpit”. An account with both roles also opens „Pulpit”. An administrator-only account still opens „Przegląd”.
- For the selected year, workshops is the count of workshops whose report month is in that year. Children is the sum of those workshops' children counts, not a count of distinct people. Facilities is the count of distinct facilities on those workshops. A facility with no workshop in that year is not in the facility count. A zero report adds nothing.
- Example shape, with no personal data: two workshops in the year, children counts 10 and 12, one shared facility. The counters read 2, 22, and 1.
- Pulpit shows no currency symbol and no money amount, including no licence amount.
- „Do uzupełnienia” lists three kinds of row, each with a link: an obligation month that is not submitted („Brak raportu za {month}.” or „Szkic za {month}.” when a draft exists), a draft's missing required fields by name, and each incomplete facility („Niekompletna”) linking to that facility. A submitted month with no gap has no row.
- Changing the year changes the three counters and does not remove backlog rows from other years.

### FR-106, FR-107, FR-108

- On the trainer facility list and the administrator facility list, text search is a case-insensitive substring of facility name or city. A match in the note alone does not need to hit.
- The voivodeship filter is one of the 16 values or all. Text and voivodeship combine. No rows shows „Nic nie pasuje.” and „Wyczyść filtr”.
- Trainer results stay that trainer's facilities (FR-10). Administrator results may include every trainer and stay read-only (FR-70).
- The trainer list shows „Niekompletna” under the five-field rule. A complete facility has no badge.

### FR-109, FR-111

- The draft gap list names each missing required v2 field that blocks submission, including the new workshop fields, the truth checkbox, and an incomplete facility.
- The trainer can save a draft while one of those fields is empty, when any dates that are present are inside the report month and the end is not before the start.
- An out-of-month date or an end date before the start date still fails the save.

### FR-112, FR-113, FR-115, FR-116

- Trainer facility detail shows „Warsztaty w tej placówce” with a year control and copy such as „3 warsztaty w 2026”.
- „Zobacz wszystkie” opens Lista warsztatów with that facility selected in the filter.
- „+ Dodaj warsztat” is present on trainer detail only. Administrator detail does not show it.
- An incomplete facility still shows „+ Dodaj warsztat”. Helper text states that submission stays blocked until required facility data is filled. Saving a draft with that facility is still allowed.

### FR-114, FR-117, FR-118, FR-119, FR-120, FR-121, FR-122

- Exactly three „+ Dodaj warsztat” controls exist: selected-month panel (no picker), Moje warsztaty header (picker when needed), trainer facility detail (picker when needed, then preselect). None on facility list rows, navigation, or Pulpit.
- Dialog title is „Za który miesiąc?”. Only open non-future months are selectable. Złożony and future months are disabled or muted.
- Default selection is the newest open non-future month.
- Exactly one open month skips the dialog for header and facility entry points and opens SCR-07 with a new workshop.
- Zero open months disables the header and facility „+ Dodaj warsztat” controls with shared helper text.
- „Dalej” opens that month's report editor with a new workshop. Dates must still fall in that report month on save (FR-25).
- From facility detail, the new workshop has that facility preselected in the Placówka field.
- Workshop row labels in SCR-07 use „Warsztat N”. User-facing „realizacja” is reserved for model names „Realizacja własna nieodpłatna” and „Realizacja własna odpłatna”.

### NFR-03

- Stored facility contact is one person, one position, one phone, and one email. There is no second email and no second person.

### NFR-08

- A keyboard user can reach every control on „Pulpit”, „Moje warsztaty”, both facility lists, trainer facility detail (including warsztaty w tej placówce), the month-picker dialog, and the submit dialog, including year controls, filters, and row links, without a pointer.

### INV-13

- Covered with FR-110. Empty optional facility fields do not block submission once the five required fields are present on every workshop facility.

## UI copy

Launch labels. The truth sentence is a placeholder, not approved Foundation wording (OQ-D1).

| Control | Copy |
| --- | --- |
| Trainer landing | Pulpit |
| Year | Rok |
| Workshop count | Warsztaty |
| Children count | Dzieci |
| Facility count | Placówki |
| Gap list | Do uzupełnienia |
| Gap list empty | Brak pozycji do uzupełnienia. |
| Missing month | Brak raportu za {month}. |
| Draft month | Szkic za {month}. |
| Cross-month list | Moje warsztaty |
| Cross-month empty | Brak warsztatów w wybranym roku. |
| All facilities | Wszystkie placówki |
| Company phone | Telefon kontaktowy |
| Voivodeship | Województwo |
| County | Powiat |
| RSPO | Numer RSPO |
| Website | Strona internetowa |
| Contact person | Osoba kontaktowa |
| Position | Stanowisko |
| Funding source | Źródło finansowania |
| Funding description | Opis źródła |
| Order number | Numer zlecenia Fundacji |
| Groups | Liczba grup |
| Classes | Klasy |
| Age from | Wiek od |
| Age to | Wiek do |
| Co-trainer | Współprowadzący |
| Course text | Opis zajęć, obserwacje i wnioski |
| Truth checkbox | Oświadczam, że dane w tym raporcie są zgodne z prawdą. |
| Incomplete badge | Niekompletna |
| Filter empty | Nic nie pasuje. |
| Clear filter | Wyczyść filtr |
| Cross-month tab | Lista warsztatów |
| Facility workshops section | Warsztaty w tej placówce |
| See all workshops | Zobacz wszystkie |
| Add workshop (all three entry points) | + Dodaj warsztat |
| Model paid own | Realizacja własna odpłatna |
| Model unpaid own | Realizacja własna nieodpłatna |
| Month picker title | Za który miesiąc? |
| Month picker continue | Dalej |

Forbidden stand-ins for the confirmation file: „Posiadam” and „Do dostarczenia”.

Phase 2 status words, not shown at launch: „Zatwierdzony” and „Zafakturowany”.

## Reference lists

### Facility-kind list

Launch dictionary values, in this order:

1. Szkoła podstawowa
2. Liceum
3. Technikum
4. Szkoła branżowa
5. MOS
6. MOW
7. SOSW
8. Przedszkole
9. Klub sportowy
10. Inna

MOS, MOW, and SOSW are the labels the owner named. The UI does not expand them.

### Voivodeship list

1. dolnośląskie
2. kujawsko-pomorskie
3. lubelskie
4. lubuskie
5. łódzkie
6. małopolskie
7. mazowieckie
8. opolskie
9. podkarpackie
10. podlaskie
11. pomorskie
12. śląskie
13. świętokrzyskie
14. warmińsko-mazurskie
15. wielkopolskie
16. zachodniopomorskie

### Funding-source list

1. Szkoła
2. Samorząd
3. Sponsor
4. Rodzice
5. Fundacja
6. Środki własne
7. Grant
8. Inne

### v2 export columns

Added to the workshop `.xlsx`, beside the v1 columns:

- Data od
- Data do
- Źródło finansowania
- Opis źródła
- Numer zlecenia Fundacji
- Liczba grup
- Klasy
- Wiek od
- Wiek do
- Współprowadzący
- Opis zajęć
- Oświadczenie
- Kto oświadczył
- Kiedy oświadczył
- Rodzaj
- Miejscowość
- Kod pocztowy
- Województwo
- Powiat
- Numer RSPO
- Strona internetowa
- Osoba kontaktowa
- Stanowisko
- Telefon
- E-mail

„Liczba godzin” stays the v1 hours column and is filled for every model. The v1 fee column stays. No new fee column is added.

## Traceability

Ids continue the v1 registers. This delta does not open a Linear issue. `BR-Z` rows are owner decisions of 2026-12-16. `BR-OD` rows are out of launch.

| BR | Rule | FR / NFR / INV | Extends |
| --- | --- | --- | --- |
| BR-Z11 | Completeness is name, kind, city, postal code, and voivodeship. Other facility fields do not block submission. | FR-07, FR-08, FR-09, FR-57, FR-110, INV-4, INV-13 | E02, E03 |
| BR-Z12 | Facility kind is the ten-value stored dictionary. A later edit needs no application deploy. | FR-06, FR-74 | E02 |
| BR-Z13 | Voivodeship is required from the 16-value list. County depends on it and is optional. RSPO and website are optional. Postal code stays required. | FR-05, FR-75, FR-76, FR-77, FR-78, FR-79, FR-68 | E02 |
| BR-Z14 | One optional contact person, with optional position, phone, and one email. | FR-80, FR-72, NFR-03 | E02 |
| BR-Z15 | Company profile gains an optional contact phone. Invoice fields are not in launch. | FR-03, FR-73 | E01 |
| BR-Z16 | Launch workshop fields: dates, funding, order number, groups, lesson hours, classes, ages, co-trainer, course text. | FR-19, FR-81–FR-90, FR-95, FR-96, FR-109, FR-111 | E03 |
| BR-Z17 | The month submit requires the truth checkbox and stores who and when. | FR-91, FR-92, FR-93 | E03 |
| BR-Z18 | „Moje warsztaty” lists this trainer's workshops across months. | FR-97–FR-101, NFR-08 | E03 |
| BR-Z19 | „Pulpit” is the trainer landing, with year counts and „Do uzupełnienia”, and with no money amount. | FR-102–FR-105, NFR-08 | E03 |
| BR-Z20 | Both facility lists gain text search and a voivodeship filter. The trainer list shows the gap badge. | FR-106, FR-107, FR-108, NFR-08 | E02 |
| BR-Z21 | The workshop `.xlsx` adds the v2 columns. | FR-47 | E06 |
| BR-Z22 | Own realisation keeps the uploaded file. A possession declaration does not replace it. | FR-94, FR-22, FR-62, FR-63 | E03 |
| BR-Z23 | Lesson hours are required on every model. The 45-minute unit stays. | FR-19, FR-24 | E03 |
| BR-Z25 | Facility workshops section, Lista warsztatów deep-link, three + Dodaj warsztat entry points, month-picker, preselect facility. | FR-112–FR-122 | E02, E03 |
| BR-OD01 | Foundation account approval stays out of launch. | no launch FR | — |
| BR-OD12 | Trainer and administrator billing and settlements. | no launch FR | — |
| BR-OD13 | „Zatwierdzony”, „Zafakturowany”, and the trainer lock after approval. | no launch FR; INV-6 stays at launch | — |
| BR-OD14 | „Biblioteka LPA”. | no launch FR | — |
| BR-OD15 | „Aktualności”. | no launch FR | — |
| BR-OD16 | „Kontakt z Fundacją”. | no launch FR | — |
| BR-OD17 | „Zakres” and „Zrealizowane moduły”. | no launch FR | — |

## Open items

These are not silent product choices. Where a launch number is already in an FR, that number is what tests use until the owner replaces it in the FR.

| ID | Item | Who | When it matters |
| --- | --- | --- | --- |
| OQ-D1 | Truth-checkbox wording is not approved. Launch copy is the placeholder in UI copy. | Foundation, then the owner | Before the placeholder is treated as final copy. The checkbox, and who and when, are not waiting. |
| OQ-D2 | The owner required a short „Inne” description and a course-text cap, and did not name the lengths. This delta uses 1–200 and 1–2000 characters. | Owner | Before implementation if those lengths should change. The field rules stay. |
| OQ-D3 | The owner required age bounds and did not name them. This delta uses integers 1 through 99. | Owner | Before implementation if the bounds should change. The from-to rule stays. |
| OQ-D4 | Existing facility rows use the two v1 kinds. This delta does not map them onto the ten labels. | Architect | Before a kind migration. Not a product pick in this file. |
| OQ-D5 | The county list is a dictionary keyed by voivodeship. This delta does not choose the dataset. | Architect | Before counties are seeded. The dependency rule is binding now. |
| OQ-D6 | The kind dictionary is editable later without a deploy. Launch has no editor screen. The edit path is not chosen. | Architect | Before an editor is built. Not a launch screen. |
| OQ-D7 | Administrator overview counters stay as they are. The owner has not decided a change. | Owner | Before any change to those counters. |

RSPO and website need no open format rule: launch stores the entered text and does not add a checksum or a URL syntax check.

Group count, lesson hours, and classes have no product maximum in this delta. Do not invent one here. A storage ceiling is an architecture limit and is not chosen in this file.

Trainer navigation has four destinations (owner 2026-12-16 04:08): Pulpit, Moje warsztaty, Placówki, Profil. Month obligations and the cross-month workshop list live on „Moje warsztaty”. Pulpit landing and keyboard reach (NFR-08) stay binding.

## Known v1 defect

FR-14 says the panel accepts from 1 to N workshops in one report. The shipped month report breaks that rule. „Dodaj warsztat” is rendered only when the month has zero workshops, and the workshop composer is bound to the first workshop. A month that already has one workshop does not offer a way to add the next one.

The rule in FR-14 does not change. The fix is a separate story. It is not part of this delta and it is not a phase 2 item.

## Assumptions

- NFR-08 extends the v1 keyboard floor to the new trainer surfaces and the facility filters. It does not name an external accessibility standard beyond v1.
- OQ-D2 and OQ-D3 numbers live in the FR so a test has a pass and a fail. They are marked open because the owner required a cap and bounds without naming them.
- This draft records owner decisions. It does not record a review sign-off of the delta itself.
