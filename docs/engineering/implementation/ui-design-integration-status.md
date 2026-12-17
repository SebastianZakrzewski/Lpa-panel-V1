# UI design on integration/panel-v1

Status date: 2026-12-17. Writer: owner session on the integration working tree. This note is for LPA Delivery. It is not a story sign-off and it does not approve a merge to `main`.

## Branch

- Checked-out branch: `integration/panel-v1`.
- Committed tip matches `origin/integration/panel-v1` at `d170587` (Story 18: design application and assets, #68).
- Prototype reference: `cursor/ui-design` at `b2bcb0c`. Do not merge that branch verbatim.
- Stories 14–18 are already on this tip: #64 shell, #65 report path, #66 profile, #67 settlements and admin export, #68 assets. The change-request line “implement story 14, then 15…” is finished for those merges.
- The working tree below is **uncommitted**. Delivery must not treat it as a merged story, must not push it, and must not start a duplicate of stories 14–18.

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

## Working tree (owner session, uncommitted)

Brought the trainer facility surfaces closer to `cursor/ui-design` without dropping W1–W7.

| Change | Files | Notes |
| --- | --- | --- |
| Placówki list uses the hub chrome | `features/facilities/components/facility-list.tsx`, `facility-list-filters.tsx`, `facility-messages.ts`, `app/(trainer)/layout.tsx` | Promo banner uses `/images/pulpit/placowki-window.webp`. Filters are hub pills. Exact path `/facilities` uses the hub main column. |
| Facility form replaced from `cursor/ui-design` | `features/facilities/components/facility-form.tsx` | Hub title, single column, hub dropdowns for kind / voivodeship / county, 32 px save bar. Save action is unchanged. Focus for kind and voivodeship targets the dropdown buttons, not a native `select`. |
| Tests for that form | `tests/unit/facility-form-*.test.tsx`, `e2e/facility-form-v2-filters.spec.ts`, `e2e/facilities-trainer-mobile.spec.ts`, `e2e/facilities-admin.spec.ts` | Unit tests pass. E2E now opens the hub dropdown instead of `select[name="kind"]`. |
| Calendar hidden | `features/report/components/moje-warsztaty-hub.tsx` | `SHOW_MOJE_WARSZTATY_CALENDAR = false`. List, year filter, and facility filter stay. Set the flag to `true` to show it again. |
| Yellow “+ Dodaj warsztat” hidden | `features/report/components/add-workshop-header-button.tsx` | `SHOW_ADD_WORKSHOP_HEADER_BUTTON = false`. The control still uses the old 44 px `primaryActionPillClassName`. Hub secondary actions (empty list, month tiles, report editor) stay. |
| Hub banner sentences differ | `report-messages.ts`, `facility-messages.ts`, Pulpit, Raporty, Moje warsztaty, Placówki | Owner 2026-12-17. The shared slogan is retired. Rozliczenia already had its own line. |

Unit tests run for the facility list link, Story 18 raster check, and the three facility-form unit files. They passed in that session. Full quality gates were not run. E2E was not run.

## Still not the same as `cursor/ui-design`

| Gap | Where |
| --- | --- |
| Primary pill is still 44 px (`min-h-11`) | `lib/ui/focus-ring.ts`. On `b2bcb0c` it is 32 px. Re-enabling “+ Dodaj warsztat” brings the old yellow pill back until this class changes. |
| Breadcrumbs | `features/account/components/panel-breadcrumb.tsx` is `text-sm` and underlined. The prototype uses 13 px tertiary. |
| Check-mail links | `features/account/components/check-mail-panel.tsx` uses `underline`, not the auth-gate link class. |
| Rail header helper | `features/account/components/panel-rail-header.tsx` exists only on `cursor/ui-design`. |
| List-filter keyboard e2e | `e2e/facility-form-v2-filters.spec.ts` still looks for `select[name="voivodeship"]` and the old filter-row class. The list now uses hub pills. `input[name="q"]` still exists. |
| `DESIGN.md` asset sentences | Amendment 2026-12-17 describes the new chrome (Inter, 256 px rail, 32 px pills, photo banners). The image rows still describe `b2bcb0c` PNG bytes and `login-panel-bez-logo.png`. This branch already serves WebP, including `login-panel-bez-logo.webp`. |

Claude Console is the chrome reference in code comments and in the 2026-12-17 branding audit. `DESIGN.md` records the measurements and does not name Claude. Panel copy and the yellow brand stay Life Plan Academy.

## What Delivery should do next

1. Leave stories 14–18 `done` on this tip. Do not open another implementation of them.
2. Do not merge `cursor/ui-design` into `integration/panel-v1`.
3. Ask the owner whether to commit the working tree above before any new story branch is cut from this checkout. A new story branch taken from a dirty tree will carry these edits.
4. Owner choices still open: show the calendar again; restyle `primaryActionPillClassName` to 32 px before showing “+ Dodaj warsztat”; align breadcrumbs and check-mail links; fix the list-filter keyboard e2e; refresh the `DESIGN.md` image rows to the WebP paths. Hub taglines are no longer an open choice.
