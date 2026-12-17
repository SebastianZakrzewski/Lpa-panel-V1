---
title: "Architecture delta — Panel LPA v3"
template: arch-spine
status: draft
created: 2026-12-17
updated: 2026-12-17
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

**Review status.** Draft for story 14. No migration is applied to live databases by agents. Migration `20251217010000_trainer_profile_settlement_avatar.sql` on the prototype branch is the reference shape; renumber pgTAP `015` duplicate before merge (W7).

New decision ids: **AD-102** through **AD-108**.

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

## AD-102 — Trainer profile columns and settlement kind

- **Status:** For owner review (W3, W4)
- **Binds:** E01, story 14
- **Rule:** Add to `lpa.trainers`: `billing_email text`, `settlement_kind text` with `CHECK (settlement_kind IS NULL OR settlement_kind IN ('invoice','contract'))`, `avatar_object_key text` (nullable, max length 512). Invoice kind requires non-empty `company_name`, `company_tax_id`, `company_address`. Contract kind does **not** force null company columns on update (drop or relax `trainers_settlement_contract_clears_company` from the prototype migration — W3). `company_phone` from AD-91 remains the contact phone field.
- **Why:** Branch profile UI; billing email separate from login email.

## AD-103 — Private profile photos

- **Status:** For owner review (W4, W5)
- **Binds:** E01, storage
- **Rule:** Bucket `lpa-profile-photos`: `public = false`, `file_size_limit` 2 MiB, `allowed_mime_types` jpeg/png/webp. Object path: `{auth.uid()}/{uuid}` or `{trainer_id}/…` consistent with policy `(storage.foldername(name))[1] = auth.uid()::text` (match prototype; document chosen shape in implementation). Trainer reads via **signed URL** from server action or route handler; `next/image` for display. Upload and `avatar_object_key` update are **trainer-self only**; extend `e01-no-admin-trainer-write` — never grant admin UPDATE on these columns.
- **Why:** INV-1 and trainer isolation; no public URLs for faces.

## AD-104 — Trainer settlements read model

- **Status:** For owner review
- **Binds:** E03, settlements feature module
- **Prevents:** service-role leakage of other trainers' rates
- **Rule:** Reuse baseline RLS: `settlement_items_select_owner` (`trainer_id = auth.uid()`), `settlement_item_versions_select_owner` (exists item owned by uid). App module `features/settlements/` reads via user-scoped Supabase client only; repository joins item to `current_version` amounts. No INSERT/UPDATE from panel at launch. Admin paths unchanged.
- **pgTAP required:** Assert policy names and owner read path; trainer B cannot read trainer A rows. Add `supabase/tests/016_settlements_trainer_read.sql` (or renumber — W7). Story 14 delivers tests.
- **Why:** FR-123; baseline already had owner SELECT policies.

## AD-105 — Protected routes

- **Status:** For owner review
- **Binds:** proxy / middleware, story 14
- **Rule:** Trainer-only prefixes include `/reports`, `/settlements`, `/months`, `/pulpit`, `/facilities`, `/company`. Administrator prefix `/admin/export` requires admin role; trainer receives not-found. Dual-role users follow existing home routing (Pulpit for trainer path).
- **Why:** Branch routes must fail closed like existing panel guards.

## AD-106 — Server-owned report month on update

- **Status:** For owner review (W1)
- **Binds:** E03, `save-workshop-draft-action`
- **Rule:** On workshop update, load `report_month` with `fetchWorkshopForTrainer` and reject client attempts to change month via `validateStoredReportMonthOnUpdate`. AD-92, INV-11, FR-61 unchanged. UI does not expose month move.
- **Why:** PR #60 hardening; invisible to user so branch UX stands.

## AD-107 — Server-derived report month on insert without picker

- **Status:** For owner review (W2)
- **Binds:** E03
- **Rule:** On insert from entries (2)/(3), server sets `report_month` to newest open non-future obligation month. If the trainer later sets `delivery_start` in another open month before first save completes, insert path may use `date_trunc(month, delivery_start)` when that month is open. FR-25 validation on save with Polish messages. SCR-22 not mounted.
- **Why:** Owner prototype removes picker; obligation logic stays server-side.

## AD-108 — Contract trainer naming in admin read paths

- **Status:** For owner review (W3)
- **Binds:** E06 exports/lists
- **Rule:** When `settlement_kind = 'contract'`, display `first_name` + `last_name` in trainer columns; else company name with existing „Profil bez nazwy firmy” fallback for invoice without name.

## Schema map amendments

| Table / object | v1 map | v3 |
| --- | --- | --- |
| `lpa.trainers` | company fields, `company_phone`, `first_name`, `last_name` | + `billing_email`, `settlement_kind`, `avatar_object_key` |
| `storage.buckets` | workshop docs only in app | + `lpa-profile-photos` |
| `lpa.settlement_items` | no v1 read | trainer SELECT own rows only |
| `lpa.settlement_item_versions` | no v1 read | trainer SELECT versions for own items |

## Module placement

| Module | Responsibility |
| --- | --- |
| `features/settlements/` | Rozliczenia hub, ledger domain, settlement repository |
| `features/account/` | Profile extended fields, avatar upload action |
| `features/report/` | Report month insert/update rules (W1, W2) |
| `app/(admin)/admin/export/` | Admin export list page |
| `app/(trainer)/settlements/` | Trainer page shell |

## Quality gates (story 14)

- pgTAP: avatar bucket policies; trainer columns CHECKs; settlements RLS owner read (W7 renumber).
- Unit: report month validation, settlement ledger formatting (no literal rates in tests — use fixtures).
- Integration: save workshop rejects client month tamper.
- E2E: `/settlements` and `/admin/export` role guards; add-workshop without picker (open months seed); design screenshot check vs branch baselines.
- Extend `e01-no-admin-trainer-write` for avatar column (W4).

## Operational

- **W6:** Calendar components use Polish locale (`pl-PL`) for month names and week layout.
- **W7:** Do not apply `20251217010000` on owner-listed live projects; rename duplicate `supabase/tests/015_trainer_profile_settlement.sql` to next free id before CI merge.
- **W5:** Hero and hub images: WebP via `next/image`, drop unused PNGs, no spaces in filenames, target under 400 KB per asset where feasible.