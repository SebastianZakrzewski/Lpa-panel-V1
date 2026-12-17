---
id: 22
type: story
title: "Shell, banners, mobile Menu, and WebP"
parent: epic-panel-lpa-v3
covers: [FR-125, NFR-08]
invariants: []
context: [_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/ux-validation-integration-2026-12-17.md]
after: [19]
refined: false
hitl: false
risk: low
---

# Shell, banners, mobile Menu, and WebP

## User path

A trainer walks Pulpit, Raporty, Moje warsztaty, Placówki, and Rozliczenia and reads a different banner sentence on each. Lists use the 13 px standard. An empty list centers the add button. A list with rows puts it on the banner. On a phone, Menu shows the account identity, Profil, Wyloguj, and, for a dual-role session, „Mój raport” and „Administracja”. Photos on the phone stay sharp.

## Rewrite vs stabilize

**Rewrite.** The `onNavigate` branch of `TrainerAccountMenu` currently returns a shorter menu. Replace that branch so it renders the same identity and the same role switch as the desktop popover, then closes the sheet. Do not add a second popover on the phone.

**Stabilize.** Banner sentences, list tokens, and add-button placement already match DESIGN.md. Keep them. Keep `SHOW_MOJE_WARSZTATY_CALENDAR` and `SHOW_ADD_WORKSHOP_HEADER_BUTTON` false. Keep mobile `unoptimized` WebP. Do not turn the calendar on. Do not mount the yellow header pill.

## File boundaries

- `features/account/components/trainer-account-menu.tsx`
- `features/account/components/trainer-shell.tsx` (only if the sheet must pass the account block through)
- `features/report/components/moje-warsztaty-hub.tsx` (flag test only)
- `features/report/components/add-workshop-header-button.tsx` (flag test only)
- `features/report/components/trainer-hub-promo-banner.tsx` and `pulpit-panel.tsx` and `lib/ui/components/ui/auth-split-shell.tsx` only if a phone image still requests a resized derivative
- Unit or component test for the mobile menu and the two flags
- e2e at 390 for the Menu rows

Do not restyle admin or auth links here (story 23).

## Requirements

- **REQ-22-01:** Each of the five hubs shall keep its own banner sentence from DESIGN.md.
- **REQ-22-02:** List headers shall stay 12 px gray. Body cells shall stay 13 px. Status shall stay muted text.
- **REQ-22-03:** An empty list shall center the add button. A non-empty list shall put it on the banner and shall not repeat it in the table.
- **REQ-22-04:** While `SHOW_MOJE_WARSZTATY_CALENDAR` is false, the calendar section shall not render.
- **REQ-22-05:** While `SHOW_ADD_WORKSHOP_HEADER_BUTTON` is false, the header add pill shall not render.
- **REQ-22-06:** The phone Menu shall show the account identity, Profil, and Wyloguj.
- **REQ-22-07:** IF the session has both roles, THEN the phone Menu shall show „Mój raport” and „Administracja”.
- **REQ-22-08:** Choosing a Menu row shall close the sheet.
- **REQ-22-09:** Phone banner, login plate, month hero, and Pulpit count art shall use the stored WebP (`unoptimized`).

## Acceptance criteria

- Given a dual-role trainer at 390 px, when they open Menu, then they see the account identity, „Mój raport”, and „Administracja”.
- Given a trainer-only session, when they open Menu, then those two switch rows are absent and Profil and Wyloguj remain.
- Given Moje warsztaty, when the flags are false, then the calendar block and the header add pill are absent.
- Given a phone viewport, when a hub banner loads, then the image URL is the stored WebP rather than a narrower optimizer derivative.

## Tests required

- Component or unit test: both flags false hide their sections; dual-role Menu contains the two labels; trainer-only Menu does not.
- Playwright at 390 px for the Menu.
- Risk is low. No migration.

## Out of scope

Setting either flag to true. Admin visual parity. Archive and workshop delete behavior.
