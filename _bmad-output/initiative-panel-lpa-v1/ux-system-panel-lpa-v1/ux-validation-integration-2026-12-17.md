---
title: UX validation — integration tip 2026-12-17
status: validation
created: 2026-12-17
updated: 2026-12-17
tip: integration/panel-v1@3e7547f
prototype: origin/cursor/ui-design@b2bcb0c
baseline: d170587
---

# UX validation — integration tip 2026-12-17

Sally checked `integration/panel-v1` at `3e7547f` against [DESIGN.md](DESIGN.md), [EXPERIENCE.md](EXPERIENCE.md), and `origin/cursor/ui-design` at `b2bcb0c`. The four commits above `d170587` are `1a1cf80`, `fad56d2`, `8549514`, and `3e7547f`. This note records what is on the tip, what is a regression, and what from the prototype is still a valid leftover. It does not sign off an epic.

W1–W7 stay. No month-picker. No heavy PNGs. No copy of prototype bytes that break W3 or W5.

## What the tip already matches

| Item | Evidence on `3e7547f` |
| --- | --- |
| Per-hub banner sentence | Pulpit: „Raport za ten miesiąc i to, co zostało do uzupełnienia.” Raporty: „Miesięczne obowiązki raportowe — wybierz miesiąc i złóż raport.” Moje warsztaty: „Lista warsztatów i szczegóły wpisów w wybranym roku.” Placówki: „Miejsca warsztatów. Uzupełnij dane przed złożeniem raportu.” Rozliczenia: „Kwoty netto naliczone i oczekujące na zatwierdzenie.” The shared slogan constant is deprecated. |
| 13 px list | `TRAINER_HUB_LIST_*`: 12 px gray headers, 13 px primary cell, 13 px muted other cells. Workshop lists, the Raporty month panel, Placówki, and the Rozliczenia table use that type. Status is gray text. |
| Add-button placement | Empty facility and workshop frames center the secondary button. When rows exist, the same control sits on the banner (`raporty-hub.tsx`, facility list, Moje warsztaty). |
| Detail dialogs | Row click opens `WorkshopDetailDialog` or `FacilityDetailDialog` with `TRAINER_HUB_DIALOG_*` (light overlay, 12 px panel, 17 px title, 13 px rows, 32 px pills). |
| `editWorkshop` | Edytuj builds `/reports?month=…&editWorkshop=…`. From Moje warsztaty, `returnTo=months` sends save and delete back to `#lista-warsztatow`. |
| Return after save | Facility submit calls `router.push("/facilities")`. A leftover effect in `facility-form.tsx` can still `router.replace` to `/facilities/{id}` when `pendingReplaceFacilityIdRef` is set. Story 20 removes that second hop. |
| Trash | `ListRowDeleteButton` on draft workshop rows (Moje warsztaty, Raporty month panel, month editor). Submitted rows omit it. Placówki calls `archiveFacilityAction`. Rozliczenia has no trash. |
| Sharp mobile WebP | Banner, login plate, month hero, and Pulpit count art use `unoptimized` on the phone path. Assets are WebP, including `login-panel-bez-logo.webp`. `images.qualities` includes 90. |
| Flags | `SHOW_MOJE_WARSZTATY_CALENDAR = false` in `moje-warsztaty-hub.tsx`. `SHOW_ADD_WORKSHOP_HEADER_BUTTON = false` in `add-workshop-header-button.tsx`. W6 is unchanged inside the calendar component. The yellow filter-row pill stays unmounted. |

## Regressions to fix

| ID | Finding | Story |
| --- | --- | --- |
| UX-I1 | Phone Menu (`TrainerAccountMenu` when `onNavigate` is set) renders only Profil and Wyloguj. The desktop popover still shows the account email and, for a dual-role session, „Mój raport” and „Administracja”. The sheet must show the same identity and the same switch. Choosing a row still closes the sheet. | 22 |
| UX-I2 | `FacilityDetailDialog` puts the name in an `h2`. The React Aria dialog has no accessible name (`DialogTitle` or `aria-labelledby`). `WorkshopDetailDialog` has the same shape. | 20 facility, 21 workshop |
| UX-I3 | Trash on Placówki, Moje warsztaty, and the Raporty month list refreshes only when `result.ok`. A failure leaves the row and shows nothing. The month editor does set `formError`. Every list needs the same visible Polish error. | 20, 21 |
| UX-I4 | Facility archive runs on the first trash click. It is not reversible in this epic. The control needs a confirmation dialog. Cancel does not call the action. | 20 |

## Prototype leftovers that stay valid

Compared with `b2bcb0c`. Do not merge that branch. Do not take changes that drop W3 display names or swap WebP for PNG.

| ID | Leftover | Keep | Drop |
| --- | --- | --- | --- |
| UX-I5 | Admin overview, month select, matrix, trainers, and export panel use hub type, cards, and the filter pill on the prototype. Integration still uses the older overview layout. | The visual tokens. | Prototype matrix and trainers cells that show `companyName` only. Integration `displayName` is W3 / FR-127. |
| UX-I6 | Admin command menu on the prototype includes „Eksport raportów” (`ADMIN_NAV_EXPORT` → `/admin/export`). Integration omits that entry. The rail item already exists. | The menu entry. | — |
| UX-I7 | `primaryActionPillClassName` is 32 px on the prototype and `min-h-11` on integration. Hub buttons are already 32 px. | Align the shared class to `h-8`. | Do not re-enable the yellow „+ Dodaj warsztat” filter pill. `e08-12` must stop asserting a 44 px pill. |
| UX-I8 | Breadcrumbs on the prototype are 13 px tertiary, no underline. Integration is `text-sm` and underlined. | The 13 px treatment. | — |
| UX-I9 | `check-mail`, signup, and forgot-password on the prototype use `AUTH_GATE_NAV_LINK_CLASS`. Login on integration already does. The other three still use underline or blue. | The auth-gate class on those three. | Prototype login art path `login-panel-bez-logo.png` and desktop `unoptimized` that would drop the WebP plate. |
| UX-I10 | `features/account/components/panel-rail-header.tsx` exists only on the prototype. Nothing imports it there. The live rail already has the brand mark. | Account for the file in story 23. | Do not mount a second „Panel LPA” heading unless the owner says so. Default: leave it unmounted. |

## Flags

Both flags stay `false` until the owner sets them. Story 22 documents them and tests that the calendar section and the header add pill are absent while the flag is false. Turning a flag on is out of E09.

## Out of scope

Audit items R-1–R-9. SCR-22 stays unmounted. No new slogan. No bottom tab bar.
