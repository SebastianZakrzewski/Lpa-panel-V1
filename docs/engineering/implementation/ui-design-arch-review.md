# Architecture review — UI design branch

Reviewed: 2026-12-17. Reviewer role: Winston (`bmad-agent-architect`).

Compared [architecture-panel-lpa-v3-delta.md](../../../_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v3-delta.md) with read-only code at `origin/cursor/ui-design` `b2bcb0c`, and with integration `ca564ea` where the delta says a check was restored. PR #62 (`cursor/story-14-ui-design-integration`, `9314578`) was read as a reuse candidate. It is not merged.

Owner-approved 2026-12-17: W1–W7. Doc edits from this review are in the v3 architecture delta and the v3 PRD delta. This file does not sign off a merge.

Severity: **blocker** stops a story until the code matches the approved rule. **should** is required in the named story and is not a reason to drop the rule. **nit** can land in the same story without changing the rule.

## Settlements RLS

Baseline migration `20251214060000_lpa_baseline.sql` already enables RLS and defines:

| Policy | Command | Predicate |
| --- | --- | --- |
| `settlement_items_select_owner` | SELECT | `trainer_id = auth.uid()` |
| `settlement_item_versions_select_owner` | SELECT | EXISTS item with `si.trainer_id = auth.uid()` |
| `settlement_items_select_admin` and `settlement_items_all_admin` | SELECT / ALL | `lpa.is_admin()` |
| `settlement_item_versions_select_admin` and `settlement_item_versions_all_admin` | SELECT / ALL | `lpa.is_admin()` |

A trainer session can read only their own items and the versions of those items. An admin session can read every row. The branch adds no new settlement policy. `features/settlements/repositories/settlement-ledger-repository.ts` uses the user-scoped client and `.eq("trainer_id", trainerId)`.

Integration `ca564ea` has **no** pgTAP file that names these policies. The branch does not add one. PR #62 `018_settlements_trainer_read.sql` checks that the policy rows exist and that `qual` contains `auth.uid()`. It does not open two sessions and prove trainer B gets zero rows.

- **AR-1 should.** Story 17 adds `supabase/tests/018_settlements_trainer_read.sql` with a real denial: trainer B cannot SELECT trainer A's item or version. Policy-name assertions from PR #62 may be kept and are not sufficient alone.
- **AR-2 nit.** The repository loads every version for the trainer's items, then keeps `version === current_version` in memory. Volume is one trainer. An inner filter on the current version is enough if the query plan shows up in review. Not a launch blocker.

## Storage policies

`20251217010000_trainer_profile_settlement_avatar.sql` creates private bucket `lpa-profile-photos`, `file_size_limit` 2097152, `allowed_mime_types` jpeg, png, and webp. Four policies (`insert`, `select`, `update`, `delete`) require `(storage.foldername(name))[1] = auth.uid()::text` and role `authenticated`. No admin storage policy.

The upload key is `{userId}/avatar`. `userId` is the auth user id. Trainer rows use that same id (`trainers.id = auth.uid()`), so the prefix is the trainer id. That matches W4. The key is a fixed name, not a random uuid. Upsert replaces the object.

Signed URL TTL in `signedAvatarUrl` is `60 * 60` (3600 seconds).

- **AR-3 should.** `validateProfilePhoto` checks `file.type` and `file.size` only. The server then uploads that declared type. A client can label a non-image body as `image/jpeg`. W4 says the server enforces MIME. Story 16 sniffs the bytes and rejects a type outside jpeg/png/webp. Bucket config stays.
- **AR-4 nit.** Documented TTL is 3600 seconds, taken from the branch. Shorter TTL is an owner choice, not a defect.

## Trainer column grants

No column-level GRANT. `authenticated` has table-level UPDATE on `lpa.trainers`. `service_role` has full table rights (baseline). RLS:

- `trainers_update_own`: `id = auth.uid()`
- `trainers_update_admin`: `lpa.is_admin()`

`trainers_guard_profile_only` (replaced in `20251214120000_e01_company_profile.sql`) returns `NEW` immediately when `lpa.is_admin()`. It does not mention `billing_email`, `settlement_kind`, or `avatar_object_key`. A non-admin may change all three on their own row. An admin may change all three on any row.

The app test `e01-no-admin-trainer-write` only lists files that call `.from("trainers")`. It does not stop the admin RLS path.

- **AR-5 blocker.** W4: `avatar_object_key` is trainer-self only. The branch does not enforce that in the trigger. Story 16 adds a raise when an admin session changes `avatar_object_key`, plus a pgTAP assertion, and extends the app test so an admin module does not write the column.
- **AR-6 nit.** `billing_email` and `settlement_kind` stay admin-writable at the database. The product text does not forbid that. Default for story 16: leave those two columns as they are. Recorded as an open question for the owner.

## Server trust of client input

- **AR-7 blocker.** `save-workshop-draft-action.ts` on the branch sets `reportMonth` from `input.reportMonth` whenever `workshopId` is set. Integration `ca564ea` loads the row with `fetchWorkshopForTrainer` and calls `validateStoredReportMonthOnUpdate`. W1 says the server wins. Story 15 restores that check. PR #62 already contains the restore and may be reused if the tests still fail a tampered month.
- **AR-8 blocker.** `validateTrainerProfileInput` sets company name, NIP, and address to null when kind is not invoice. `writeOwnTrainerCompany` writes those nulls. The migration CHECK `trainers_settlement_contract_clears_company` requires the nulls. W3 forbids the wipe. Story 16 drops the CHECK and stops the action from clearing stored company columns on a contract save. PR #62 pgTAP `017_` already asserts the CHECK is absent. Reuse that assertion. Do not reuse the nulling action.
- **AR-9 should.** Avatar MIME, same as AR-3.

Insert month derivation on the branch calls `resolveWorkshopReportMonth`. Story 15 must match W2 (delivery-start month when that month is open, otherwise the newest open non-future month) and keep FR-25 Polish field errors. SCR-22 stays unmounted.

## Route guards

`proxy.ts` requires a session for `/reports`, `/settlements`, `/admin`, and the other trainer prefixes. It does not read roles.

| Route | Branch behavior |
| --- | --- |
| `/reports`, `/pulpit` | `guardTrainerMonthsPage`: anonymous → `/login`; signed-in non-trainer → `notFound` |
| `/settlements` | Page calls `requireSessionUser` only. Trainer layout redirects an admin-only session to `/admin` before the page. |
| `/admin/export` | `guardAdminRoute`: anonymous → `/login`; non-admin → `notFound`. Page hides the toolbar export buttons and lists the two files. |

- **AR-10 should.** Story 17 calls the trainer guard from the settlements page so the page does not depend only on the layout. Admin-only result stays the layout redirect to `/admin` (branch behavior). Trainer on `/admin/export` stays `notFound`.
- Doc fix applied in AD-105: the earlier “non-trainer gets not-found on `/settlements`” sentence does not match the branch.

## Admin export after W3

`companyNameForExport` and `ADMIN_BLANK_COMPANY` („Profil bez nazwy firmy”) do not read `settlement_kind`, `first_name`, or `last_name`.

- **AR-11 blocker.** Story 17 implements AD-108 / FR-127. Contract rows use trimmed given name and family name. Both empty → „Profil bez danych rozliczeniowych”. Invoice without a company name stays „Profil bez nazwy firmy”. No literal amounts in tests.

## Performance

See AR-2. Hub reads for workshops already existed on the spike. No new unbounded cross-trainer query was found in the settlements module. Admin export paging rules from E06 stay.

## Dependencies and assets

`package.json` matches integration `ca564ea`. No new runtime dependency.

Asset weight on the branch is the problem. Examples (bytes from `git ls-tree -l`):

| File | Bytes | Used |
| --- | --- | --- |
| `public/miesiace/grudzien.png` | 3714832 | Pulpit month hero |
| `public/images/pulpit/pulpit.png` | 2780845 | Pulpit banner |
| `public/images/login/login-panel-bez-logo.png` | 2139733 | Login art (`next/image`, `unoptimized`) |
| `public/images/pulpit/warsztat-window (2).png` | 2360827 | Pulpit window; name contains a space |
| `public/images/placowki/placowki1.webp` | 284730 | No TS/TSX reference found |
| `public/images/login/login.webp` | 2074396 | Not the login `src` |
| `public/images/login/login-mobile.png` | 2156218 | Not the login `src` |
| `public/images/pulpit/hero-grudzien.png` | 1666582 | No TS/TSX reference found |

- **AR-12 should.** Story 18 applies W5: WebP through `next/image`, each committed raster under 400 KB, delete unused files, rename the spaced window file. Do not copy the PNG bytes forward as the final assets. Login composition stays.

## What may be reused

| Source | Reuse |
| --- | --- |
| Branch shell, hubs, profile form labels, settlements UI, export page layout | Yes, for the story that owns that screen. UI copy and layout stay. |
| Integration PR #60 `fetchWorkshopForTrainer` + `validateStoredReportMonthOnUpdate` | Yes, story 15. Also present on PR #62. |
| PR #62 test `017_` (contract CHECK absent, bucket private, 2 MB, four storage policies) | Yes, as the start of story 16 pgTAP. Add the avatar-column admin denial. |
| PR #62 test `018_` | Only as the policy-catalog half of story 17. Add the two-trainer denial. |
| Branch profile action that nulls company fields | No. |
| Branch save that trusts client `reportMonth` on update | No. |
| Branch PNG set and the spaced filename | No, except as the visual source for the WebP encode. |

## Doc fixes made with this review

AD-102 through AD-108 statuses are owner-approved 2026-12-17. Path key, TTL, MIME sniff, column-grant facts, pgTAP ids `017_` and `018_`, route redirect versus not-found, and the W3 export fallback are written into the v3 delta. The duplicate `016_` settlements filename was wrong because `016_e08_11_county_seed.sql` exists.
