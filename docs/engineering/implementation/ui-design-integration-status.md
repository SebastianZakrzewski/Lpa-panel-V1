# UI design on integration/panel-v1

Status date: 2026-12-17. Writer: owner session, corrected the same day after `8549514` and `3e7547f` were pushed. This note is for LPA Delivery. It is not a story sign-off and it does not approve a merge to `main`.

## Branch

- Checked-out branch: `integration/panel-v1`.
- Pushed through `3e7547f`. The four commits above `d170587` are `1a1cf80`, `fad56d2`, `8549514`, and `3e7547f`. None of them are local-only.
- Prototype reference: `cursor/ui-design` at `b2bcb0c`. Do not merge that branch verbatim.
- Stories 14–18 are already merged: #64 shell, #65 report path, #66 profile, #67 settlements and admin export, #68 assets. Do not start them again.
- The next draft is epic E09 (stories 19–23) in `_bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-lpa-v3/`. `refined` stays false. Readiness is CONDITIONAL in `_bmad-output/change-requests/2026-12-17-integration-e09/readiness-check.md`.

## Rules that stay (do not revert to the prototype)

Owner-approved W1–W7 in the v3 architecture delta. The prototype at `b2bcb0c` does not satisfy them.

| Rule | On this branch |
| --- | --- |
| W1 | Server keeps the stored workshop `report_month` on update. |
| W2 | No month-picker. Insert month is chosen on the server. `month-picker-dialog.tsx` exists only on `cursor/ui-design`. |
| W3 | Saving a contract settlement does not null stored company name, NIP, or address. Admin name cells keep the personal name for a contract trainer. |
| W4 | Avatar MIME is sniffed. An admin session must not change `avatar_object_key`. |
| W5 | Hub and login rasters are WebP, under 400 KB, no spaces in names. Phone images use the stored file. |
| W6 | Polish calendar chrome exists in code. The Moje warsztaty calendar section is hidden (`SHOW_MOJE_WARSZTATY_CALENDAR = false`). |
| W7 | Settlements page uses the trainer guard. Export names follow the contract vs invoice rule. pgTAP files are `017_` and `018_`, not a second `015_` / `016_`. |

The owner recorded on 2026-12-17 that production already has migrations #16–#21, including `20251217010000_trainer_profile_settlement_avatar.sql`. Do not apply that file again. A later migration still waits for an explicit owner go before a live apply.

## Pushed in `1a1cf80` through `3e7547f`

| Change | Notes |
| --- | --- |
| Banner sentences | One task sentence per hub. Shared slogan retired. Recorded in `DESIGN.md`. |
| Placówki hub and form | Banner, hub filters, form dropdowns, 32 px save bar. |
| Calendar hidden | `SHOW_MOJE_WARSZTATY_CALENDAR = false`. W6 is unchanged. |
| Yellow filter pill hidden | `SHOW_ADD_WORKSHOP_HEADER_BUTTON = false`. |
| List standard | 13 px rows, gray headers, muted status. In `fad56d2` and DESIGN.md. |
| Detail dialog | Hub chrome. Row click on workshops, Raporty, the month page, and Placówki. |
| Edytuj | Opens that workshop’s form (`editWorkshop`) with „Usuń warsztat”. Returns to the list the trainer came from. |
| Trash | Draft workshops on the three workshop lists. Placówki archives. No trash on a submitted workshop or on Rozliczenia. |
| Save | Facility save goes to `/facilities`. A leftover effect can still replace to the detail URL. Story 20 removes it. |
| Dates | A new workshop from a known month prefills that month’s first and last day. |
| Blocked submit | Grouped under each workshop, declaration under „Przed złożeniem”. |
| Phone menu | Profil and Wyloguj are Menu rows. Profil closes the sheet. The dual-role switch and the account identity are missing on that sheet. Story 22 restores them. |
| Phone photos | Banners, login plate, month hero, and Pulpit count art use the stored WebP (`unoptimized`). `images.qualities` includes 90. |

CI on `3e7547f` (Actions run `50075347142`) failed typecheck, lint, e2e, and build. Story 19 is that fix. See `docs/engineering/implementation/integration-arch-review-2026-12-17.md`.

## Still not the same as `cursor/ui-design`

| Gap | Where | Story |
| --- | --- | --- |
| Primary pill is still 44 px (`min-h-11`) | `lib/ui/focus-ring.ts`. Hub buttons are already 32 px. | 23 |
| Breadcrumbs | `panel-breadcrumb.tsx` is `text-sm` and underlined. The prototype uses 13 px tertiary. | 23 |
| Check-mail, signup, forgot-password links | Not `AUTH_GATE_NAV_LINK_CLASS`. Login already uses it. | 23 |
| Rail header helper | `panel-rail-header.tsx` exists only on `cursor/ui-design` and nothing imports it. Do not mount a second title. | 23, default unmounted |
| Admin chrome and „Eksport” in the command menu | Prototype hub cards and the menu entry. Keep W3 display names. | 23 |
| List-filter keyboard e2e | `e2e/facility-form-v2-filters.spec.ts` still looks for `select[name="voivodeship"]`. | 19 |
| `e08-12` pill height | Still asserts at least 44 px. | 19 |

The chrome reference in older notes is not named in DESIGN.md. Panel copy and the yellow brand stay Life Plan Academy.

## What Delivery should do next

1. Leave stories 14–18 `done`. Do not open another implementation of them.
2. Do not merge `cursor/ui-design` into `integration/panel-v1`.
3. Start from a clean tip at `3e7547f`. The four commits are pushed.
4. E09 is drafted and not signed off. Story 19 is the CI rewrite. Story 20 is risk high (AD-109).
