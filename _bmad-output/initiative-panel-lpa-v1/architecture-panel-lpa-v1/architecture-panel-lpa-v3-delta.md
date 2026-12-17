---
title: "Architecture delta — Panel LPA v3"
template: arch-spine
status: draft
created: 2026-12-17
updated: 2026-12-17
reviewed: 2026-12-17
sources:
  - ../prd-panel-lpa-v1/prd-panel-lpa-v3-delta.md
  - ../ux-system-panel-lpa-v1/EXPERIENCE.md
  - ../ux-system-panel-lpa-v1/DESIGN.md
  - origin/cursor/ui-design@b2bcb0c
companions:
  - architecture-panel-lpa-v1.md
  - architecture-panel-lpa-v2-delta.md
  - schema-map-panel-lpa-v1.md
---

# Architecture delta — Panel LPA v3

Change contract for the owner UI branch `cursor/ui-design`. Product rules are in [prd-panel-lpa-v3-delta.md](../prd-panel-lpa-v1/prd-panel-lpa-v3-delta.md). v1 and v2 spine rules not amended here stay binding.

**Review status.** Owner-approved 2026-12-17 for W1–W7. Architecture review against `origin/cursor/ui-design` at `b2bcb0c` is in [ui-design-arch-review.md](../../../docs/engineering/implementation/ui-design-arch-review.md). The integration tip review is [integration-arch-review-2026-12-17.md](../../../docs/engineering/implementation/integration-arch-review-2026-12-17.md) against `integration/panel-v1` at `3e7547f`. No agent applies a migration to a live database. The owner recorded on 2026-12-17 that production already has the migrations through `20251217010000_trainer_profile_settlement_avatar.sql` (the set numbered #16–#21, including that file). Do not apply them again. pgTAP ids: `017_trainer_profile_settlement_avatar.sql` and `018_settlements_trainer_read.sql` (W7). `016_e08_11_county_seed.sql` already occupies 016.

New decision ids: **AD-102** through **AD-109**. AD-109 amends assumption A-5. This delta does not sign off epic E09.

## Decision index

| ID | Name | Amends | Notes |
| --- | --- | --- | --- |
| AD-102 | Trainer profile columns and avatar bucket | AD-91 (additive) | `billing_email`, `settlement_kind`, `avatar_object_key` |
| AD-103 | Private profile photos storage | — | `lpa-profile-photos`, owner-only policies |
| AD-104 | Trainer settlements read model | C4 / BR-OD12 | SELECT own items + versions via RLS |
| AD-105 | Protected routes v3 | AD-24, AD-97 | `/settlements`, `/admin/export`, `/reports` |
| AD-106 | Report month on update (server trust) | AD-92 | Restore `fetchWorkshopForTrainer` + `validateStoredReportMonthOnUpdate` |
| AD-107 | Insert report month without picker | AD-92 | Server derivation; FR-25 unchanged |
| AD-108 | Contract settlement display names | export/list formatters | W3 / FR-127 |
| AD-109 | Trainer facility archive | A-5 | FR-128. Sets `archived_at`. Does not delete the row |

## AD-102 — Trainer profile columns and settlement kind

- **Status:** Owner-approved 2026-12-17 (W3, W4)
- **Binds:** E01, story 16
- **Rule:** Add to `lpa.trainers`: `billing_email text`, `settlement_kind text` with `CHECK (settlement_kind IS NULL OR settlement_kind IN ('invoice','contract'))`, `avatar_object_key text` (nullable, max length 512). Invoice kind requires non-empty `company_name`, `company_tax_id`, `company_address`. Contract kind does **not** null company columns. Drop `trainers_settlement_contract_clears_company` from the prototype migration. The profile action must not write nulls into stored company columns when kind is `contract` (the branch action does this today; story 16 removes that write). `company_phone` from AD-91 remains the contact phone field.
- **Column grants (reviewed at `b2bcb0c`):** there is no column-level GRANT. `authenticated` has table UPDATE. RLS `trainers_update_own` allows `id = auth.uid()`. RLS `trainers_update_admin` allows `lpa.is_admin()`. `trainers_guard_profile_only` returns immediately for admins, so an admin can change `billing_email`, `settlement_kind`, and `avatar_object_key` on any row. A non-admin can change those three columns on their own row. **W4 requires a trigger exception:** if `lpa.is_admin()` and `avatar_object_key` changes, the trigger raises. `billing_email` and `settlement_kind` stay admin-writable unless the owner says otherwise (open question in the readiness check; default is unchanged).
- **Why:** Branch profile UI; billing email separate from login email.

## AD-103 — Private profile photos

- **Status:** Owner-approved 2026-12-17 (W4)
- **Binds:** E01, storage, story 16
- **Rule:** Bucket `lpa-profile-photos`: `public = false`, `file_size_limit` 2097152 (2 MB), `allowed_mime_types` `image/jpeg`, `image/png`, `image/webp`. Object key is `{trainerId}/avatar` where `trainerId` is `lpa.trainers.id` and that id equals `auth.uid()`. Storage policies keep `(storage.foldername(name))[1] = auth.uid()::text` for INSERT, SELECT, UPDATE, and DELETE, role `authenticated` only. The server action checks size and MIME. It must not trust the browser `File.type` alone: reject a body whose sniffed type is outside jpeg/png/webp (same idea as the workshop byte sniff). Display uses `createSignedUrl` with TTL **3600 seconds** (the branch value). Do not publish a public object URL. Upload and `avatar_object_key` update are **trainer-self only**. Extend `e01-no-admin-trainer-write`. Do not grant admin UPDATE on `avatar_object_key`.
- **Why:** INV-1 and trainer isolation; no public URLs for faces.

## AD-104 — Trainer settlements read model

- **Status:** Owner-approved 2026-12-17
- **Binds:** E03, settlements feature module, story 17
- **Prevents:** service-role leakage of other trainers' rates
- **Rule:** Reuse baseline RLS already present in `20251214060000_lpa_baseline.sql`: `settlement_items_select_owner` (`trainer_id = auth.uid()`), `settlement_item_versions_select_owner` (EXISTS item with `trainer_id = auth.uid()`). Admin policies `settlement_items_select_admin`, `settlement_items_all_admin`, and the matching version policies allow `lpa.is_admin()` to read every row. The panel module `features/settlements/` reads with the user-scoped client only, filters `trainer_id` to the session, and keeps the current version. No INSERT/UPDATE from the panel at launch. The repository must not rely on the admin policies.
- **pgTAP required:** `supabase/tests/018_settlements_trainer_read.sql`. Assert the owner policy names and predicates, and assert that trainer B's session cannot SELECT trainer A's item or version rows. A policy-name check alone does not meet this rule. Story 17 delivers the test. Integration at `ca564ea` has no settlement pgTAP file.
- **Why:** FR-123. Baseline already had owner SELECT policies. The branch adds no new settlement policy.

## AD-105 — Protected routes

- **Status:** Owner-approved 2026-12-17
- **Binds:** `proxy.ts`, trainer layout, admin guard, stories 14 and 17
- **Rule:** `proxy.ts` on the branch treats `/company`, `/months`, `/reports`, `/facilities`, `/settlements`, `/pulpit`, and `/admin` as signed-in pages. Anonymous users go to `/login`. Role checks are not in the proxy. The trainer layout redirects an admin-only session to `/admin` (facility routes stay the existing exception) and redirects a session with neither role to `/login`. `/reports` and `/pulpit` call `guardTrainerMonthsPage` (`notFound` when the session is signed in and is not a trainer). `/settlements` on the branch calls only `requireSessionUser` and relies on the layout redirect. Story 17 makes `/settlements` call the same trainer guard. `/admin/export` calls `guardAdminRoute`: a trainer without admin receives not-found; anonymous users go to `/login`. Dual-role users keep the existing trainer home (Pulpit).
- **Why:** Branch routes fail closed. The admin-on-`/settlements` result is a redirect to `/admin`, not not-found.

## AD-106 — Server-owned report month on update

- **Status:** Owner-approved 2026-12-17 (W1)
- **Binds:** E03, story 15
- **Rule:** On workshop update, load `report_month` with `fetchWorkshopForTrainer` and reject client attempts to change month via `validateStoredReportMonthOnUpdate`. AD-92, INV-11, FR-61 unchanged. UI does not expose month move. The branch at `b2bcb0c` uses the client `reportMonth` when `workshopId` is set. That write is not adopted. Restore the integration (PR #60) check.
- **Why:** PR #60 hardening; invisible to user so branch UX stands.

## AD-107 — Server-derived report month on insert without picker

- **Status:** Owner-approved 2026-12-17 (W2)
- **Binds:** E03, story 15
- **Rule:** On insert from entries (2)/(3), server sets `report_month` to `date_trunc(month, delivery_start)` when that month is an open obligation month, otherwise the newest open non-future obligation month. FR-25 validation on save with Polish messages. SCR-22 is not mounted.
- **Why:** Owner prototype removes the picker; obligation logic stays server-side.

## AD-108 — Contract trainer naming in admin read paths

- **Status:** Owner-approved 2026-12-17 (W3)
- **Binds:** E06 exports and lists, story 17
- **Rule:** When `settlement_kind = 'contract'`, display trimmed `first_name` and `last_name` in trainer name cells. If both are empty, the fallback label is „Profil bez danych rozliczeniowych”. Otherwise keep the company name, with „Profil bez nazwy firmy” when that name is empty. The branch export still uses only the company name. Story 17 changes the formatter. Do not put literal rates or amounts in tests.

## AD-109 — Trainer facility archive (amends A-5)

- **Status:** Recorded 2026-12-17 from the owner commits `1a1cf80`..`3e7547f` on `integration/panel-v1`. Story 20 hardens the path. This paragraph is not an epic sign-off and is not a new live-database instruction.
- **Binds:** E02, E09 story 20
- **Amends:** Assumption A-5 in the v1 spine. A-5 said v1 does not set `archived_at`. The panel now does, for the signed-in trainer's own facility only.
- **Rule:** `archiveFacilityAction` runs only with a user-scoped Supabase client. It requires a session, a trainer role, and a facility id that parses as a UUID. The repository update sets `archived_at` only where `id` matches, `owner_trainer_id` equals the session user, and `archived_at` is still null. Zero updated rows is a failure (`Nie znaleziono.`), not success. RLS `facilities_update_owner` stays the database boundary (`owner_trainer_id = auth.uid()`). An admin session does not archive through this action. The active trainer and admin lists keep `.is("archived_at", null)`. Past workshop rows keep their facility reference. The UI asks for confirmation before the action, because the panel has no restore control in E09. A failed action shows the Polish form error on the list. There is no month-picker and no change to `report_month` (W1, W2, INV-11).
- **Tests:** Integration or pgTAP: trainer B cannot set trainer A's `archived_at`. Unit or integration: a miss or a second archive returns not-found. E2E: confirm, then the row leaves `/facilities`; cancel leaves the row; a forced failure shows the error.
- **Why:** The trash control on Placówki already calls this action. A-5 as written no longer matches the code.

## Schema map amendments

| Table / object | v1 map | v3 |
| --- | --- | --- |
| `lpa.trainers` | company fields, `company_phone`, `first_name`, `last_name` | + `billing_email`, `settlement_kind`, `avatar_object_key` |
| `storage.buckets` | workshop docs only in app | + `lpa-profile-photos` |
| `lpa.settlement_items` | no v1 read | trainer SELECT own rows only |
| `lpa.settlement_item_versions` | no v1 read | trainer SELECT versions for own items |
| `lpa.facilities.archived_at` | v1 lists nulls and does not set the column (A-5) | Trainer-owned update sets the timestamp (AD-109). Lists still filter nulls |

## Module placement

| Module | Responsibility |
| --- | --- |
| `features/settlements/` | Rozliczenia hub, ledger domain, settlement repository |
| `features/account/` | Profile extended fields, avatar upload action |
| `features/report/` | Report month insert/update rules (W1, W2) |
| `app/(admin)/admin/export/` | Admin export list page |
| `app/(trainer)/settlements/` | Trainer page shell |

## Quality gates (stories 14–18)

- pgTAP: avatar bucket policies and MIME/size; trainer column CHECKs; contract constraint absent; `avatar_object_key` not writable by an admin session; settlements RLS so trainer B cannot read trainer A (files `017_` and `018_`).
- Unit: report month validation, settlement ledger formatting (no literal rates in tests — use fixtures), profile photo sniff, contract save keeps company columns.
- Integration: save workshop rejects a client month change.
- E2E: `/settlements` and `/admin/export` role guards; add-workshop without a picker; design screenshot check against the branch.
- Extend `e01-no-admin-trainer-write` for the avatar column (W4).

## Operational

- **W4:** Bucket, path prefix, 2 MB, jpeg/png/webp, signed URL TTL 3600 seconds, trainer-self avatar column. See AD-103.
- **W5:** Hero and hub images: WebP via `next/image`, each committed file under 400 KB, drop unused files, no spaces in filenames. The branch still has multi-megabyte PNGs and `warsztat-window (2).png`. Story 18 applies W5. `package.json` is unchanged versus `integration/panel-v1` at `ca564ea`.
- **W6:** The workshop calendar uses locale `pl-PL`. The week starts on Monday. Month and weekday labels are Polish. The branch `Calendar` does not pass a locale and still renders English „Today” and „Date”. Story 15 applies W6.
- **W7:** The owner recorded on 2026-12-17 that production already has migrations #16–#21, including `20251217010000_trainer_profile_settlement_avatar.sql`. Do not apply that file again. Later migrations still wait for an explicit owner go before a live apply. Local and CI keep the versioned files. pgTAP stays `017_` and `018_`. Do not use `016_` (county seed).