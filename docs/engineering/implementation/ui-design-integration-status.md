# UI design on integration/panel-v1

Status date: 2026-12-17. Writer: owner session on the integration working tree. This note is for LPA Delivery. It is not a story sign-off and it does not approve a merge to `main`.

## Branch

- Checked-out branch: `integration/panel-v1`.
- Pushed through `fad56d2`. Local commit `8549514` is ahead of `origin` by one commit and is not pushed. Further owner edits after `8549514` are still uncommitted.
- Prototype reference: `cursor/ui-design` at `b2bcb0c`. Do not merge that branch verbatim.
- Stories 14–18 are already merged: #64 shell, #65 report path, #66 profile, #67 settlements and admin export, #68 assets. Do not start them again.
- A further owner session is **uncommitted** on this checkout (list standard, add-button placement, settlements type). Delivery must not treat that working tree as a merged story and must not start a new story branch from a dirty tree.

## Rules that stay (do not revert to the prototype)

Owner-approved W1–W7 in the v3 architecture delta. The prototype at `b2bcb0c` does not satisfy them.

| Rule | On this branch |
| --- | --- |
| W1 | Server keeps the stored workshop `report_month` on update. |
| W2 | No month-picker. Insert month is chosen on the server. `month-picker-dialog.tsx` exists only on `cursor/ui-design`. |
| W3 | Saving a contract settlement does not null stored company name, NIP, or address. |
| W4 | Avatar MIME is sniffed. An admin session must not change `avatar_object_key`. |
| W5 | Hub and login rasters are WebP, under 400 KB, no spaces in names. |
| W6 | Polish calendar chrome exists in code. The Moje warsztaty calendar section is hidden in the working tree (see below). |
| W7 | Settlements page uses the trainer guard. Export names follow the contract vs invoice rule. pgTAP files are `017_` and `018_`, not a second `015_` / `016_`. |

Do not apply migration `20251217010000_trainer_profile_settlement_avatar.sql` to a live database until the owner says so.

## Pushed in `1a1cf80`

| Change | Notes |
| --- | --- |
| Placówki hub and form | Banner, hub filters, form from `cursor/ui-design` (dropdowns, 32 px save bar). Save action unchanged. |
| Banner sentences | One task sentence per hub. Shared slogan retired. Recorded in `DESIGN.md`. |
| Calendar hidden | `SHOW_MOJE_WARSZTATY_CALENDAR = false`. Set it to `true` to show the section. W6 is unchanged. |
| Yellow filter pill hidden | `SHOW_ADD_WORKSHOP_HEADER_BUTTON = false` in `add-workshop-header-button.tsx`. |

## Local `8549514` (not pushed) plus uncommitted work after it

Recorded in DESIGN.md „Owner session — records, dialogs, and return”, the EXPERIENCE changelog, and the PRD v3 delta under FR-114.

| Change | Notes |
| --- | --- |
| List standard and Rozliczenia type | In `fad56d2` (pushed) and DESIGN.md. |
| Detail dialog | Hub chrome. Row click on workshops, Raporty, the month page, and Placówki. |
| Edytuj | Opens that workshop’s form (`editWorkshop`) with „Usuń warsztat”. Returns to the list the trainer came from. |
| Trash | Draft workshops on the three workshop lists. Placówki archives. No trash on a submitted workshop or on Rozliczenia. |
| Save | Facility save goes to `/facilities`. |
| Dates | A new workshop from a known month prefills that month’s first and last day. |
| Blocked submit | Grouped under each workshop, declaration under „Przed złożeniem”. |
| Phone menu | Profil and Wyloguj are Menu rows. Profil closes the sheet. |
| Phone photos | Banners, login plate, month hero, and Pulpit count art use the stored WebP (`unoptimized`). `images.qualities` includes 90. |

Full quality gates were not run on this session.

## Still not the same as `cursor/ui-design`

| Gap | Where |
| --- | --- |
| Primary pill is still 44 px (`min-h-11`) | `lib/ui/focus-ring.ts`. On `b2bcb0c` it is 32 px. Re-enabling “+ Dodaj warsztat” brings the old yellow pill back until this class changes. |
| Breadcrumbs | `features/account/components/panel-breadcrumb.tsx` is `text-sm` and underlined. The prototype uses 13 px tertiary. |
| Check-mail links | `features/account/components/check-mail-panel.tsx` uses `underline`, not the auth-gate link class. |
| Rail header helper | `features/account/components/panel-rail-header.tsx` exists only on `cursor/ui-design`. |
| List-filter keyboard e2e | `e2e/facility-form-v2-filters.spec.ts` still looks for `select[name="voivodeship"]` and the old filter-row class. The list now uses hub pills. `input[name="q"]` still exists. |
| `DESIGN.md` image rows | The list-standard section is current. The earlier image row still describes `b2bcb0c` PNG bytes and `login-panel-bez-logo.png`. This branch serves WebP, including `login-panel-bez-logo.webp`. |

Claude Console is the chrome reference in code comments and in the 2026-12-17 branding audit. `DESIGN.md` records the measurements and does not name Claude. Panel copy and the yellow brand stay Life Plan Academy.

## What Delivery should do next

1. Leave stories 14–18 `done` on this tip. Do not open another implementation of them.
2. Do not merge `cursor/ui-design` into `integration/panel-v1`.
3. Do not start a new story branch from this checkout until `8549514` is pushed and the uncommitted files are committed or stashed. A dirty tree will carry those edits.
4. Owner choices still open: show the Moje warsztaty calendar; align breadcrumbs and check-mail links; fix the list-filter keyboard e2e. Hub taglines, the list standard, dialogs, trash, save-return, and the month date range are decided.
