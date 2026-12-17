---
id: 23
type: story
title: "Remaining prototype visual parity"
parent: epic-panel-lpa-v3
covers: [FR-124, FR-127, NFR-08]
invariants: []
context: [_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/ux-validation-integration-2026-12-17.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md, docs/engineering/implementation/autonomous-decisions.md]
after: [22]
refined: false
hitl: false
risk: medium
---

# Remaining prototype visual parity

## User path

An administrator opens Przegląd, Macierz, Trenerzy, and Eksport raportów and sees the same hub type and cards as the trainer lists. Command menu search finds „Eksport raportów”. Breadcrumbs are 13 px tertiary. Check-mail, signup, and forgot-password links use the auth-gate class. Primary pills that still use the shared class are 32 px.

## Rewrite vs stabilize

**Rewrite.** Apply the prototype’s hub chrome to the admin screens listed below. Add the Eksport entry to `admin-command-menu.tsx`. Set `primaryActionPillClassName` to the 32 px hub pill. Restyle `panel-breadcrumb.tsx`. Point check-mail, signup, and forgot-password links at `AUTH_GATE_NAV_LINK_CLASS`.

**Stabilize.** W3 / FR-127 display names stay (`displayName`, not the prototype’s company-name-only cells). Do not delete `trainer-admin-display-name`. Do not copy `login-panel-bez-logo.png` or any PNG over 400 KB. Do not mount SCR-22. Do not set either hide flag to true. `panel-rail-header.tsx` on `b2bcb0c` is an unused stub (`Panel LPA`, never imported). Do not add it and do not render a second rail title. The brand mark already in the rail is the header. If the owner later asks for that stub, it is a separate change.

## File boundaries

- `features/admin/components/admin-overview-panel.tsx`
- `features/admin/components/admin-month-select.tsx`
- `features/admin/components/admin-matrix-list.tsx` (chrome only; keep display names)
- `features/admin/components/admin-trainers-list.tsx` (chrome only; keep display names)
- `features/admin/components/admin-export-panel.tsx` (layout only)
- `features/admin/components/admin-command-menu.tsx`
- `lib/ui/focus-ring.ts` (`primaryActionPillClassName` only)
- `features/account/components/panel-breadcrumb.tsx`
- `features/account/components/check-mail-panel.tsx`
- `lib/ui/components/ui/signup-page.tsx`
- `lib/ui/components/ui/forgot-password-page.tsx`

Do not edit `auth-split-shell.tsx` image paths. Login already uses the auth-gate class and the WebP plate.

## Requirements

- **REQ-23-01:** Admin overview shall use the hub page title, body text, and card surface. Counts stay szkic, złożony, and brak.
- **REQ-23-02:** The admin month control shall use the hub filter pill.
- **REQ-23-03:** The admin command menu shall include „Eksport raportów” linking to `/admin/export` with the current month query.
- **REQ-23-04:** Matrix and trainers name cells shall keep the W3 display name. Contract trainers stay on the personal name.
- **REQ-23-05:** `primaryActionPillClassName` shall be a 32 px pill (`h-8`), matching `TRAINER_HUB_BUTTON_BASE_CLASS`.
- **REQ-23-06:** Breadcrumb links shall be 13 px tertiary without an underline.
- **REQ-23-07:** Check-mail, signup, and forgot-password links shall use `AUTH_GATE_NAV_LINK_CLASS`.
- **REQ-23-08:** The story shall not add a PNG, shall not mount `PanelRailHeader`, and shall not mount a month-picker.

## Acceptance criteria

- Given the admin command menu, when the administrator searches Eksport, then „Eksport raportów” is a result.
- Given a contract trainer on the matrix, when the row renders, then the cell is the personal name, not a wiped company column.
- Given check-mail, signup, and forgot-password, when the secondary link renders, then it uses the auth-gate class.
- Given the repo image diff, when the story ends, then no new file is a PNG over 400 KB.

## Tests required

- Component or e2e: command menu contains the Eksport entry.
- Unit: a contract display name is unchanged by the chrome edit (existing W3 test stays green).
- Visual check at 1280 for admin overview and at the auth gate for the three links.
- Risk is medium. No migration.

## Out of scope

Phone Menu (story 22). Archive and workshop delete. Enabling the calendar or the yellow header pill. Mounting `panel-rail-header.tsx`.
