---
id: 1
type: story
title: "Wdrożenie design systemu"
parent: epic-design-system
covers: ["E07"]
context:
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/ux-system-panel-lpa-v1.md
refined: true
hitl: false
risk: medium
---

# Wdrożenie design systemu

## Description

Apply Panel LPA foundation tokens from DESIGN.md to `lib/ui/styles/theme.css`, wire Poppins, and replace hand-rolled UI in `app/` and `features/` with Untitled UI FREE components under `lib/ui`. Align layouts with v1 HTML mockups and add screenshot pairs for architect visual sign-off. No behaviour, route, data, or migration changes.

## Requirements

- **E07-REQ-01 — Foundation tokens:** Map every DESIGN.md color, typography, spacing, radius, and shadow token into `theme.css` as CSS variables and Tailwind aliases. Replace the default purple brand scale. Wire Poppins via `next/font/google`. WCAG AA contrast shall hold for semantic text/background pairs per DESIGN.md on-brand rules. A unit test shall verify AA contrast for main token pairs.
- **E07-REQ-02 — Base components:** Replace hand-rolled buttons, inputs, selects, tables, badges, banners, dialogs, and sheets in `app/` and `features/` with FREE components already in `lib/ui` (`lib/ui/components/base` and application companions). No PRO components and no new npm dependencies.
- **E07-REQ-03 — Mockup parity:** Match each of the ten HTML mockups under `ux-system-panel-lpa-v1/mockups/` for layout, hierarchy, spacing, and copy (logowanie, miesiace-trenera, raport-szkic, raport-szkic-mobile, raport-odczyt, placowka, placowki-listy, admin-przeglad, admin-trenerzy, macierz-administratora).
- **E07-REQ-04 — No behaviour drift:** No changes to behaviour, routes, data, server actions, repositories, RLS, or migrations. Existing tests stay green. E2E locators update only where the DOM changes; accessible names remain stable. Do not skip, loosen, or disable tests.
- **E07-REQ-05 — Screenshot pairs:** Add a Playwright screenshot script (npm script `screenshots`) that signs in via fixture helpers, captures each of the ten screens at 1280px and 390px into a gitignored folder, and renders mockup HTML at the same widths. PR shall list mockup-vs-implementation pairs in a table comment.

## Invariants & Boundaries

- Visual sign-off by architect before merge to `integration/panel-v1`.
- Repository remains source of truth for tokens (`DESIGN.md`); Linear is operational only.
- Non-goal: dark mode, PRO Untitled UI, `npx untitledui add`, or new dependencies.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E07-REQ-01 | DESIGN.md semantic pairs | Contrast ratio ≥ 4.5:1 for text-primary on bg-primary, on-brand text on brand fill, status pairs, link on white | Vitest unit |
| E07-REQ-02 | app/ and features/ screens | Controls use `@/components/base` (lib/ui) primitives, not raw `<button>` / hand-rolled field chrome | Code review + Playwright smoke |
| E07-REQ-03 | Ten mockups vs seeded UI | Layout, hierarchy, spacing, Polish copy match mockups | Screenshot diff table on PR |
| E07-REQ-04 | Full test suite on ephemeral Supabase | All gates green; stable roles and labels in E2E | prepush-gate |
| E07-REQ-05 | `npm run screenshots` locally | PNG pairs per screen at 1280 and 390 in gitignored output | Manual / PR artifact |

## References

- parent — _bmad-output/initiative-panel-lpa-v1/tickets/epic-design-system/epic-design-system.md
- design — _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md
- experience — _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md

## Notes

- Decision: 2026-12-15 — Story E07.1 opened on branch `cursor/story-wdrozenie-design-systemu` against `integration/panel-v1`.
- Risk: medium — widespread UI touch without behaviour changes; architect visual sign-off required before merge.
- Decision: 2026-12-16 Winston under owner autonomy 2026-12-15: E07.1c (PR #39) visual sign-off at a7a5093; squash-merged into `integration/panel-v1`. Follow-up gaps for the owner list (no new work opened):
  1. Polish custom file field (MUST FIX 3) reverted to the native input after two failed CI attempts.
  2. Sidebar active state: no visible marker or highlight on the current item at ≥1024 px.
  3. Admin Trenerzy: long lists (40+ rows) have no pagination; apply the matrix pagination pattern.
  4. Native date input shows US format (MM/DD/YYYY); needs a Polish date field.
  5. Admin Przegląd KPI set differs from the mockup (functional; needs owner decision).
  6. Process (retro): PR #39 took 7 pushes versus the one-push rule, and the A2 push removed upload clicks from e2e specs against the brief (restored in push 7).
- Decision: 2026-12-16 — Gap #2 (signed-in rail active marker and SCR-RAIL-01 chrome) moves to story **2** / E07.2 (`tickets/story-signed-in-navigation-rail.md`). Do not reopen E07.1 requirements.