---
title: "Architecture delta — Panel LPA v2"
template: arch-spine
status: accepted
created: 2026-12-16
updated: 2026-12-16
approved_by: owner
sources:
  - ../prd-panel-lpa-v1/prd-panel-lpa-v2-delta.md
  - ../ux-system-panel-lpa-v1/EXPERIENCE.md
  - ../ux-system-panel-lpa-v1/DESIGN.md
companions:
  - architecture-panel-lpa-v1.md
  - schema-map-panel-lpa-v1.md
---

# Architecture delta — Panel LPA v2

Change contract against the accepted v1 spine and the epic AD files. A v1 rule this file does not name stays as written. Product rules stay in [prd-panel-lpa-v2-delta.md](../prd-panel-lpa-v1/prd-panel-lpa-v2-delta.md). This file chooses schema, grants, module boundaries, and routes.

**Review status.** Owner accepted the whole package on 2026-12-16, including decisions D-V2-1 through D-V2-9, the `report_month` rebuild, the RLS and grants plan, the AD-84 amendment, and the twelve-story order. No migration SQL is in this change. Each story that needs SQL writes that file. The owner applies production. No agent applies a migration to a live database.

New decision ids start at AD-88. AD-45 through AD-49, AD-58 through AD-61, and AD-75 through AD-79 stay unused. AD-21 through AD-87 stay where they were recorded.

## Decision index

| ID | Name | Amends | Owner package |
| --- | --- | --- | --- |
| AD-88 | Read-only dictionaries | — | D-V2-4, RLS plan |
| AD-89 | Legacy facility kinds | — | D-V2-2 (OQ-D4) |
| AD-90 | County dataset | — | D-V2-3 (OQ-D5) |
| AD-91 | Company phone column | AD-33 (additive) | D-V2-5 |
| AD-92 | Stored report month | E03 date rule, `workshops_guard_report_month` | D-V2-1 and the rebuild |
| AD-93 | Workshop v2 columns | — | D-V2-8 |
| AD-94 | Submit declaration | AD-10 submit gate | D-V2-6 |
| AD-95 | Five-field completeness | AD-39, AD-40, INV-4 | Launch completeness |
| AD-96 | Lesson hours on every model | E03 `teaching_periods` map | FR-19, FR-49 |
| AD-97 | Pulpit home, months path kept | AD-24 | D-V2-7 |
| AD-98 | Report module owns Pulpit and facility workshops | Spine boundaries | Module placement |
| AD-99 | Admin facility detail has no workshops section | — | D-V2-9 |
| AD-100 | Workshop export columns v2 | AD-84 | Export amendment |
| AD-101 | Facility list filters | AD-41 | FR-106, FR-107 |

INV-12 and INV-13 are adopted from the PRD delta. They are invariants, not AD ids.

## Accepted decisions

### AD-88 — Read-only dictionaries

- **Status:** Owner accepted 2026-12-16
- **Binds:** E02, E03, E08
- **Prevents:** a launch screen that edits labels, and `INSERT`/`UPDATE`/`DELETE` grants on the dictionaries
- **Rule:** `lpa.facility_kinds`, `lpa.voivodeships`, `lpa.counties`, and `lpa.funding_sources` are reference rows. RLS is enabled. `authenticated` receives `SELECT` only, with `USING (true)`. There is no write policy and no write grant. `lpa_backup_dump` receives explicit `SELECT`. The form reads `label`. A label change is a reviewed migration. That is the OQ-D6 path and it meets FR-74.
- **Why:** Labels must change without an application deploy. A write grant would let any signed-in trainer edit the list.

### AD-89 — Legacy facility kinds

- **Status:** Owner accepted 2026-12-16
- **Binds:** E02, E08
- **Prevents:** an `UPDATE` that maps `school` or `organization` onto one of the ten launch labels
- **Rule:** The dictionary seeds `school` and `organization` with `active = false`, plus the ten launch codes with `active = true`. `facilities.kind` becomes a foreign key to `facility_kinds(code)`. The column default stays `school`. Existing rows are not rewritten. `facility_is_complete` is false for an inactive kind. The trainer picks one of the ten on a later save. Dropping the legacy codes is out of scope.
- **Why:** A guessed mapping is irreversible and wrong for some rows. Keeping the codes also lets an old writer insert `school` or `organization`.

### AD-90 — County dataset

- **Status:** Owner accepted 2026-12-16
- **Binds:** E02, E08
- **Prevents:** free-text county, and a Foundation spreadsheet as a launch blocker
- **Rule:** Counties are the public GUS TERYT powiat list, including cities with powiat rights. The table may exist empty. The seed is its own story. An empty county does not affect completeness. A county from another voivodeship cannot be stored.
- **Why:** The dependency rule is binding now. The names are public geographic labels. Submit does not wait on the seed.

### AD-91 — Company phone column

- **Status:** Owner accepted 2026-12-16
- **Binds:** E01, E08
- **Prevents:** reuse of `trainers.phone`, and any read or write of `trainers.billing`
- **Rule:** Optional „Telefon kontaktowy” is `trainers.company_phone text null`. `trainers.phone` stays unused by the panel. The profile guard already allows a trainer to write a column it does not deny. Invoice fields stay off the profile (FR-73).
- **Why:** `trainers.phone` may already hold a personal number from the old app. A new column starts empty.

### AD-92 — Stored report month

- **Status:** Owner accepted 2026-12-16
- **Binds:** E03, E08
- **Prevents:** keeping `report_month` generated from `delivery_date`, and a trainer moving a workshop to another month
- **Rule:** Postgres 17 cannot drop a generated expression in place. The migration copies `report_month`, drops the generated column and `workshops_trainer_report_month_idx`, adds a stored `report_month date not null`, and recreates the index. `delivery_date` becomes nullable. A present date must fall in `report_month`. If both dates are set, the end is on or after the start. A draft may omit either date. Submit requires both. `workshops_guard_report_month` locks the stored month for a non-admin. A `BEFORE INSERT` trigger sets `report_month` from `delivery_date` when the insert omits the month, so an old writer that sends only `delivery_date` still works. An insert with neither month nor date fails. Restoring `GENERATED ALWAYS` is impossible after the first null `delivery_date`.
- **Why:** FR-111 allows a draft without dates. The month still has to be known (INV-11). D-V2-1 keeps the old insert shape working.

### AD-93 — Workshop v2 columns

- **Status:** Owner accepted 2026-12-16
- **Binds:** E03, E08
- **Prevents:** writing `foundation_hours` or `own_compensation`, and a product maximum the PRD did not set
- **Rule:** New workshop columns are nullable. Required checks run in the domain and again in `lpa.submit_monthly_report`. Storage ceilings, which are abuse limits and not product caps: `classes` 2000, `co_trainer_text` 200, `foundation_order_number` 100, `contact_position` 200, `rspo` 32, `website` 500, `group_count` null or `>= 1` with no upper bound beyond `integer`. Product caps that the PRD already set stay: funding description 1–200 when the source is `other`, course text 1–2000, ages 1–99. `teaching_periods` stays the lesson-hour column. Tighten its check from `>= 0` to `null OR >= 1` only when the migration finds zero rows stored as `0`. If any such row exists, the migration stops and the check stays `>= 0`.
- **Why:** D-V2-8. The settlement validator still reads `foundation_hours`. Launch does not write settlement rows.

### AD-94 — Submit declaration

- **Status:** Owner accepted 2026-12-16
- **Binds:** E03, E06, E08
- **Prevents:** a draft row that stores a declaration, a backfill from `submitted_at`, and a two-argument submit that succeeds
- **Rule:** `monthly_reports.declaration_at timestamptz null` and `declaration_by uuid null` reference `auth.users(id)`. A trigger allows changes only when `lpa.in_submit_ctx()` is set. `submit_monthly_report` gains `p_declared boolean` with no default and rejects any call that is not `true`, including a zero report. It then stores `auth.uid()` and `now()`. The two-argument function is replaced with one that always fails. The revision snapshot includes the new workshop fields and the declaration pair. Reports submitted before this change keep null declaration columns. The export leaves those cells blank. Launch checkbox copy is the placeholder „Oświadczam, że dane w tym raporcie są zgodne z prawdą.” Replacing that sentence does not change the columns.
- **Why:** The function is granted to `authenticated`. The checkbox has to be enforced in SQL. D-V2-6 refuses a backfill the trainer never confirmed.

### AD-95 — Five-field completeness

- **Status:** Owner accepted 2026-12-16
- **Binds:** E02, E03, E08
- **Amends:** AD-39, AD-40, INV-4
- **Prevents:** a stored completeness flag, and contact, county, RSPO, or website flipping completeness
- **Rule:** One pure function in `features/facilities/domain/` and the same predicate in `lpa.facility_is_complete`. Complete means trimmed name, an active launch kind, trimmed city, canonical postal code `^[0-9]{2}-[0-9]{3}$`, and a voivodeship. INV-13: empty optional fields do not block submit once those five are present. An invalid email or postal code still rejects the save when the trainer typed one. Empty optional text is stored as null. The chip is computed on read.
- **Why:** Launch completeness dropped the contact. The domain and the submit function must stay one rule.

### AD-96 — Lesson hours on every model

- **Status:** Owner accepted 2026-12-16
- **Binds:** E03, E06, E08
- **Prevents:** a second hours column, and adding own-delivery hours into the FR-49 sum
- **Rule:** Submit requires `teaching_periods` as an integer `>= 1` on every model. The FR-49 hour sum and the summary workbook still add only `organizer = 'foundation'`. Own-delivery hours are stored and exported on the workshop row. Already submitted own-delivery rows may keep a null hour count. There is no backfill.
- **Why:** FR-19 changed who must enter hours. FR-49 did not change the sum.

### AD-97 — Pulpit home, months path kept

- **Status:** Owner accepted 2026-12-16
- **Binds:** E01, E03, E05, E08
- **Amends:** AD-24
- **Prevents:** renaming `/months`, and a trainer landing on the month grid
- **Rule:** `app/(trainer)/pulpit` is the trainer landing and the dual-role landing. Admin-only home stays `/admin`. `/months` remains the URL. Its nav label is „Moje warsztaty”. Query: `tab=month|list`, `year`, `facility`, and the existing `month`. Profile stays `/company` with nav label „Profil”. Four trainer destinations: Pulpit, Moje warsztaty, Placówki, Profil. Reminder links that already use `/months?month=` stay valid.
- **Why:** D-V2-7. A rename would break mailed links (AD-72).

### AD-98 — Report module owns Pulpit and facility workshops

- **Status:** Owner accepted 2026-12-16
- **Binds:** E02, E03, E08
- **Prevents:** `features/facilities` importing `features/report` repositories
- **Rule:** Pulpit, the cross-month list, the month picker, and „Warsztaty w tej placówce” live in `features/report`. The trainer facility route composes the facilities form and a report section. Report domain may keep calling the facilities completeness function. Admin facility detail does not mount the workshops section (AD-99).
- **Why:** The section is workshop data. The facility module stays free of report queries.

### AD-99 — Admin facility detail has no workshops section

- **Status:** Owner accepted 2026-12-16
- **Binds:** E02, E08
- **Prevents:** an admin workshop count or add control on facility detail
- **Rule:** Administrator facility detail stays the read-only facility form. It does not list workshops. FR-116 holds because „+ Dodaj warsztat” is absent. A count there would read draft workshops through `workshops_select_admin`.
- **Why:** D-V2-9. Draft bodies stay out of the admin UI (AD-11) even though the phase-2 policy is not applied yet.

### AD-100 — Workshop export columns v2

- **Status:** Owner accepted 2026-12-16
- **Binds:** E06, E08
- **Amends:** AD-84
- **Prevents:** a new amount or rate column, a draft row in the file, and NIP in the workbook
- **Rule:** The workshop `.xlsx` keeps the v1 columns: company name, facility name, dates, model, child count, hours, and the fee. It adds every column in the PRD v2 export list. Dates are two date cells. Hours are filled for every model. The order-number cell is empty unless the model is „Zlecenie KF”. The funding-description cell is empty unless the source is „Inne”. Declaration cells on a row submitted under AD-94 are „Tak”, the same company-name text as the trainer column (or „Profil bez nazwy firmy”), and `declaration_at`. Older submitted rows leave the declaration cells blank. Population stays submitted-only (AD-85). Contact person, phone, email, RSPO, and website are in this admin file. They are not in the summary file.
- **Why:** FR-47. AD-84 forbade contact data. The owner accepted that amendment. The file is still admin-only and submitted-only.

### AD-101 — Facility list filters

- **Status:** Owner accepted 2026-12-16
- **Binds:** E02, E08
- **Amends:** AD-41
- **Prevents:** a new paging library, a trigram index, and a sort parameter
- **Rule:** Trainer and admin facility lists accept a case-insensitive substring of name or city, and one voivodeship or all. The filters combine. Admin page size stays 25. Changing the filter resets to the first page. The trainer list stays unpaged. Notes alone do not need to match. No `pg_trgm` index in this delta.
- **Why:** FR-106 and FR-107. AD-41 had no filter. List size does not justify trigram yet.

## Data model delta

New columns are nullable. Trimmed empty text is stored as null. `facilities.address` remains the street column.

### `lpa.facility_kinds`

`code text` primary key, `label text not null`, `sort_order int not null`, `active boolean not null default true`.

Launch codes, in order, `active = true`: `primary_school` Szkoła podstawowa, `high_school` Liceum, `technical_school` Technikum, `vocational_school` Szkoła branżowa, `mos` MOS, `mow` MOW, `sosw` SOSW, `kindergarten` Przedszkole, `sports_club` Klub sportowy, `other` Inna. „Inna” does not open a description.

Legacy codes `school` and `organization` are seeded `active = false`.

### `lpa.voivodeships`

`code text` primary key, `label text not null`, `sort_order int not null`. Sixteen rows. Codes are ASCII (`dolnoslaskie`, `kujawsko_pomorskie`, `lubelskie`, `lubuskie`, `lodzkie`, `malopolskie`, `mazowieckie`, `opolskie`, `podkarpackie`, `podlaskie`, `pomorskie`, `slaskie`, `swietokrzyskie`, `warminsko_mazurskie`, `wielkopolskie`, `zachodniopomorskie`). Labels are the PRD strings, including diacritics.

### `lpa.counties`

Primary key `(voivodeship_code, code)`, `label text not null`, foreign key to `voivodeships`. No rows until the seed story.

### `lpa.funding_sources`

`code text` primary key, `label text not null`, `sort_order int not null`, `requires_description boolean not null`.

| Code | Label | Requires description |
| --- | --- | --- |
| `school` | Szkoła | false |
| `local_government` | Samorząd | false |
| `sponsor` | Sponsor | false |
| `parents` | Rodzice | false |
| `foundation` | Fundacja | false |
| `own_funds` | Środki własne | false |
| `grant` | Grant | false |
| `other` | Inne | true |

### `lpa.facilities`

| Column | Type | Constraint |
| --- | --- | --- |
| `kind` | `text not null` default `school` | Drop `facilities_kind_check`. Foreign key to `facility_kinds(code)`. |
| `voivodeship_code` | `text null` | Foreign key to `voivodeships(code)` |
| `county_code` | `text null` | Composite foreign key `(voivodeship_code, county_code)` → `counties`. Null county is allowed. |
| `rspo` | `text null` | `char_length <= 32`. No checksum. |
| `website` | `text null` | `char_length <= 500`. No URL check. |
| `contact_position` | `text null` | `char_length <= 200` |

Index: `facilities (voivodeship_code) WHERE archived_at IS NULL`.

`postal_code`, `contact_person`, `phone`, `email`, `notes`, and `address` stay.

### `lpa.trainers`

`company_phone text null`. `phone` and `billing` stay untouched.

### `lpa.workshops`

| Column | Type | Constraint |
| --- | --- | --- |
| `report_month` | `date not null` | Stored. Replaces the generated column. See AD-92. |
| `delivery_date` | `date null` | Null, or `date_trunc('month', delivery_date) = report_month` |
| `delivery_end_date` | `date null` | Same month check. If both dates are set, end `>=` start. |
| `funding_source_code` | `text null` | Foreign key to `funding_sources` |
| `funding_description` | `text null` | Null, or source is `other` and trimmed length is 1–200 |
| `foundation_order_number` | `text null` | Null, or `organizer = 'foundation'` and trimmed length is 1–100 |
| `group_count` | `integer null` | Null or `>= 1` |
| `classes` | `text null` | Null or trimmed length 1–2000 |
| `age_from`, `age_to` | `integer null` | Each null or 1–99. If both set, `age_from <= age_to` |
| `co_trainer_text` | `text null` | Trimmed length `<= 200`. No account foreign key. |
| `course_text` | `text null` | Null or trimmed length 1–2000 |

`teaching_periods` remains the hours column. `foundation_hours` and `own_compensation` stay unused by the panel. `confirmation_status` keeps the value `declared` so an old row still fits. The panel never writes it (FR-94).

Existing index `workshops_trainer_report_month_idx` is recreated on the stored column. Add `workshops (facility_id, report_month) WHERE facility_id IS NOT NULL`.

### `lpa.monthly_reports`

`declaration_at timestamptz null`, `declaration_by uuid null` referencing `auth.users(id)`. See AD-94.

### Existing rows

- Facility `kind` stays `school` or `organization` until the trainer saves a launch kind.
- New facility and workshop columns stay null.
- Already submitted own-delivery workshops may keep null `teaching_periods`.
- `declaration_at` stays null on reports submitted before AD-94.
- County stays null until a trainer sets one after the seed.

### Breaking and irreversible

- Dictionary tables, new nullable columns, and the kind foreign key are reversible while the legacy codes remain.
- The `report_month` rebuild preserves current values. It cannot be restored to `GENERATED ALWAYS` after a null `delivery_date` exists.
- No table is dropped. No existing policy is dropped.

## RLS and grants

No existing policy changes. G1, G2, G3, and admin `DELETE` removal stay phase 2.

For each new dictionary table: enable RLS, `GRANT SELECT` to `authenticated`, one `SELECT` policy `USING (true)`, no write grant, explicit `GRANT SELECT` to `lpa_backup_dump`.

`authenticated` already has table-level privileges on `facilities`, `workshops`, `trainers`, and `monthly_reports`, so new columns are covered. Owner policies still limit rows. `facilities_guard_owner` still only locks `owner_trainer_id`.

Security boundaries that need pgTAP in the story that adds them:

- Declaration columns change only inside submit context.
- `submit_monthly_report` rejects a call that does not pass `p_declared = true`.
- `co_trainer_text` sits on `workshops`. `workshops_select_admin` still returns drafts. The admin UI does not gain a draft read. That phase-2 gap is unchanged.
- The workshop export gains contact fields for submitted rows only (AD-100).
- `lpa.facility_is_complete` stays `SECURITY DEFINER` with `EXECUTE` revoked from `PUBLIC` and `anon`. The predicate changes. The grant does not.

## Domain rules

- **INV-4 (amended):** IF a workshop facility lacks name, kind, city, postal code, or voivodeship, THEN the panel blocks submission. An inactive kind counts as missing.
- **INV-12:** Co-trainer text is not an account and grants no access. The owning trainer sees their draft. The administrator sees the text only on a submitted report.
- **INV-13:** Empty optional facility fields do not block submission once the five required fields are present.
- **Dates:** The month is stored `report_month`. A present date must be inside it, on save. End before start fails on save. Submit requires both dates. `licence_amount` still uses `delivery_date` for the rate range. A null start yields „Kwota niedostępna” until submit.
- **Hours:** AD-96.
- **Declaration:** The checkbox is in the submit dialog, not on the draft. Copy: „Oświadczam, że dane w tym raporcie są zgodne z prawdą.” A draft save writes no declaration. Workshop months and zero months both require it.
- **Submit also requires:** funding source, description when the source is „Inne”, groups `>= 1`, non-empty classes, ages 1–99 and ordered, course text 1–2000, lesson hours `>= 1`. The order number is optional and only for „Zlecenie KF”. Own delivery still needs the file. KF still does not. A possession declaration does not replace the file.
- **AD-29:** The PESEL-like digit check applies to co-trainer, course text, classes, position, order number, funding description, and website. It does not apply to RSPO.
- **Lists:** AD-101. The trainer list shows „Niekompletna” under AD-95.
- **Pulpit:** Year counts are workshop count, sum of children counts, and distinct facilities on those workshops. No money amount. „Do uzupełnienia” links missing and draft months to Moje warsztaty, field gaps to the month editor, and incomplete facilities to the facility. Changing the year changes the counters and does not remove backlog rows from other years.
- **Add workshop:** Exactly three „+ Dodaj warsztat” controls, all ending in the month editor. The selected-month panel skips the picker. The page header and facility detail use SCR-22 when more than one open non-future month exists, skip it when exactly one exists, and disable with helper text when none exist. Facility detail preselects that facility. Administrator detail has no control. Pulpit, facility list rows, and navigation have no control.
- **Admin overview counters:** unchanged (OQ-D7).

## Module placement and routes

See AD-97, AD-98, and AD-99.

`features/report/server` loads Pulpit and the facility workshop section. `features/report/domain` holds pure count, gap, date, and declaration rules. Repositories stay in `features/report/repositories`. `app/(trainer)/facilities/[id]/page.tsx` composes both modules. `app/(admin)` facility detail does not.

## Migration plan

No SQL file is part of the architecture change. The story that owns the migration writes it. Production apply stays with the owner. Local and CI apply the file through the existing gate.

| Story | Migration |
| --- | --- |
| 1 — many workshops in one month | None |
| 2 — dictionaries and facility columns | New tables, facility columns, kind foreign key, voivodeship index, `facility_is_complete` body, declaration columns and trigger. No county rows. |
| 3 — report month and workshop columns | `report_month` rebuild, nullable dates, workshop columns, guard trigger, facility-month index, `teaching_periods` preflight |
| 4 — company phone | `trainers.company_phone` |
| 5 — facility form and filters | None |
| 6 — workshop form and submit | Replace `submit_monthly_report` with the 3-argument form `(uuid, integer, p_declared boolean)` and no default on `p_declared`. Keep the 2-argument overload and make it always fail. Extend the revision snapshot with the new workshop fields and the declaration pair. Rollback comment: drop the 3-argument function and restore the previous 2-argument body. |
| 7 — Moje warsztaty | None |
| 8 — Pulpit | None |
| 9 — facility workshops section | None |
| 10 — workshop export | None |
| 11 — county seed | Insert TERYT rows only |
| 12 — design application | None |

Each migration story includes the rollback comment used by earlier LPA migrations: drop only what that file added, and do not drop a table that existed before the file. The `report_month` rebuild's rollback is blocked once a null `delivery_date` exists. The story states that in the file comment.

## Story order

Owner accepted this order on 2026-12-16. Stories are drafted. They still need Sally and Winston validation, then one owner acceptance of the epic.

1. Month editor accepts 1..N workshops (FR-14 defect). Medium.
2. Dictionaries, facility columns, completeness SQL, declaration columns. High.
3. `report_month` rebuild and workshop columns. High.
4. Company phone. Low.
5. Facility form v2 and list filters. High.
6. Workshop form v2 and submit gates, including the declaration. High.
7. Moje warsztaty: two of the three „+ Dodaj warsztat” entry points (selected-month panel and header) and the month picker. Facility detail is story 9. Medium.
8. Pulpit and role home. Medium.
9. Workshops section on trainer facility detail. Medium.
10. Workshop `.xlsx` columns. High.
11. County seed. Low.
12. Design application, including the SCR-22 disabled-button pill. Low.

## Decision log

| ID | Date | Result | Choice |
| --- | --- | --- | --- |
| D-V2-1 | 2026-12-16 | owner accepted | Keep inactive legacy kind codes and the insert trigger that fills `report_month` from `delivery_date`. |
| D-V2-2 | 2026-12-16 | owner accepted | Do not rewrite existing `kind` values. |
| D-V2-3 | 2026-12-16 | owner accepted | County seed is the public GUS TERYT powiat list. |
| D-V2-4 | 2026-12-16 | owner accepted | No launch dictionary editor. Migration role updates labels. |
| D-V2-5 | 2026-12-16 | owner accepted | New `trainers.company_phone`. Leave `trainers.phone` unused. |
| D-V2-6 | 2026-12-16 | owner accepted | Pre-v2 submitted rows export blank declaration cells. |
| D-V2-7 | 2026-12-16 | owner accepted | Keep `/months`. Add `/pulpit` as home. |
| D-V2-8 | 2026-12-16 | owner accepted | Storage ceilings in AD-93. |
| D-V2-9 | 2026-12-16 | owner accepted | Admin facility detail has no workshops section. |
| Rebuild | 2026-12-16 | owner accepted | Replace generated `report_month` with a stored column. |
| RLS | 2026-12-16 | owner accepted | New dictionaries are select-only. Existing policies stay. |
| AD-84 | 2026-12-16 | owner accepted | Amended by AD-100. |
| Stories | 2026-12-16 | owner accepted | The twelve-story order above. |

## Open items that do not block the schema

- OQ-D1. The checkbox sentence is the placeholder above until the Foundation approves wording. Columns do not change.
- OQ-D2 and OQ-D3. Tests use 1–200, 1–2000, and ages 1–99 until the owner replaces those FR numbers.
- OQ-D7. No story changes administrator overview counters.

## Out of scope

Phase 2 billing, approval statuses, library, news, Foundation contact, account approval, workshop scope and modules. G1, G2, G3, and admin delete removal. Live database access. Linear issues.
