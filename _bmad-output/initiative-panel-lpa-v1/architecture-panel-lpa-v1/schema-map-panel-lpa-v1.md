---
title: "Schema map — Panel LPA v1"
template: arch-spine
status: complete
workflow_status: complete
created: 2026-12-13
updated: 2026-12-14
completed: 2026-12-14
approved_by: owner
review_status: "Steps 02-08 accepted. Workflow complete on 2026-12-14, approved by the owner."
sources:
  - architecture-panel-lpa-v1.md
  - ../prd-panel-lpa-v1/prd-panel-lpa-v1.md
  - ../ux-system-panel-lpa-v1/EXPERIENCE.md
---

# Schema map — Panel LPA v1

Companion to [architecture-panel-lpa-v1.md](architecture-panel-lpa-v1.md). Column and grant changes for the PRD v2 delta are in [architecture-panel-lpa-v2-delta.md](architecture-panel-lpa-v2-delta.md) (owner accepted 2026-12-16). This file maps the accepted v1 PRD and the UX spec onto the live `lpa` schema. The evidence is the structure snapshot of 2026-12-13. This run did not connect to the database.

**Review status.** Steps 02 through 08 are accepted. Workflow status is complete. Completion date 2026-12-14. Approved by the owner. This map and the architecture spine are the architecture record. Epics, stories, and implementation gating: see [`tickets/tickets.toml`](../tickets/tickets.toml) when present. Owner actions, including the n8n watcher, the `backup` Auth account, the bucket MIME and size limits, and branch protection, are listed in the spine.

The snapshot names columns, three enums, functions, triggers, and policies. It does not include function bodies, check constraints, unique indexes, or Storage buckets. Where a unique key is "not in the snapshot", the pull must confirm it before a migration adds one.

v1 writes a subset of the tables. v1 does not drop or rewrite any table. The additive gap list was approved in principle on 2026-12-14 (OD-5, including OD-10 and the AD-12 definer). Each change is a migration file (D8). CI, local Supabase, and the shared test project apply it automatically. The owner applies production, manually, after approval. An agent does not apply a migration to production. Superseded 2026-12-14 (step 04): dashboard SQL as the only change path.

## How v1 uses the existing tables

| Table | v1 use |
| --- | --- |
| `lpa.trainers` | Account profile and obligation window |
| `lpa.user_roles` | `trainer` or `admin`. One user may hold both (D4) |
| `lpa.facilities` | Trainer places |
| `lpa.app_config` | Deadline day and the January 2026 floor |
| `lpa.workshops` | Report lines |
| `lpa.workshop_documents` | The one confirmation file |
| `lpa.monthly_reports` | One row per trainer per month |
| `lpa.report_revisions` | Snapshot written at submit |
| `lpa.notification_sends` | Proposed. Not in the snapshot |
| `lpa.agreements`, `lpa.agreement_rates` | No client access. A proposed definer may read rates on the server |
| `lpa.settlement_items`, `lpa.settlement_item_versions`, `lpa.item_reviews`, `lpa.corrections`, `lpa.export_batches`, `lpa.export_batch_items` | No v1 read and no v1 write |

Enums already match the role model: `app_role` is `trainer` or `admin`, so FR-55 and INV-9 need no new value. `workshop_organizer` is `own` or `foundation`. `activation_status` is `pending`, `active`, or `inactive`. v1 writes `active` only.

## Requirement map

| ID | Record | v1 rule |
| --- | --- | --- |
| FR-01 | `trainers.activation_status`, `user_roles.role` | Signup ends at `active` and `trainer`. Auth "Confirm email" blocks the first login (D1). The existing 18 trainers are already confirmed. See the trigger gap |
| FR-02 | Supabase Auth session, `user_roles` | One role opens that home. Both roles use the switcher „Mój raport” / „Administracja” (D4) |
| FR-03 | Proposed `trainers.company_name`, `company_tax_id`, `company_address` | The only profile fields. NIP is 10 digits, no checksum. Address is one line |
| FR-04 | No PESEL column | The profile form has no sensitive field. v1 does not collect `first_name`, `last_name`, or `phone` |
| FR-05 | `facilities` plus proposed `postal_code` | Name, kind, city, postal code, street, contact, phone, email, notes |
| FR-06 | `facilities.kind` | App allows two labels: school or educational facility, and organisation or club |
| FR-07 | Derived | Complete means name, kind, city, postal code, and one contact |
| FR-08 | Derived | A missing required field marks the facility. The row still saves |
| FR-09 | `features/report/domain/` and `lpa.submit_monthly_report` | An incomplete facility blocks submit. The domain function is pure (V-02). The SQL function is the final check (V-06). Superseded 2026-12-14 (step 07, V-07): "Submit gate in `lib/domain`" |
| FR-10 | Policy `facilities_select_owner` | A trainer selects own facilities |
| FR-11 | `monthly_reports.status` | `draft` then `submitted` |
| FR-12 | Phase 2 closes `item_reviews_insert_admin` | The app inserts no `item_reviews` row. The policy stays until phase 2 so the old app is no worse off (V-01). See [Policy to phase](#policy-to-phase) |
| FR-13 | `settlement_items_sync_workshop_on_return` | Unused. The app has no return action |
| FR-14 | `workshops` | One month holds 1..N workshops |
| FR-15 | `monthly_reports.kind` | `zero` when the month has no workshop |
| FR-16 | Same row as FR-15 | Zero reports use the same timing rules |
| FR-17 | `monthly_reports.status = draft` | Draft save stays available while the gates allow the write |
| FR-18 | `workshops.organizer`, proposed `own_pricing` | KF, own unpaid, or own paid |
| FR-19 | `workshops.teaching_periods` | Required when `organizer = foundation` |
| FR-20 | `workshops.children` | Required for KF |
| FR-21 | `workshops.children` | Required for own delivery |
| FR-22 | `workshop_documents` | Required to submit an own-delivery workshop |
| FR-23 | No document row | KF has no file field |
| FR-24 | `teaching_periods` | One unit is a 45-minute lesson |
| FR-25 | `delivery_date`, `delivery_end_date`, `report_month` | Both dates fall inside the report month, including on draft save |
| FR-26 | `workshops` insert | The trainer inserts KF rows. There is no admin-created workshop in v1 |
| FR-27 | `own_pricing = paid` | The licence line is shown |
| FR-28 | Proposed definer | Amount is children times the stored rate, returned without the rate |
| FR-29 | `own_pricing` null or `unpaid`, or KF | No licence line |
| FR-30 | No screen, no git constant | The client does not select `agreement_rates` |
| FR-31 | Computed | `submitted_at` after the Warsaw deadline marks late |
| FR-32 | Submit gate | Late does not block submit |
| FR-33 | `trainers.first_reporting_month` | Set to the registration month |
| FR-34 | Derived | The registration month is ordinary, not backlog |
| FR-35 | Derived from `first_reporting_month` | A 2026 registration owes each earlier 2026 month |
| FR-36 | `kind` | A backlog month is `zero` or `with_workshops` |
| FR-37 | Derived | A 2027 registration has no 2026 rows |
| FR-38 | `status`, `kind`, computed timing | The three axes are stored or computed as AD-10 says |
| FR-39 | Proposed `notification_sends` | MSG-01 |
| FR-40 | Proposed `notification_sends` | MSG-02 once |
| FR-41 | `trainers` × months | Admin matrix |
| FR-42 | `monthly_reports` or absence | The cell shows the stage |
| FR-43 | `status` only | Draft body stays hidden. G3 is phase 2 (V-01) |
| FR-44 | Workshops and documents | Visible to admin after submit |
| FR-45 | Phase 2 policy list | The app has no admin update. Phase 2 closes G1, G2, admin DELETE, and `item_reviews_insert_admin` (V-01). See [Policy to phase](#policy-to-phase) |
| FR-46 | Export route | Workshop workbook for the selected month |
| FR-47 | Joined columns | Trainer, facility, dates, model, children, hours, fee. No rate column |
| FR-48 | Export route | One row per trainer |
| FR-49 | Aggregates | KF hours, paid-model children, licence amount |
| FR-50 | Aggregates | Unpaid-model children |
| FR-51 | `kind = zero` | The trainer summary includes that row |
| FR-52 | No `monthly_reports` row | The summary includes a missing row |
| FR-53 | `activation_status` | The app never writes `inactive`. No block control |
| FR-54 | No form | No rate screen |
| FR-55 | Enum `app_role` | No accounting value exists |
| FR-56 | Derived | The draft screen lists missing fields |
| FR-57 | `facilities.address`, `contact_person`, `phone`, `email`, `notes` | Optional, except the one contact required by FR-07 |
| FR-58 | `certification_verified` | Signup leaves it false. The form does not ask |
| FR-59 | `monthly_reports (trainer_id, month)` | One row. Unique index is gap G6 if the pull lacks it |
| FR-60 | That unique index | A second insert fails |
| FR-61 | `workshops.report_month` | The app never updates it. The epic confirms the guard agrees |
| FR-62 | Draft without `workshop_documents` | Allowed for own delivery |
| FR-63 | Submit gate | Own delivery without a file stays draft |
| FR-64 | Cron, day 1 | MSG-01 |
| FR-65 | Month class | No MSG-01 for a backlog month |
| FR-66 | Month class | No MSG-02 for a backlog month |
| FR-67 | Server-streamed `.xlsx` | Both files are `.xlsx`. The library is chosen at implementation (AD-14). ExcelJS 4.4.0 is a candidate, not a pin. Superseded 2026-12-14 (step 07, V-07): "ExcelJS stream" as a pin |
| FR-68 | Proposed `facilities.postal_code` | Stored as text. The app checks `NN-NNN` |
| FR-69 | `trainers.created_at` | Shown as the registration date |
| FR-70 | Policy `facilities_select_admin` | Admin reads every facility |
| FR-71 | No facility role | Do not add a facility login |
| FR-72 | `facilities.email` | One email column |
| NFR-01 | `workshops.children` | Integer count. No child name column |
| NFR-02 | Profile columns | No new sensitive column |
| NFR-03 | `contact_person`, `phone`, `email` | The only facility contact fields |
| NFR-04 | Owner select policies | A trainer JWT cannot read another trainer |
| NFR-05 | React Aria | Keyboard path for signup, submit, and the matrix |
| NFR-06 | Two GET routes | One click downloads one workbook |
| NFR-07 | Auth session | Data routes require a session |
| INV-1 | FR-04 | No PESEL store |
| INV-2 | NFR-01 | Count only |
| INV-3 | FR-10 | Facility isolation |
| INV-4 | FR-09 | Incomplete facility blocks submit |
| INV-5 | FR-27, FR-29 | Licence only on paid own delivery |
| INV-6 | FR-12, phase 2 | No accept. `item_reviews_insert_admin` closes in phase 2 (V-01) |
| INV-7 | FR-43, phase 2 | Draft body hidden. G3 closes in phase 2 (V-01) |
| INV-8 | FR-32 | Late still submits |
| INV-9 | FR-55 | No accounting role |
| INV-10 | FR-59 | One report |
| INV-11 | FR-61 | Workshop stays in its month |

UX A10: an empty `company_name` displays „Profil bez nazwy firmy” in lists and exports. UX A12: the admin facility screen is read-only even though `facilities_update_admin` exists. UX A15: after submit, the trainer's own report is read-only. Corrections stay outside the panel, so `lpa.corrections` stays unused.

## Column use on the tables v1 touches

### `lpa.trainers`

| Column | v1 |
| --- | --- |
| `id` | Same UUID as `auth.users.id` |
| `email` | Filled by `sync_trainer_email_from_auth`. The app does not treat this as an editable profile field |
| `activation_status` | Signup writes `active`. The app does not write `pending` or `inactive` |
| `first_reporting_month` | Registration month. Obligation start |
| `created_at` | Registration date on the admin row (FR-69) |
| `company_name`, `company_tax_id`, `company_address` | Proposed additions |
| `first_name`, `last_name`, `phone` | Present. v1 forms leave them null |
| `billing` | Present. v1 does not read or write it. It may hold data the profile must not show |
| `certification_verified` | Left false |
| `activated_at`, `activated_by` | `activated_at` may equal `created_at` on self-signup. `activated_by` stays null |
| `final_reporting_month` | Ignored while null. OD-11 |
| `welcome_email_sent_at` | Unused. Monthly mail uses `notification_sends` |
| `updated_at` | Trigger `set_updated_at` |

`trainers_guard_profile_only` runs before update. The company-column migration must extend that allow-list in the same migration. Otherwise profile save fails. The new allow-list still refuses changes to `billing`, `activation_status`, `certification_verified`, `first_reporting_month`, and `email`.

### `lpa.user_roles`

`user_id` and `role` are the primary key, so one user can hold both roles. Policies: a user selects the own row; an admin selects, inserts, and deletes. Public signup cannot insert a role through the client. The trigger must insert `trainer`. The owner inserts the first `admin` as the database owner. A read-only count on 2026-12-14 found 18 trainer rows, each with role `trainer`, and one of those accounts also holding `admin`. D4 (accepted 2026-12-14) gives that person a switcher. The earlier "which home" question is superseded 2026-12-14 (step 04). RLS calls a helper that reads this table on every query. The role is not stored in a JWT custom claim. The spine records the count. This file does not name the account.

### `lpa.facilities`

| Column | v1 |
| --- | --- |
| `owner_trainer_id` | The signed-in trainer. Insert policy `facilities_insert_active_trainer` |
| `kind`, `name`, `city`, `address`, `contact_person`, `phone`, `email`, `notes` | Profile of the place |
| `postal_code` | Proposed text column, nullable so existing rows remain valid. Null counts as incomplete |
| `archived_at` | v1 lists nulls only and does not set the column. Superseded 2026-12-17 by AD-109: the trainer sets it on an owned row; lists still require null |
| `created_at`, `updated_at` | Triggers |

`facilities_guard_owner` runs before update. The trainer can update own rows (`facilities_update_owner`). Admin update (`facilities_update_admin`) is a gap: the UX is read-only. Admin DELETE on `facilities` closes in phase 2 (V-01). OD-10.

### `lpa.app_config`

Boolean primary key, so one row. `reporting_deadline_day` holds 5. `reporting_start_month` holds 2026-01-01. `launch_at` is unused. Select is open to `authenticated`. Writes are admin-only (`app_config_write_admin`). v1 has no settings screen. The owner sets the row with SQL.

### `lpa.workshops`

| Column | v1 |
| --- | --- |
| `trainer_id`, `facility_id` | Guard `workshops_guard_trainer_and_facility` |
| `report_month` | Set on insert. The app does not update it |
| `delivery_date`, `delivery_end_date` | Both inside `report_month`. A one-day workshop sets both to that day |
| `organizer` | `foundation` or `own` |
| `own_pricing` | Proposed `text`, null or `unpaid` or `paid`. Null on KF. Required before submit on own delivery |
| `children` | Integer. Minimum 1 when the model requires it |
| `frozen_amount_grosz` | Integer, null while the report is a draft. `lpa.submit_monthly_report` sets it. A direct update is blocked (V-06). The column stores the frozen amount, not a rate |
| `agreement_rate_id` | UUID, null while draft. Foreign key to `agreement_rates`. Set by the same function to the row whose `valid_from` applied. It does not store the rate. If the pull has no `valid_from`, adding it is part of D5. Superseded 2026-12-14 (step 07, V-08): "Frozen amount and rate-row reference" with no column names |
| `teaching_periods` | Lesson count for KF. Null on own delivery |
| `version` | The client sends the loaded version. `workshops_guard_version` decides the next value |
| `state` | The app uses the values `workshops_guard_state` allows. Those values come from the pull |
| `confirmation_status` | Read only. `sync_workshop_confirmation_on_documents` writes it |
| `notes`, `foundation_hours`, `own_compensation`, `is_historical` | Unused by v1. `workshops_apply_historical` may still set `is_historical`. The app does not |
| `created_at`, `updated_at` | Triggers |

Delete policies: the trainer can delete a draft (`workshops_delete_owner_draft`). The admin DELETE policy exists. The app exposes delete to the trainer on a draft workshop only. Removing admin DELETE is phase 2 (V-01).

### `lpa.workshop_documents`

| Column | v1 |
| --- | --- |
| `workshop_id` | One row. Proposed unique index |
| `trainer_id` | Trigger `workshop_documents_set_trainer` |
| `object_key`, `mime_type`, `size_bytes`, `original_name` | Metadata. The bytes live in Storage. The browser uploads through a signed URL of about 60 seconds (D11, V-08). An admin download URL lasts about 60 seconds and is issued only after the permission check. An insert trigger checks that the Storage object exists, belongs to the caller, and has an allowed type and size (V-06). Superseded 2026-12-14 (step 07, V-08): "a short-lived signed URL" with no lifetime |
| `created_by` | The uploader |

Policies: the owner inserts, selects, and deletes. The admin selects and deletes. Admin select follows the submitted-report rule in phase 2 (G3, V-01). Admin DELETE is unused by the app and closes in phase 2.

### `lpa.monthly_reports` and `lpa.report_revisions`

| Column | v1 |
| --- | --- |
| `trainer_id`, `month` | The report key. Proposed unique pair |
| `kind` | `zero` or `with_workshops` if the pull shows no other domain |
| `status` | `draft` or `submitted` under the same condition |
| `version` | Increment on submit if the guard requires it |
| `submitted_at` | Set at submit. Timing uses this value |
| `report_revisions.snapshot` | JSON snapshot at submit. The app writes one revision per submit |
| `submitted_by` | The trainer |

`monthly_reports_guard_trainer` and `report_revisions_guard_trainer` run on the write. `in_submit_ctx` is part of that path. E03 reads both function bodies before coding the submit action.

`lpa.submit_monthly_report` is one transaction (D11, V-06). It is the only role that may set `monthly_reports.status` to `submitted`, `workshops.frozen_amount_grosz`, and `workshops.agreement_rate_id`. Column privileges plus a trigger block a direct `UPDATE` of those values. The function checks the documents, a complete facility, and the zero-report rule. A partial submit is not possible. Server Actions still validate so the Polish messages stay. Each of these checks has a pgTAP test. Superseded 2026-12-14 (step 07, V-06): "one database function" with no named columns and no privilege block. The earlier path of several server writes with no single transaction is superseded 2026-12-14 (step 04).

Admin policies `monthly_reports_all_admin` and `report_revisions_all_admin` are `ALL`. That is wider than FR-45. OD-10.

## Additive gaps (approved 2026-12-14)

Approved in principle on 2026-12-14. Each item is a new object or a new policy. None drops a table. The owner applies each migration. An agent does not apply a migration to the live database.

| Gap | Approved change | Why |
| --- | --- | --- |
| G1 | Replace `monthly_reports_all_admin` and `report_revisions_all_admin` with select policies | Launch-blocking (C2). Phase 2 only, after the old app is off (D7, V-01). pgTAP verifies the phase-2 state before launch. A policy replace uses `DROP POLICY` and `CREATE POLICY`. It does not drop the table. Superseded 2026-12-14 (step 04): applying this while the old app is still live |
| G2 | Remove `workshops_update_admin` and `facilities_update_admin` | Launch-blocking (C2). Phase 2 only, after the old app is off (D7, V-01). pgTAP verifies the phase-2 state before launch. UX A12 and FR-45. Superseded 2026-12-14 (step 04): applying this in the same migration as phase 1 |
| G3 | Admin `SELECT` on `workshops` and `workshop_documents` only when a submitted report exists for that trainer and `report_month` | Launch-blocking (C3). Phase 2 only (V-01). pgTAP verifies the phase-2 state before launch. INV-7 |
| G4 | `REVOKE` trainer select on `agreement_rates` and `agreements`, or replace `agreement_rates_select_authenticated` so only the definer reads rates | The rate must not reach the browser. C1 |
| G5 | `facilities.postal_code text` null | FR-68. Existing rows stay valid. Null is incomplete |
| G6 | Unique `(trainer_id, month)` on `monthly_reports` if the pull has none | INV-10. Phase 1 only after a count shows no existing row violates the key (D7) |
| G7 | Unique `(workshop_id)` on `workshop_documents` if the pull has none | D-UX-4. Phase 1 only after a count shows no existing row violates the key (D7) |
| G8 | `workshops.own_pricing text` null, check `unpaid` or `paid` | Three models. `own_compensation` stays unused |
| G9 | `trainers.company_name`, `company_tax_id`, `company_address` as nullable `text`, plus the profile-guard allow-list update | FR-03 |
| G10 | `lpa.notification_sends (id uuid, trainer_id uuid, kind text, period_month date, sent_at timestamptz)` unique on `(trainer_id, kind, period_month)` | MSG-01 and MSG-02 idempotency. RLS enabled with no `authenticated` policy. The cron uses the service role |
| G11 | Private bucket `lpa-workshop-files`. `file_size_limit` is 10 MB. Allowed MIME types are PDF, JPEG, and PNG. Storage policies: the trainer reads and writes the own prefix; the admin reads an object only when G3 would allow the document row (that admin read is phase 2); the technical user `backup` has `SELECT` only on this bucket (V-04a). The hourly cron deletes objects older than 24 hours with no `workshop_documents` row (V-03) | D-UX-4 and V-06. Bucket SQL is a Storage migration, separate from the `lpa` pull. Superseded 2026-12-14 (step 07, V-03): "deleted after 24 hours" with no caller |
| G12 | Security-definer `lpa.licence_amount(workshop_id uuid) returns integer`. Callable by `authenticated`. It reads children and month from that workshop. It checks that the workshop belongs to the caller or that the caller is admin. It returns an integer amount or null. It reads `agreement_rates` and does not return `rate_grosz` | D3, D5, and V-08. Null means „Kwota niedostępna”. A draft uses the current dated row. Submit writes `frozen_amount_grosz` and `agreement_rate_id`. Superseded 2026-12-14 (step 07, V-08): no argument list, and the earlier `(child_count integer, month date)` shape. Superseded 2026-12-14 (step 04): `EXECUTE` limited to the service role |

`kind` on `notification_sends` is `month_reminder` or `late_notice`.

Check constraints on `monthly_reports.status` and `workshops.state` wait until the pull shows the live domain. Adding a check that rejects existing rows is out of scope.

G12 is approved in principle, as amended by D3. The screen shows the definer result or „Kwota niedostępna”. Submit does not require a non-null amount (UX A11). The client does not select `agreement_rates`. The service role is not the caller. That earlier limit is superseded 2026-12-14 (step 04). The owner applies the migration. An agent does not apply it to the live database.

Phase 1 of D7 may add G5 through G12 and the D5 columns, because they are new objects or nullable columns. The phase-2 list is [Policy to phase](#policy-to-phase). Superseded 2026-12-14 (step 07, V-01): "G1 and G2 wait for phase 2" as the whole list. G4 removes a select the old app might still use, so it also waits until the owner confirms the old app does not read `agreement_rates`. If it does, G4 is phase 2. G4 is not in the owner-named phase-2 set until that confirmation.

## Policy to phase

Phase 1 stays fully backward compatible. It is the current state, and it is no worse for the old app than today. Phase 2 is a separate migration, applied only after the old app is switched off. C2 and C3 pgTAP tests run against the phase-2 policies before launch. They do not apply phase 2 to production early. On-request erasure (D6) is a documented SQL procedure the owner runs. It is not a policy and not an in-app admin permission (V-01).

| Change | Phase |
| --- | --- |
| New nullable columns, new tables, and new policies beside the old ones. Unique keys only after a violating-row count is zero | 1 |
| Panel signup writes Auth metadata `signup_source = 'lpa_panel'`. `handle_new_lpa_user` is unchanged | 1 |
| G5 through G12, the D5 columns, the bucket MIME list and `file_size_limit`, and the `workshop_documents` insert trigger | 1, unless a change removes or narrows a policy the old app uses |
| G1. Replace `monthly_reports_all_admin` and `report_revisions_all_admin` with select | 2 |
| G2. Remove `workshops_update_admin` and `facilities_update_admin` | 2 |
| G3. Admin `SELECT` on `workshops` and `workshop_documents` only when a submitted report exists | 2 |
| Close `item_reviews_insert_admin` | 2 |
| Remove admin DELETE on `workshops`, `workshop_documents`, and `facilities` | 2 |
| `handle_new_lpa_user` creates `lpa.trainers` and the trainer role only when `signup_source = 'lpa_panel'` (V-05) | 2 |
| G4, if the old app still reads `agreement_rates` or `agreements` | 2. Otherwise it may land when the owner confirms the old app does not read those tables |
| On-request erasure of one person | Owner SQL procedure. Not phase 1 and not an admin grant |

## Objects outside v1

| Object | Why it is outside | v1 behaviour |
| --- | --- | --- |
| `agreements`, `agreement_rates` | BR-OD08 and BR-OD03. The rate screen is forbidden | No client query. G4 and G12 |
| `settlement_items`, `settlement_item_versions` | Accept, return, and stored amounts. Guards and `settlement_item_versions_validate` encode that workflow | No insert and no select from the app |
| `item_reviews` | An admin decision on an item. FR-12 forbids accept | No insert. Phase 2 closes `item_reviews_insert_admin` (V-01). Superseded 2026-12-14 (step 07, V-01): closing that policy with no phase |
| `corrections` | BR-OD05. UX A15 keeps corrections outside the panel | No insert, including by the trainer, despite `corrections_insert_own` |
| `export_batches`, `export_batch_items` | Settlement batch with stored totals. The PRD file is generated on click | No insert. Triggers already block update and delete |
| `trainers.billing` | Name and type suggest payment data. The profile must not show it | No read and no write |
| `foundation_hours`, `own_compensation` | A second hours field and a free-text compensation field | No read and no write |
| `activation_status` values `pending` and `inactive` | BR-OD01 and BR-OD02 | No UI writes them |
| Accounting role | INV-9 | The enum has no such value. Do not add one |

`export_batches` columns include grosz totals. v1 exports must not add a rate column to copy those totals into a workbook. The fee cell comes from G12 or from the unavailable label.

## RLS and triggers the epics must read

Before E01 codes signup, read `handle_new_lpa_user`, `sync_trainer_email_from_auth`, and `trainers_guard_profile_only`. Phase 1 sends `signup_source = 'lpa_panel'` and does not change the trigger. Phase 2 creates a trainer only when that flag is present. A signup without the flag, including the `backup` user, creates no trainer. pgTAP covers that case (V-05). Roles are never read from metadata (D4).

Before E02 codes facility save, read `facilities_guard_owner`.

Before E03 codes workshops and submit, read `workshops_guard_state`, `workshops_guard_confirmation_status`, `workshops_guard_trainer_and_facility`, `workshops_guard_version`, `workshops_apply_historical`, `workshop_documents_set_trainer`, `sync_workshop_confirmation_on_documents`, `monthly_reports_guard_trainer`, `report_revisions_guard_trainer`, and `in_submit_ctx`.

`is_admin` must match `user_roles`. The app routing check and the policies call the same fact, by reading the table on each query (D4). Do not copy the role into a JWT custom claim. A user who holds both roles is an admin for `is_admin` and a trainer for their own rows. Admin policies still must not grant an update or an accept.

v1 code does not call `corrections_guard_admin`, `corrections_guard_trainer`, `export_batches_set_created_by`, `export_tables_block_mutation`, `item_reviews_set_actor`, `settlement_item_versions_set_delta`, `settlement_item_versions_validate`, `settlement_items_guard_admin`, `settlement_items_guard_trainer`, or `settlement_items_sync_workshop_on_return`.

## Pull checklist

The owner runs this on a machine that already has database access. This repository does not gain a connection string.

1. Pull or dump schema `lpa` only into `supabase/migrations/<timestamp>_lpa_baseline.sql`.
2. Confirm the file has no `core` and no `speakers`.
3. Record, in the epic that needs them, the real check lists for `status`, `kind`, `state`, and `confirmation_status`.
4. Record whether the unique keys in G6 and G7 already exist.
5. Record whether `billing` is empty of company fields, without copying values into git.
6. Record whether any `final_reporting_month` is non-null. Counts only, no personal data.
7. Confirm the pull matches AD-19: `lpa` is exposed to the panel keys, and `core` and `speakers` are not. That exposure was accepted on 2026-12-14 (step 04).
8. Leave Storage for the separate G11 migration.

After that pull, epic designs may quote the function bodies. They still do not drop tables.
