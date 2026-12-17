---
id: 1
type: story
title: "Trener prowadzi własne placówki"
parent: epic-placowki-trenera
covers: ["FR-05", "FR-06", "FR-07", "FR-08", "FR-09", "FR-10", "FR-57", "FR-68", "FR-71", "FR-72", "NFR-03", "NFR-04", "NFR-07"]
okrs: ["OKR-1"]
invariants: ["INV-1", "INV-3", "INV-4"]
context:
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md
  - _bmad-output/initiative-panel-lpa-v1/tickets/epic-placowki-trenera/ux-epic-placowki-trenera/EXPERIENCE.md
  - _bmad-output/initiative-panel-lpa-v1/tickets/epic-placowki-trenera/ux-epic-placowki-trenera/ux-epic-placowki-trenera.md
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/placowki-listy.html
  - _bmad-output/initiative-panel-lpa-v1/tickets/epic-placowki-trenera/arch-epic-placowki-trenera/arch-epic-placowki-trenera.md
  - _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md
after: ["1.1", 3]
refined: true
hitl: true
risk: high
---

# Trener prowadzi własne placówki

## Description

A confirmed trainer lists, creates, and updates only their own facilities, including an incomplete save that shows „Niekompletna”. Before that save is coded, the owner commits the `lpa` baseline and reports kind codes, kind nullability, the guard body, and a violating-row count.

## Requirements

- **E02-REQ-01 — Role before query:** The facilities routes shall check the role before any facility query.
- **E02-REQ-02 — Trainer list:** WHEN the session has the trainer role, the panel shall open /facilities.
- **E02-REQ-03 — New facility:** The panel shall open a new facility at /facilities/new.
- **E02-REQ-04 — Own facility:** WHEN the id is that trainer's facility, the panel shall open /facilities/{id}.
- **E02-REQ-05 — Dual-role list:** WHEN the account has both roles, the panel shall open /facilities without a shell flag.
- **E02-REQ-06 — Anonymous:** IF the session is anonymous, THEN the panel shall open login.
- **E02-REQ-07 — Wrong role:** IF the session has no trainer role, THEN the panel shall show „Nie znaleziono.”
- **E02-REQ-08 — Other trainer:** IF the id is another trainer's facility, THEN the panel shall show „Nie znaleziono.”
- **E02-REQ-09 — No ownership hint:** The panel shall not say that the facility belongs to someone else.
- **E02-REQ-10 — Nine fields:** The save action shall store name, kind, city, postal code, street, contact person, phone, email, and note.
- **E02-REQ-11 — One email:** The facility form shall show one email field.
- **E02-REQ-12 — No account:** The panel shall create no user account for a facility.
- **E02-REQ-13 — Trim:** The save action shall trim every text field.
- **E02-REQ-14 — Blank to null:** IF a text field is empty or whitespace, THEN the save action shall store null.
- **E02-REQ-15 — Postal strip:** The save action shall remove U+0020 and U+00A0 from the postal code before the shape check.
- **E02-REQ-16 — Postal shape:** IF the stripped postal code is not `^[0-9]{2}-[0-9]{3}$`, THEN the save action shall reject it.
- **E02-REQ-17 — Postal sentence:** IF the postal code is rejected, THEN the panel shall show „Kod pocztowy ma postać 00-000.”
- **E02-REQ-18 — Email shape:** IF the email is not one line with one @ and no spaces, THEN the save action shall reject it.
- **E02-REQ-19 — Email sentence:** IF the email is rejected, THEN the panel shall show „Podaj poprawny e-mail.”
- **E02-REQ-20 — Email case:** The save action shall keep the email characters as typed.
- **E02-REQ-21 — No email dot:** The save action shall not require a dot in the email.
- **E02-REQ-22 — Bad email:** IF the email fails and a phone is present, THEN the save action shall still reject the save.
- **E02-REQ-23 — Email not contact:** IF the email fails the shape, THEN the completeness check shall not count that email.
- **E02-REQ-24 — Phone contact:** WHEN the phone is non-empty, the completeness check shall count that phone as the contact.
- **E02-REQ-25 — No phone digits:** The completeness check shall not require digits in the phone.
- **E02-REQ-26 — Required core:** The completeness check shall require a name, a v1 kind, a city, and a canonical postal code.
- **E02-REQ-27 — Required contact:** The completeness check shall require a counted phone or a valid email.
- **E02-REQ-28 — Optional fields:** The save action shall accept an empty street, contact person, second contact, and note.
- **E02-REQ-29 — Incomplete save:** IF a required field is missing and the shapes pass, THEN the save action shall return success. **Exception (owner 2026-12-15):** an empty or whitespace-only name is not an incomplete save; it is rejected like a missing kind (REQ-65/66) because the baseline `name` column is `NOT NULL` with a non-empty check.
- **E02-REQ-30 — Chip on read:** The panel shall compute the incomplete chip on read.
- **E02-REQ-31 — Chip not stored:** The panel shall not store the incomplete chip.
- **E02-REQ-32 — Gap list:** WHEN the saved facility is incomplete, the panel shall list each missing required item.
- **E02-REQ-33 — Invalid only:** The panel shall set aria-invalid only on a rejected postal code or email. **Exception (owner 2026-12-15):** aria-invalid is also set on an empty or whitespace-only name when save rejects it (REQ-65/66).
- **E02-REQ-34 — First focus:** IF the save rejects a field, THEN the panel shall focus the first rejected field.
- **E02-REQ-35 — Repeat sentence:** IF the save rejects a field, THEN the panel shall repeat that sentence above the fields.
- **E02-REQ-36 — Saved status:** WHEN the save succeeds, the panel shall show „Placówka zapisana.”
- **E02-REQ-37 — Form stays:** WHEN the save succeeds, the form shall stay open.
- **E02-REQ-38 — Save failed:** IF the save fails, THEN the panel shall show „Nie udało się zapisać.”
- **E02-REQ-39 — Offline:** IF the browser is offline, THEN the panel shall show „Brak połączenia. Zapis nie doszedł.”
- **E02-REQ-40 — No false chip:** IF a save does not finish, THEN the panel shall not show a chip for that save.
- **E02-REQ-41 — Read failed:** IF the read fails, THEN the panel shall show „Nie udało się wczytać danych.”
- **E02-REQ-42 — Retry:** IF the read fails, THEN the panel shall offer „Spróbuj ponownie”.
- **E02-REQ-43 — Owner from session:** The save action shall set owner_trainer_id from the session.
- **E02-REQ-44 — Ignore client owner:** The save action shall ignore a client owner_trainer_id.
- **E02-REQ-45 — No archive write:** The save action shall not write archived_at.
- **E02-REQ-46 — Active rows:** The trainer list shall include only rows with archived_at null.
- **E02-REQ-47 — No delete:** The panel shall not issue DELETE on a facility.
- **E02-REQ-48 — Newest first:** The trainer list shall order rows newest first, then by id.
- **E02-REQ-49 — Trainer columns:** The trainer list shall show the name, the city, and the chip.
- **E02-REQ-50 — No pager:** The trainer list shall not show a pager.
- **E02-REQ-51 — Street line:** The trainer list shall show the street, or „Bez ulicy” when that street is empty.
- **E02-REQ-52 — Empty list:** IF the trainer has no facility, THEN the panel shall show „Nie masz placówek.”
- **E02-REQ-53 — Add action:** The empty trainer list shall show „Dodaj placówkę”.
- **E02-REQ-54 — Digit check:** IF notes, contact person, or phone match the E01 digit check, THEN the save action shall reject that value.
- **E02-REQ-55 — Digit sentence:** IF that digit check fails, THEN the panel shall show „To pole nie przyjmuje tego ciągu cyfr.”
- **E02-REQ-56 — Empty digits:** IF the field is empty, THEN that digit check shall pass.
- **E02-REQ-57 — CHECK waits:** The migration shall add the digit-sequence CHECK only when the violating-row count is zero.
- **E02-REQ-58 — Postal column:** The migration shall add a nullable text column postal_code on facilities.
- **E02-REQ-59 — Rollback:** Rollback of that migration shall drop postal_code only.
- **E02-REQ-60 — Keep table:** The migration shall not drop the facilities table.
- **E02-REQ-61 — Guard allow-list:** IF facilities_guard_owner is an allow-list, THEN the migration shall add postal_code to it.
- **E02-REQ-62 — Guard owner lock:** IF facilities_guard_owner only locks the owner id, THEN the migration shall leave that function unchanged.
- **E02-REQ-63 — No invented codes:** The panel shall not invent facility kind codes.
- **E02-REQ-64 — Extra kinds:** IF the pull has kind values outside the two v1 labels, THEN the work shall stop for an owner map.
- **E02-REQ-65 — Kind required:** IF the pulled kind column disallows null and kind is empty, THEN the form shall show „Wybierz rodzaj.”
- **E02-REQ-66 — Kind blocks insert:** IF the pulled kind column disallows null and kind is empty, THEN the save action shall not insert.
- **E02-REQ-67 — Other gaps save:** IF kind allows null or is set, THEN the save action shall still save other empty required fields.
- **E02-REQ-68 — Two labels:** The kind control shall offer „Szkoła lub placówka edukacyjna” and „Organizacja lub klub”.
- **E02-REQ-69 — Admin update policy:** The phase-1 tests shall show that facilities_update_admin still exists.
- **E02-REQ-70 — Admin delete policy:** The phase-1 tests shall show that the admin DELETE policy on facilities still exists.
- **E02-REQ-71 — No admin update:** The panel shall call no admin update on a facility.
- **E02-REQ-72 — No admin delete:** The panel shall call no admin delete on a facility.
- **E02-REQ-73 — Phase-2 file:** The phase-2 policy test shall not run on production before phase 2.
- **E02-REQ-74 — Pure function:** The facilities domain shall expose one completeness function that performs no I/O.
- **E02-REQ-75 — Case table:** The unit tests shall use one completeness case table.
- **E02-REQ-76 — E03 copies:** E03 pgTAP shall use that same completeness case table.
- **E02-REQ-77 — No submit SQL:** This epic shall not create `lpa.submit_monthly_report`.
- **E02-REQ-78 — Submit block:** IF a workshop points at an incomplete facility, THEN report submit shall stay blocked.
- **E02-REQ-79 — No unique name:** The migration shall not add a unique constraint on the facility name.
- **E02-REQ-80 — No flag column:** The migration shall not add an is_complete column.
- **E02-REQ-81 — No service role:** The facilities feature shall not import the service-role client.
- **E02-REQ-82 — No new tags:** The facility action shall not send postal code, contact person, notes, or email as Sentry tags.
- **E02-REQ-83 — Example mail:** The seed shall use @example.com addresses only.
- **E02-REQ-84 — Seed rows:** The seed shall include one complete facility, one incomplete facility, and one empty company name.
- **E02-REQ-85 — Coverage:** The domain unit tests shall reach 90% lines and 90% branches on that case table.
- **E02-REQ-86 — Result shape:** The save action shall return success, field errors, or a form error.
- **E02-REQ-87 — Leave warning:** IF the form differs from the saved values, THEN the panel shall show „Masz niezapisane zmiany.”
- **E02-REQ-88 — Leave actions:** The leave warning shall offer „Zostań” and „Wyjdź”.
- **E02-REQ-89 — Indexes:** IF the pull lacks either list index, THEN the migration shall add that partial index.
- **E02-REQ-90 — Mobile chip:** WHEN a mobile trainer saves from an empty list, the panel shall show the chip on that row.

## Invariants & Boundaries

- Binding invariants: `INV-1` (no PESEL), `INV-3` (trainer isolation), `INV-4` (incomplete facility blocks submit)
- Must not change: the E01 account flows, the role switcher, the service-role reminder cron, and `lpa.submit_monthly_report` (E03 creates it).
- Out: an admin edit, an archive control, a delete control, a facility login, and a second email field.

## Verification

Test plan for this story. Addresses use `@example.com`. No row contents from production go into git.

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E02-REQ-02, E02-REQ-06, E02-REQ-07, E02-REQ-52, E02-REQ-90 | Anonymous, then admin-only, then a trainer with no rows, then a mobile save | Login, then „Nie znaleziono.”, then „Nie masz placówek.”, then the chip on the new row | Playwright, mobile |
| E02-REQ-08, E02-REQ-09, E02-REQ-43, E02-REQ-44 | Trainer B's id, and a client owner id on trainer A's save | „Nie znaleziono.” No ownership sentence. The stored owner is A's session | Vitest integration, user JWT |
| E02-REQ-16, E02-REQ-17, E02-REQ-22, E02-REQ-29 | `00 000`, then `00 - 000`, then a bad email with a phone, then a missing city | Field error and no write. Canonical `00-000` kept. Incomplete save returns success | Vitest integration and the case table |
| E02-REQ-54, E02-REQ-55, E02-REQ-56, E02-REQ-57 | Empty phone, a 9-digit phone, an 11-digit checksum-shaped run | Empty passes. The 9-digit phone is kept. The 11-digit run is rejected and not stored | Vitest unit and pgTAP |
| E02-REQ-45, E02-REQ-47, E02-REQ-58, E02-REQ-69, E02-REQ-79 | Migration on empty and seeded databases | Nullable `postal_code`. No unique name. No `DELETE`. Admin update policy still present | pgTAP |
| E02-REQ-61, E02-REQ-74, E02-REQ-75, E02-REQ-85 | Case table, including whitespace-only and email-only | 90% lines and 90% branches. The function performs no I/O | Vitest unit |
| E02-REQ-77, E02-REQ-78 | This epic's migration and the case table | No `lpa.submit_monthly_report` here. E03's later pgTAP copies the table | Migration test. E03 owns the submit pgTAP |

Verify: On a mobile viewport a confirmed trainer with no facilities saves an incomplete row and sees „Niekompletna” on that row.

## References

- parent — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-placowki-trenera/epic-placowki-trenera.md`, Requirements
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md`
- design — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-placowki-trenera/ux-epic-placowki-trenera/EXPERIENCE.md#screens-and-routes`
- design — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-placowki-trenera/ux-epic-placowki-trenera/EXPERIENCE.md#key-flows`
- design — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-placowki-trenera/ux-epic-placowki-trenera/EXPERIENCE.md#state-patterns`
- design — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-placowki-trenera/ux-epic-placowki-trenera/EXPERIENCE.md#microcopy-and-accessibility`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/placowki-listy.html`
- architecture — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-placowki-trenera/arch-epic-placowki-trenera/arch-epic-placowki-trenera.md#story-seam-contracts`
- architecture — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-placowki-trenera/arch-epic-placowki-trenera/arch-epic-placowki-trenera.md#data-schema-and-migrations`
- architecture — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-placowki-trenera/arch-epic-placowki-trenera/arch-epic-placowki-trenera.md#ad-38--routes-and-the-admin-page`
- architecture — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-placowki-trenera/arch-epic-placowki-trenera/arch-epic-placowki-trenera.md#ad-39--completeness-predicate`
- architecture — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-placowki-trenera/arch-epic-placowki-trenera/arch-epic-placowki-trenera.md#ad-40--shape-versus-incomplete-save`
- architecture — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-placowki-trenera/arch-epic-placowki-trenera/arch-epic-placowki-trenera.md#ad-42--guard-and-phase-1-policies`
- architecture — `_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md#testing-standard`

## Notes

- Decision: 2026-12-14 04:48 Europe/Warsaw — Story draft. `refined: false` until the owner approves the text.
- Decision: 2026-12-14 05:04 Europe/Warsaw — Owner approved this story. `refined: true`. The plan is `ready-for-dev`. Work has not started.
- Decision: 2026-12-15 — settled from the committed baseline, structure only: `kind` is `NOT NULL DEFAULT 'school'` with `CHECK (kind IN ('school','organization'))`. REQ-64 does not apply. REQ-65/66 apply. Map `school` → „Szkoła lub placówka edukacyjna”, `organization` → „Organizacja lub klub”.
- Decision: 2026-12-15 — settled from the committed baseline, structure only: `facilities_guard_owner` locks only `owner_trainer_id` (REQ-62). REQ-61 does not apply.
- Decision: 2026-12-15 — settled from the committed baseline, structure only: no digit-sequence `CHECK` in E02 migrations; the save action rejects. Owner violating-row count is integrations-backlog only.
- Decision: 2026-12-15 — settled from the committed baseline, structure only: `street` maps to `address`; nullable `postal_code` only new column (REQ-58/59/60).
- Decision: 2026-12-15 — settled from the committed baseline, structure only: partial list indexes live in a separate migration from `postal_code` (REQ-59 rollback).
- Decision: 2026-12-15 — REQ-70 rescope: baseline has no admin `DELETE` policy on `lpa.facilities` and no `DELETE` grant for `authenticated`. Phase-1 pgTAP asserts `facilities_update_admin` exists and the policy set matches baseline (no `DELETE` policy, no `DELETE` grant).
- Decision: 2026-12-15 owner — name required at save because baseline name is NOT NULL with a non-empty check; mirrors REQ-65/66.
- Assumption: A 9-digit phone does not match the E01 digit check. The screen sentence does not contain PESEL.
- High-risk check: trainer A cannot read or update trainer B, and a checksum-shaped 11-digit run is not stored.
