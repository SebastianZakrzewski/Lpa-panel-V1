---
id: 1
type: story
title: "Miesiąc z warsztatami"
parent: epic-raport-miesiaca-i-warsztaty
covers: [FR-11, FR-12, FR-13, FR-14, FR-17, FR-18, FR-19, FR-20, FR-21, FR-22, FR-23, FR-24, FR-25, FR-26, FR-27, FR-28, FR-29, FR-30, FR-56, FR-59, FR-60, FR-61, FR-62, FR-63, NFR-01, NFR-04, NFR-05]
okrs: [OKR-1, OKR-2, OKR-3]
invariants: [INV-2, INV-4, INV-5, INV-6, INV-10, INV-11]
context: [_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md, _bmad-output/initiative-panel-lpa-v1/tickets/epic-raport-miesiaca-i-warsztaty/ux-epic-raport-miesiaca-i-warsztaty/EXPERIENCE.md, _bmad-output/initiative-panel-lpa-v1/tickets/epic-raport-miesiaca-i-warsztaty/ux-epic-raport-miesiaca-i-warsztaty/ux-epic-raport-miesiaca-i-warsztaty.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/raport-szkic.html, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/raport-szkic-mobile.html, _bmad-output/initiative-panel-lpa-v1/tickets/epic-raport-miesiaca-i-warsztaty/arch-epic-raport-miesiaca-i-warsztaty/arch-epic-raport-miesiaca-i-warsztaty.md, _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md]
after: ['1.1', '2.1']
refined: true
hitl: true
risk: high
---

# Miesiąc z warsztatami

## Description

A trainer files one month that contains workshops in the three models, or is stopped with the draft and the gap list intact. Before that save is coded, the owner commits the lpa baseline and reports the violating-row counts.

## Requirements

- **E03-REQ-01 — Role before query:** The report routes shall check the role before any report query.
- **E03-REQ-02 — Trainer months:** WHEN the session has the trainer role, the panel shall open /months.
- **E03-REQ-03 — Anonymous:** IF the session is anonymous, THEN the panel shall open login.
- **E03-REQ-04 — Wrong role:** IF the session has no trainer role, THEN the panel shall show „Nie znaleziono.”
- **E03-REQ-05 — Other trainer:** IF the month is another trainer's report, THEN the panel shall show „Nie znaleziono.”
- **E03-REQ-06 — No ownership hint:** The panel shall not say that the report belongs to someone else.
- **E03-REQ-07 — Dual-role months:** WHEN the account has both roles, the panel shall open /months without a shell flag.
- **E03-REQ-08 — Only report:** WHEN the trainer opens a month, the panel shall open that month's only report.
- **E03-REQ-09 — No new report:** The month list shall not show a control named „Nowy raport”.
- **E03-REQ-10 — Company reminder:** IF the company name is empty, THEN the month list shall show „Uzupełnij profil firmy.”
- **E03-REQ-11 — Reminder does not block:** The company reminder shall not block the month report.
- **E03-REQ-12 — Chip place:** The month list shall reserve a place for the timing chip.
- **E03-REQ-13 — No timing class:** The month list shall not classify the month as late, ordinary, or backlog.
- **E03-REQ-14 — One select:** The workshop form shall offer one model select.
- **E03-REQ-15 — Three models:** The model select shall offer „Zlecenie KF”, unpaid own-delivery, and paid own-delivery.
- **E03-REQ-16 — KF fields:** IF the model is „Zlecenie KF”, THEN the panel shall show hours and children.
- **E03-REQ-17 — KF hides file:** IF the model is „Zlecenie KF”, THEN the panel shall hide the file control.
- **E03-REQ-18 — Own fields:** IF the model is own delivery, THEN the panel shall show children and the file control.
- **E03-REQ-19 — Paid line:** IF the model is paid own-delivery, THEN the panel shall show a read-only licence line.
- **E03-REQ-20 — Hours label:** The hours label shall include „Liczba godzin (1 godzina = lekcja 45 minut)”.
- **E03-REQ-21 — Children label:** The children label shall tell the trainer to enter a count and not names.
- **E03-REQ-22 — Count only:** The panel shall store children as a count only.
- **E03-REQ-23 — Minimum one:** IF the model requires children, THEN the panel shall require a minimum of 1.
- **E03-REQ-24 — No child name:** The panel shall not store a child name.
- **E03-REQ-25 — Dates in month:** IF a workshop date falls outside the report month, THEN the panel shall reject the save.
- **E03-REQ-26 — One day:** The save action shall set both dates to that day for a one-day workshop.
- **E03-REQ-27 — No month move:** The panel shall not update the workshop report month.
- **E03-REQ-28 — Explicit save:** The panel shall save a draft only when the trainer presses „Zapisz szkic”.
- **E03-REQ-29 — No autosave:** The panel shall not autosave the report.
- **E03-REQ-30 — Enter does not submit:** Pressing Enter in a text field shall not submit the report.
- **E03-REQ-31 — Leave warning:** IF fields differ from the saved values, THEN the panel shall warn before navigation.
- **E03-REQ-32 — Draft without file:** IF own delivery has no file, THEN the panel shall still save the draft.
- **E03-REQ-33 — Empty save refused:** IF „Zapisz szkic” has no workshop and no zero choice, THEN the panel shall refuse that save.
- **E03-REQ-34 — No empty row:** That refusal shall insert no monthly report row.
- **E03-REQ-35 — Empty gap:** WHEN that refusal happens, the gap list shall name the missing workshop or the zero action.
- **E03-REQ-36 — Save before file:** WHEN the trainer chooses „Wybierz plik”, the panel shall save the workshop first.
- **E03-REQ-37 — Date blocks bytes:** IF that save fails the date check, THEN the panel shall send no file bytes.
- **E03-REQ-38 — Signed URL:** WHEN the workshop row exists, the panel shall request a signed upload URL.
- **E03-REQ-39 — URL lifetime:** The signed upload URL shall last 60 seconds.
- **E03-REQ-40 — Browser bytes:** The browser shall send the file bytes to that URL.
- **E03-REQ-41 — Byte check:** The attach action shall check the size and the first bytes before insert.
- **E03-REQ-42 — MIME list:** The panel shall allow only PDF, JPEG, and PNG.
- **E03-REQ-43 — Size limit:** The panel shall refuse a file larger than 10485760 bytes.
- **E03-REQ-44 — Type sentence:** IF the type or the size is rejected, THEN the panel shall show „Dozwolone: PDF, JPG, PNG do 10 MB.”
- **E03-REQ-45 — Retry sentence:** IF the upload fails or the URL expires, THEN the panel shall show „Nie udało się wgrać pliku. Wybierz plik ponownie.”
- **E03-REQ-46 — Submit stays off:** WHEN that upload error shows, the panel shall keep submit disabled.
- **E03-REQ-47 — Not submitted:** The panel shall not mark the draft submitted after a failed upload.
- **E03-REQ-48 — Uploading lock:** WHILE a file is uploading, the panel shall disable the file actions and „Złóż raport”.
- **E03-REQ-49 — Uploaded file:** WHEN the file is stored, the panel shall show the name, „Podgląd”, and „Zamień”.
- **E03-REQ-50 — Replace upload:** WHEN the trainer replaces a file, the panel shall upload a new object first.
- **E03-REQ-51 — Replace swap:** The panel shall swap the document row to that new object.
- **E03-REQ-52 — Replace delete:** The panel shall then delete the previous object.
- **E03-REQ-53 — Object key:** The object key shall contain the trainer id, the workshop id, and a uuid.
- **E03-REQ-54 — No confirmation status:** The panel shall not write the confirmation status column.
- **E03-REQ-55 — Delete rows:** WHEN the trainer confirms delete, the panel shall remove the document row and the workshop row.
- **E03-REQ-56 — Leave object:** The delete action shall leave the object for the 24-hour orphan cron.
- **E03-REQ-57 — No service role:** This story shall not add a service-role client.
- **E03-REQ-58 — Upload hint:** The upload hint shall forbid a child's identity in the file.
- **E03-REQ-59 — Server fee:** The draft screen shall read the fee from the licence function on the server.
- **E03-REQ-60 — Applicability:** The domain function shall show the licence line only for paid own-delivery.
- **E03-REQ-61 — Null sentence:** IF the amount is null, THEN the panel shall show „Kwota niedostępna”.
- **E03-REQ-62 — Null does not block:** IF the amount is null, THEN the panel shall still allow submit.
- **E03-REQ-63 — No rate query:** The panel shall not select the agreement rate table.
- **E03-REQ-64 — No multiply:** The domain function shall not multiply a child count by a rate.
- **E03-REQ-65 — Currency format:** The screen shall format the fee with locale pl-PL, currency PLN, and two fraction digits.
- **E03-REQ-66 — No unit rate:** The screen shall not show the unit rate.
- **E03-REQ-67 — Injected amount:** Unit tests shall inject an integer or null.
- **E03-REQ-68 — No rate in tests:** Unit tests shall contain no rate.
- **E03-REQ-69 — One transaction:** The submit action shall call the submit function as one transaction.
- **E03-REQ-70 — Only writer:** Only that function shall set submitted status, the frozen amount, and the rate-row id.
- **E03-REQ-71 — One snapshot:** The function shall write one report revision snapshot.
- **E03-REQ-72 — Incomplete facility:** IF the facility is incomplete, THEN the function shall refuse submit.
- **E03-REQ-73 — Missing file:** IF own delivery has no file, THEN the function shall refuse submit.
- **E03-REQ-74 — Gaps disable submit:** IF gaps remain, THEN the panel shall keep „Złóż raport” disabled.
- **E03-REQ-75 — Named gap:** The gap list shall name the workshop and the missing item.
- **E03-REQ-76 — No second ask:** The panel shall not ask for confirmation before submit.
- **E03-REQ-77 — Submit running:** WHILE submit runs, the panel shall keep „Złóż raport” disabled.
- **E03-REQ-78 — Read only:** WHEN submit succeeds, the panel shall show the read-only submitted screen.
- **E03-REQ-79 — Submitted sentence:** WHEN submit succeeds, the panel shall show „Raport złożony. Poprawki przyjmuje Fundacja poza panelem.”
- **E03-REQ-80 — No edit controls:** The submitted screen shall omit the fields, „Zapisz szkic”, and „Złóż raport”.
- **E03-REQ-81 — Failed submit:** IF submit fails, THEN the panel shall keep the draft and the gap list.
- **E03-REQ-82 — Second submit:** IF status is already submitted, THEN the function shall return that row and write nothing.
- **E03-REQ-83 — No recompute:** The second submit shall not recompute the frozen amount.
- **E03-REQ-84 — Workshop version:** The client shall send the workshop version on a workshop write.
- **E03-REQ-85 — Report version:** The client shall send the report version on submit.
- **E03-REQ-86 — Stale reject:** IF the version is stale, THEN the panel shall reject the write.
- **E03-REQ-87 — Stale banner:** WHEN the version is stale, the panel shall show „Ten szkic zmieniono w innej karcie. Wczytaj ponownie.”
- **E03-REQ-88 — Reload:** The panel shall reload that draft from the server.
- **E03-REQ-89 — No merge:** The panel shall not merge the unsaved fields.
- **E03-REQ-90 — Action refusal:** IF status is submitted, THEN a panel server action shall refuse a trainer write.
- **E03-REQ-91 — No phase-1 trigger:** The phase-1 migration shall not add a trainer lock trigger.
- **E03-REQ-92 — KF deletes file:** IF save changes own-delivery to KF and a file is stored, THEN the panel shall delete that file.
- **E03-REQ-93 — KF sentence:** WHEN that file is deleted, the panel shall show „Plik potwierdzenia został usunięty, bo zlecenie KF go nie używa.”
- **E03-REQ-94 — No KF dialog:** The panel shall not ask for confirmation before that file delete.
- **E03-REQ-95 — Open delete dialog:** WHEN the trainer chooses delete, the panel shall open „Usuń warsztat”.
- **E03-REQ-96 — Dialog focus:** The delete dialog shall keep focus inside.
- **E03-REQ-97 — Esc:** WHEN the trainer presses Esc, the panel shall close the dialog and not delete.
- **E03-REQ-98 — Only confirm:** The report screens shall use a confirm dialog only for workshop delete.
- **E03-REQ-99 — Stack:** The panel shall stack every workshop on SCR-07.
- **E03-REQ-100 — Sticky submit:** The panel shall keep „Złóż raport” sticky and full width.
- **E03-REQ-101 — No new surface:** The panel shall add no new route, token, or dependency.
- **E03-REQ-102 — Save failed:** IF save fails, THEN the panel shall show „Nie udało się zapisać.” and keep the typed fields.
- **E03-REQ-103 — Field error:** IF validation fails, THEN the panel shall put the message on the field and a summary above.
- **E03-REQ-104 — First error:** WHEN validation fails, the panel shall move focus to the first error.
- **E03-REQ-105 — Offline:** IF the browser is offline, THEN the panel shall show „Brak połączenia. Zapis nie doszedł.”
- **E03-REQ-106 — Not saved:** The offline banner shall not mark the draft saved.
- **E03-REQ-107 — Keyboard:** The trainer shall reach submit from the keyboard.
- **E03-REQ-108 — Focus ring:** The focus ring shall stay 2 px on the parent focus-ring token.
- **E03-REQ-109 — No draft link:** A draft report shall not link to SCR-09.
- **E03-REQ-110 — Same fields:** The admin read shall show the same submitted fields the trainer sees.
- **E03-REQ-111 — No admin edit:** The admin screen shall not accept, return, or edit the report.
- **E03-REQ-112 — Phase-1 SQL:** Story 1 shall add G8, G12, the D5 columns, the submit function, and the document insert trigger.
- **E03-REQ-113 — Unique keys:** Story 1 shall add G6 and G7 only when each violating-row count is zero.
- **E03-REQ-114 — Bucket file:** Story 1 shall add the Storage bucket migration as a separate file.
- **E03-REQ-115 — Bucket limits:** The Storage migration shall set the MIME list and the 10485760-byte limit.
- **E03-REQ-116 — Phase 2 stays:** Phase 1 shall not apply G1, G2, G3, or removal of admin DELETE.
- **E03-REQ-117 — Own prefix:** The signed upload URL shall use only that caller's trainer prefix.
- **E03-REQ-118 — KF entry:** The panel shall let the trainer enter a KF workshop on SCR-07.
- **E03-REQ-119 — Completeness cases:** pgTAP for submit shall include the E02 facility completeness cases.

## Invariants & Boundaries

- Binding invariants: `INV-2` (child count only), `INV-4` (incomplete facility blocks submit), `INV-5` (licence only on paid own-delivery), `INV-6` (no accept or return), `INV-10` (one report), `INV-11` (workshop stays in its month).
- Must not change: E01 account routes, E02 facility screens, E04 timing words, E05 orphan cron, E06 matrix chrome and workbooks.
- Must not change: G1, G2, G3, G4, and admin DELETE. Those stay out of this story.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E03-REQ-01, E03-REQ-02, E03-REQ-03, E03-REQ-04, E03-REQ-05, E03-REQ-06, E03-REQ-07 | Anonymous, trainer, other trainer, and dual-role sessions | Login, `/months`, or „Nie znaleziono.” with no other trainer's body | Vitest integration |
| E03-REQ-08, E03-REQ-09, E03-REQ-10, E03-REQ-11, E03-REQ-12, E03-REQ-13 | A month row, an empty company name | One report opens. No „Nowy raport”. The reminder shows and does not block. The timing chip is unclassified | Playwright, mobile |
| E03-REQ-14, E03-REQ-15, E03-REQ-16, E03-REQ-17, E03-REQ-18, E03-REQ-19, E03-REQ-20, E03-REQ-21, E03-REQ-22, E03-REQ-23, E03-REQ-24, E03-REQ-118 | Each of the three models, including a child count of 1 and a KF workshop | KF shows hours and children and no file. Own delivery shows children and the file. Paid own-delivery adds the licence line. No child name is stored | Vitest unit |
| E03-REQ-25, E03-REQ-26, E03-REQ-27, E03-REQ-28, E03-REQ-29, E03-REQ-30, E03-REQ-31, E03-REQ-32, E03-REQ-33, E03-REQ-34, E03-REQ-35 | A date outside the month, a one-day workshop, Enter in a text field, and an empty save | The date save is rejected and no bytes are sent. Empty save inserts no row. A draft without a file still saves | Vitest unit and integration |
| E03-REQ-36, E03-REQ-37, E03-REQ-38, E03-REQ-39, E03-REQ-40, E03-REQ-41, E03-REQ-42, E03-REQ-43, E03-REQ-53, E03-REQ-117 | Own-prefix upload of an allowed fixture, then a foreign prefix | The URL lasts 60 seconds and names only the caller prefix. A foreign prefix is refused | Vitest integration |
| E03-REQ-44, E03-REQ-45, E03-REQ-46, E03-REQ-47, E03-REQ-48, E03-REQ-49, E03-REQ-50, E03-REQ-51, E03-REQ-52, E03-REQ-54, E03-REQ-58 | A rejected type, an expired URL, a replace, and a stored file | The type sentence or the retry sentence. Submit stays disabled. Replace swaps the row. The app does not write confirmation status | Playwright, mobile, and Vitest integration |
| E03-REQ-55, E03-REQ-56, E03-REQ-57, E03-REQ-95, E03-REQ-96, E03-REQ-97, E03-REQ-98 | Confirm delete, then Esc | Rows are removed and the object remains. Esc closes SCR-19 and does not delete. No second service-role client | Playwright, mobile, and review of the diff |
| E03-REQ-59, E03-REQ-60, E03-REQ-61, E03-REQ-62, E03-REQ-63, E03-REQ-64, E03-REQ-65, E03-REQ-66, E03-REQ-67, E03-REQ-68 | Injected integer, then null, for paid own-delivery and for KF | The line shows only for paid own-delivery. Null becomes „Kwota niedostępna” and does not block. Tests contain no rate | Vitest unit |
| E03-REQ-69, E03-REQ-70, E03-REQ-71, E03-REQ-72, E03-REQ-73, E03-REQ-82, E03-REQ-83, E03-REQ-119 | Submit with a complete facility and a file, then an incomplete facility, then a second submit | One transaction, one snapshot, frozen columns set once. The second call writes nothing. pgTAP repeats the E02 completeness cases | pgTAP and Vitest integration |
| E03-REQ-74, E03-REQ-75, E03-REQ-76, E03-REQ-77, E03-REQ-78, E03-REQ-79, E03-REQ-80, E03-REQ-81, E03-REQ-99, E03-REQ-100 | A mobile draft with a gap, then a successful submit | Submit stays disabled and names the workshop. After success the screen is read-only and cannot be edited | Playwright, mobile |
| E03-REQ-84, E03-REQ-85, E03-REQ-86, E03-REQ-87, E03-REQ-88, E03-REQ-89 | Two tabs, the second holding a stale version | The write is rejected. The banner shows. The screen reloads and does not merge | Vitest integration |
| E03-REQ-90, E03-REQ-91, E03-REQ-109, E03-REQ-110, E03-REQ-111 | A submitted report, a trainer action, and an admin read | The action refuses the trainer write. No phase-1 lock trigger. The admin sees the same fields and cannot accept, return, or edit. A draft does not link to SCR-09 | Vitest integration and pgTAP |
| E03-REQ-92, E03-REQ-93, E03-REQ-94 | Save switches own-delivery with a stored file to KF | The file row is deleted. The KF sentence shows. No new dialog | Vitest integration |
| E03-REQ-101, E03-REQ-102, E03-REQ-103, E03-REQ-104, E03-REQ-105, E03-REQ-106, E03-REQ-107, E03-REQ-108 | A failed save, a field error, and an offline browser | Typed fields stay. Focus moves to the first error. The draft is not marked saved. Submit is reachable from the keyboard | Playwright, mobile |
| E03-REQ-112, E03-REQ-113, E03-REQ-114, E03-REQ-115, E03-REQ-116 | Migration files, with a violating-row count of zero and a count above zero | G8, G12, D5 columns, the submit function, the insert trigger, and the separate bucket file are present. G6 and G7 appear only at count zero. G1, G2, G3, and admin DELETE removal are absent | Migration test, empty and seeded |

Verify: On a mobile viewport a confirmed trainer saves a workshop draft, uploads a file, sees a blocked submit, then submits and cannot edit the report.

## References

- parent — _bmad-output/initiative-panel-lpa-v1/tickets/epic-raport-miesiaca-i-warsztaty/epic-raport-miesiaca-i-warsztaty.md
- design — _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md
- design — _bmad-output/initiative-panel-lpa-v1/tickets/epic-raport-miesiaca-i-warsztaty/ux-epic-raport-miesiaca-i-warsztaty/EXPERIENCE.md#screens-and-routes
- design — _bmad-output/initiative-panel-lpa-v1/tickets/epic-raport-miesiaca-i-warsztaty/ux-epic-raport-miesiaca-i-warsztaty/EXPERIENCE.md#key-flows
- design — _bmad-output/initiative-panel-lpa-v1/tickets/epic-raport-miesiaca-i-warsztaty/ux-epic-raport-miesiaca-i-warsztaty/EXPERIENCE.md#state-patterns
- design — _bmad-output/initiative-panel-lpa-v1/tickets/epic-raport-miesiaca-i-warsztaty/ux-epic-raport-miesiaca-i-warsztaty/EXPERIENCE.md#component-patterns
- design — _bmad-output/initiative-panel-lpa-v1/tickets/epic-raport-miesiaca-i-warsztaty/ux-epic-raport-miesiaca-i-warsztaty/EXPERIENCE.md#microcopy-and-accessibility
- design — _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/raport-szkic.html
- design — _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/raport-szkic-mobile.html
- architecture — _bmad-output/initiative-panel-lpa-v1/tickets/epic-raport-miesiaca-i-warsztaty/arch-epic-raport-miesiaca-i-warsztaty/arch-epic-raport-miesiaca-i-warsztaty.md#story-seam-contracts
- architecture — _bmad-output/initiative-panel-lpa-v1/tickets/epic-raport-miesiaca-i-warsztaty/arch-epic-raport-miesiaca-i-warsztaty/arch-epic-raport-miesiaca-i-warsztaty.md#data-schema-and-migrations
- architecture — _bmad-output/initiative-panel-lpa-v1/tickets/epic-raport-miesiaca-i-warsztaty/arch-epic-raport-miesiaca-i-warsztaty/arch-epic-raport-miesiaca-i-warsztaty.md#ad-50--second-submit
- architecture — _bmad-output/initiative-panel-lpa-v1/tickets/epic-raport-miesiaca-i-warsztaty/arch-epic-raport-miesiaca-i-warsztaty/arch-epic-raport-miesiaca-i-warsztaty.md#ad-54--licence-amount-is-sql
- architecture — _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md#testing-standard

## Notes

- Decision: 2026-12-14 05:04 Europe/Warsaw — Story draft. `refined: false` until the owner approves the text. The plan stays `draft`. Depends on E01 story 1 and E02 story 1.
- Decision: 2026-12-14 05:24 Europe/Warsaw — Owner approved this story. `refined: true`. The plan is `ready-for-dev`. Work has not started. It still waits on E01 story 1 and E02 story 1.
- Decision: 2026-12-14 05:04 Europe/Warsaw — This story carries G6, G7, G8, G11, G12, the D5 columns, the submit function, the document insert trigger, and the separate Storage bucket migration. G6 and G7 land only when each violating-row count is zero.
- Open question: Kind of `state` and `status` values, whether `agreement_rates.valid_from` is present, and the violating-row counts. The owner answers after the baseline pull. Counts and presence only. No row contents in git.
- Open question: Whether the old app updates a submitted month. Until that answer, this story refuses the write in the panel action and does not add the trainer lock trigger.
- Open question: Whether the old app reads `agreement_rates`. This story does not query that table and does not ship G4.
- Assumption: A null licence amount shows „Kwota niedostępna” and does not block submit. The screen format uses locale pl-PL and currency PLN with two fraction digits. This file holds no sample amount.
- High-risk check: a second submit does not recompute the frozen amount, and unit tests contain no rate.
- Decision: 2026-12-15 Winston under owner autonomy 2026-12-15: R1 — keep baseline `open`/`submitted` status vocabulary; panel maps arch “draft” to `open`.
- Decision: 2026-12-15 Winston under owner autonomy 2026-12-15: R2 — keep baseline workshop `state` check; no new constraint.
- Decision: 2026-12-15 Winston under owner autonomy 2026-12-15: R3 — no new `kind` check; app writes `workshops` or `zero` only.
- Decision: 2026-12-15 Winston under owner autonomy 2026-12-15: R4 — G6 already present as `monthly_reports_trainer_month_unique`; pgTAP asserts only.
- Decision: 2026-12-15 Winston under owner autonomy 2026-12-15: R5 — no G7 unique; advisory lock + one-doc trigger + `lpa.replace_workshop_document` SECURITY INVOKER.
- Decision: 2026-12-15 Winston under owner autonomy 2026-12-15: R6 — `licence_amount` uses `agreement_rates.valid @> delivery_date`, not `valid_from` (deviation from arch text).
- Decision: 2026-12-15 Winston under owner autonomy 2026-12-15: R7 — G8 `own_pricing`; panel does not read/write `own_compensation` or `foundation_hours`; KF lessons in `teaching_periods`.
- Decision: 2026-12-15 Winston under owner autonomy 2026-12-15: R8 — keep `workshops_guard_report_month` trigger plus action date-in-month checks on draft save.
- Decision: 2026-12-15 Winston under owner autonomy 2026-12-15: (1) S2 order — auth ownership check, `FOR UPDATE`, AD-50 idempotent return before version check, version check, gates and freeze; a submitted row returns before the version check.
- Decision: 2026-12-15 Winston under owner autonomy 2026-12-15: (2) B7 — seed one `lpa.app_config` row in `supabase/seed/001-deterministic.sql` with placeholder dates and no amounts; production row verified read-only by owner (see integrations backlog).
- Decision: 2026-12-15 Winston under owner autonomy 2026-12-15: (3) B6 — byte sniff in attach action before insert; storage trigger stays fail-closed on claimed mime and trusted size only.
- Decision: 2026-12-15 Winston under owner autonomy 2026-12-15: (4) Single fix round covers B1–B10 and all non-blocking items; REQ/INV matrix is merge gate.
- Note: baseline `sync_workshop_confirmation_on_documents` still updates `confirmation_status` on document insert; E03-REQ-54 applies to panel actions only.
- Decision: 2026-12-15 Winston under owner autonomy 2026-12-15: PR #25 auto-fix — trigger compares `date_trunc` of `delivery_date` (generated `report_month` is NULL in BEFORE triggers); in-place edit of `20251215120000_e03_workshops_submit.sql` — migration not applied outside CI/local and no live DB.
- Decision: 2026-12-15 Winston under owner autonomy 2026-12-15: second targeted fix (option A) instead of REPLAN — test-only blockers on `cde6c41`; INV-6 scoped to the panel in E03.1; **known gap:** DB-level INV-6 enforcement for admins not added (admin early return in `monthly_reports_guard_trainer` kept; depends on AD-53, owner list).
- Decision: 2026-12-15 Winston under owner autonomy 2026-12-15: FINAL micro-push — pgTAP `e03_ctx` ids (no `auth.users` under `authenticated`), e2e workshop list `aria-label`, prepush stubs not more permissive than Supabase; migration at `03d87f2` accepted unchanged (R5 replace lock; submit_ctx ordering).
