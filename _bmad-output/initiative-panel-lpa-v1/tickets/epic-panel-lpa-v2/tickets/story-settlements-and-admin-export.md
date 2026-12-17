---
id: 17
type: story
title: "Settlements and admin export"
parent: epic-panel-lpa-v2
covers: [FR-123, FR-124, FR-127]
invariants: []
context: [_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v3-delta.md, _bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v3-delta.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md, docs/engineering/implementation/ui-design-arch-review.md]
after: [16]
refined: false
hitl: true
risk: high
---

# Settlements and admin export

## User path

A trainer opens Rozliczenia and sees only their own settlement lines, including amount and the rate stored on the current version. They cannot edit the lines. An administrator opens Eksport raportów and downloads the two existing whole-month workbooks for the selected month. The page body does not repeat the toolbar buttons. A contract trainer's name cell is the given name and family name. A trainer who opens `/admin/export` gets not-found. An admin-only session that opens `/settlements` is redirected to `/admin` by the trainer layout.

## Requirements

- **REQ-17-01:** The settlements page shall read items with the user-scoped client.
- **REQ-17-02:** The settlements query shall restrict `trainer_id` to the session user.
- **REQ-17-03:** The settlements page shall call the trainer route guard.
- **REQ-17-04:** The panel shall not insert or update settlement items from this hub.
- **REQ-17-05:** pgTAP `018_settlements_trainer_read.sql` shall prove trainer B cannot read trainer A's items.
- **REQ-17-06:** pgTAP `018_` shall prove trainer B cannot read versions of trainer A's items.
- **REQ-17-07:** `/admin/export` shall require an administrator.
- **REQ-17-08:** A non-admin shall receive not-found on `/admin/export`.
- **REQ-17-09:** The export page shall list the two existing whole-month workbooks.
- **REQ-17-10:** When `settlement_kind` is contract, export and admin list name cells shall use the trimmed given name and family name.
- **REQ-17-11:** When both names are empty, the contract fallback shall be „Profil bez danych rozliczeniowych”.

## Acceptance criteria

- Given trainer A and trainer B, when B opens Rozliczenia, then A's lines are absent.
- Given the same pair in pgTAP, when B selects from `settlement_items` and `settlement_item_versions`, then the result is empty.
- Given a trainer without admin, when they request `/admin/export`, then the response is not-found.
- Given an admin-only session, when they request `/settlements`, then the response redirects to `/admin`.
- Given a contract trainer with both names set, when an admin exports the month, then the name cell is those names and not the company name.
- Given Pulpit, when it renders, then it still shows no money total.

## Tests required

- pgTAP `018_` with two trainer sessions, not only `pg_policies` text. Policy-name checks may remain.
- Unit test for the name formatter. Fixtures use `@example.com` and no literal rates or currency amounts.
- Playwright: trainer on `/admin/export` is not-found; admin can open the export list; trainer can open `/settlements`.
- Risk is high. One full `bmad-code-review` on composer-2.5 with `{"fast":"false"}`. RLS and grant changes are not auto-fixed.

## Files likely touched

- `app/(trainer)/settlements/page.tsx`
- `features/settlements/**`
- `app/(admin)/admin/export/page.tsx`
- `features/admin/server/admin-export-map-row.ts`, `build-admin-summary-export.ts`, `build-trainer-matrix-row.ts`
- `features/admin/domain/admin-messages.ts` for the new fallback constant
- `supabase/tests/018_settlements_trainer_read.sql`
- `features/report/server/require-trainer-report-access.ts` only if the settlements page needs a shared guard

## Reuse

Reuse the branch Rozliczenia hub and the export page layout from `b2bcb0c`. Reuse the baseline RLS policies; do not add a weaker policy. Reuse PR #62 `018_` only as the catalog assertions, then add the two-session denial. Do not reuse the branch export formatter that always prints the company name.

## Dependency order

After story 16, because FR-127 reads `settlement_kind`. After story 14, because the routes and rail items exist. Before story 18.

## Risk

High. The read path shows rates that the rest of the trainer UI must not show. A missing filter plus the admin SELECT policy would leak other trainers' rows to an admin session. One review round, then Winston decides.

## Out of scope

Admin settlement editing, approvals, and billing screens (still phase 2). Notification feed. Live database apply.

## Notes

- Check beyond the criteria: the repository test uses a user client, not the service role.
- Findings AR-1, AR-10, AR-11, UX-10 (export half).
