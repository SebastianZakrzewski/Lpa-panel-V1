---
id: 16
type: story
title: "Trainer profile path"
parent: epic-panel-lpa-v2
covers: [FR-03, FR-126]
invariants: []
context: [_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v3-delta.md, _bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v3-delta.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md, docs/engineering/implementation/autonomous-decisions.md, docs/engineering/implementation/ui-design-arch-review.md]
after: [15]
refined: false
hitl: true
risk: high
---

# Trainer profile path

## User path

A trainer opens Profil from the account menu. The form matches the branch: photo, Imię, Nazwisko, Telefon, E-mail rozliczeniowy, and the two settlement sentences. Invoice shows company name, NIP, and address. Contract does not require them and does not erase stored company columns. The photo is stored in the private bucket `lpa-profile-photos` under `{trainerId}/avatar`, at most 2 MB, jpeg, png, or webp. The trainer sees it through a signed URL that lasts 3600 seconds. An administrator cannot change `avatar_object_key`.

## Requirements

- **REQ-16-01:** The profile form shall use the branch labels in the PRD v3 copy table.
- **REQ-16-02:** The server shall require company name, NIP, and address when kind is invoice.
- **REQ-16-03:** The server shall not require company name, NIP, or address when kind is contract.
- **REQ-16-04:** The server shall not write nulls over stored company columns when kind is contract.
- **REQ-16-05:** The migration shall drop `trainers_settlement_contract_clears_company`.
- **REQ-16-06:** The bucket `lpa-profile-photos` shall be private, limited to 2 MB, and limited to jpeg, png, and webp.
- **REQ-16-07:** The object key prefix shall be the trainer id.
- **REQ-16-08:** The server shall reject a body whose sniffed type is outside jpeg, png, and webp.
- **REQ-16-09:** The panel shall display the photo with a signed URL of 3600 seconds.
- **REQ-16-10:** An admin session shall not update `avatar_object_key`.
- **REQ-16-11:** pgTAP for this migration shall be `017_trainer_profile_settlement_avatar.sql`.
- **REQ-16-12:** Agents shall not apply `20251217010000` to a live database.

## Acceptance criteria

- Given stored company columns and kind contract, when the trainer saves, then those columns stay unchanged.
- Given kind invoice and a blank NIP, when the trainer saves, then the field error is Polish and the row is unchanged.
- Given a non-image body labeled `image/jpeg`, when upload runs, then the server rejects it.
- Given an admin session, when it updates another trainer's `avatar_object_key`, then the database raises.
- Given the trainer's own photo, when the profile loads, then the image URL is a signed URL for `{trainerId}/avatar`.
- Given CI, when pgTAP runs, then file `017_` passes and no second `015_` profile test exists.

## Tests required

- pgTAP `017_`: columns, invoice CHECK, contract-clears CHECK absent, bucket private, 2 MB, four owner storage policies, admin cannot change `avatar_object_key`.
- Unit tests for the profile validator and the byte sniff. No real names, no `@` addresses other than `@example.com`, no amounts.
- Extend `e01-no-admin-trainer-write` so admin modules do not write `avatar_object_key`.
- Risk is high. One full `bmad-code-review` on composer-2.5 with `{"fast":"false"}`. Security and RLS changes are not auto-fixed. See `docs/engineering/process/implementation-workflow.md`.

## Files likely touched

- `supabase/migrations/20251217010000_trainer_profile_settlement_avatar.sql`
- `supabase/tests/017_trainer_profile_settlement_avatar.sql` (renumber; do not leave a second `015_`)
- `features/account/domain/company-profile.ts`, `profile-photo.ts`
- `features/account/actions/save-company-profile-action.ts`, `upload-trainer-avatar-action.ts`
- `features/account/repositories/trainer-profile-repository.ts`
- `features/account/components/company-profile-form.tsx`
- `lpa.trainers_guard_profile_only` in a new migration only if the approved file must not be edited in place after it has shipped; on a branch that has not merged, edit the reference migration before its first apply outside CI
- `lib/supabase/database.types.ts` generated, not hand-written

## Reuse

Reuse the branch form and the bucket SQL shape from `b2bcb0c`. Reuse PR #62 `017_` assertions that the contract-clears CHECK is absent. Do not reuse the branch action that nulls company fields. Do not reuse a pgTAP file numbered `015_` for this migration. `016_e08_11_county_seed.sql` stays 016.

## Dependency order

After story 15. Story 17 needs `settlement_kind` from this migration for export names. Do not apply the migration on a live project. W7: live apply only when the owner says so.

## Risk

High. Schema, storage policies, and a column guard. Wrong rules wipe company data or expose a photo. One review round, then Winston decides.

## Out of scope

Export name cells (story 17). WebP hub art (story 18). Changing whether an admin may update `billing_email` or `settlement_kind` (default: they may).

## Notes

- Check beyond the criteria: pgTAP as an admin role attempts the avatar column update and expects an exception.
- Findings AR-3, AR-5, AR-8, UX-6, UX-10 (profile half).
