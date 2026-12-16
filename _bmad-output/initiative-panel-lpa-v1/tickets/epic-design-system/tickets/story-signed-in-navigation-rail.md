---
id: 2
type: story
title: "Signed-in navigation rail"
parent: epic-design-system
covers: ["E07"]
context:
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/szyna-navigation-base.html
  - _bmad-output/initiative-panel-lpa-v1/tickets/epic-design-system/decision-sidebar-navigation-base-2026-12-16.md
  - _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md
after:
  - 1
refined: true
hitl: false
risk: medium
---

# Signed-in navigation rail

## Description

Close E07.1c gap #2 by implementing the signed-in shell rail with FREE `sidebar-navigation-base` (`NavItemBase`, `NavList`) and a named LPA variant per DESIGN.md and SCR-RAIL-01. Fix the trainer viewport gap between 640 px and 1023 px where neither rail nor dock appears. No routes, data, or behaviour changes beyond navigation chrome and breakpoints already specified in UX.

## Requirements

- **E07.2-REQ-01 — No CLI refresh:** The signed-in rail PR shall not run `npx untitledui add`.
- **E07.2-REQ-02 — No new packages:** The signed-in rail PR shall not add npm dependencies (per **E07-REQ-02 — Base components:** No PRO components and no new npm dependencies).
- **E07.2-REQ-03 — No demo shell:** The signed-in shell shall not mount `SidebarNavigationSimple`, `NavAccountCard`, or `MobileNavigationHeader` for primary navigation.
- **E07.2-REQ-04 — Existing FREE barrel:** The signed-in shell shall use `sidebar-navigation-base` files already under `lib/ui`.
- **E07.2-REQ-05 — LPA variant:** `NavItemBase` shall expose a named LPA variant matching DESIGN.md § Szyna nawigacji and SCR-RAIL-01.
- **E07.2-REQ-06 — Default variant:** The default `NavItemBase` variant styling shall remain unchanged from the copied FREE file.
- **E07.2-REQ-07 — Rail width:** The desktop rail shall be 244 px wide per `sidebar-width`.
- **E07.2-REQ-08 — Rail surface:** The desktop rail shall use `bg-tertiary`, `border-secondary`, and no shadow on the rail.
- **E07.2-REQ-09 — Rail heading:** The rail header shall show Polish copy „Panel LPA” with DESIGN.md typography and spacing.
- **E07.2-REQ-10 — Item chrome:** LPA nav items shall use 12 px padding, `rounded-xl`, `text-sm` semibold, and no icons in v1.
- **E07.2-REQ-11 — Current fill:** The current item shall use `bg-quaternary` on the rail at desktop widths.
- **E07.2-REQ-12 — Current bar:** The current item at ≥1024 px shall show a 2 px inset `brand-500` bar.
- **E07.2-REQ-13 — Prefix current:** Feature shells shall set `aria-current="page"` via Next.js prefix path matching.
- **E07.2-REQ-14 — Company leave:** Feature shells shall call `attemptNavigate` before leaving the company profile route.
- **E07.2-REQ-15 — Polish labels:** Signed-in nav labels shall keep the existing Polish copy from feature shells.
- **E07.2-REQ-16 — Admin collapse:** Administrator rail collapse behaviour shall stay unchanged from the shipped shell.
- **E07.2-REQ-17 — SCR-18 desktop:** SCR-18 shall sit at the foot of the expanded desktop administrator rail.
- **E07.2-REQ-18 — SCR-18 narrow:** SCR-18 shall move to the header below 640 px and when the admin rail collapses.
- **E07.2-REQ-19 — Trainer dock:** Below 640 px the trainer shell shall show the bottom dock, not the left rail.
- **E07.2-REQ-20 — Trainer rail:** From 640 px upward the trainer shell shall show the left rail.
- **E07.2-REQ-21 — Dock marker:** The trainer dock current item shall use `aria-current` with a 2 px bottom `brand-500` bar.
- **E07.2-REQ-22 — Arch inventory:** `architecture-panel-lpa-v1.md` shall name `sidebar-navigation-base`, not `sidebar-simple`, in the FREE components list (one sentence; no new AD).
- **E07.2-REQ-23 — Screenshots:** The PR shall run `npm run screenshots` and refresh signed-in screen PNGs at 1280 px and 390 px.
- **E07.2-REQ-24 — Shared components:** The signed-in rail PR shall not refresh shared `button` or `avatar` components.
- **E07.2-REQ-25 — No route drift:** Per **E07-REQ-04 — No behaviour drift:** The panel shall not change routes, data, server actions, repositories, RLS, or migrations.
- **E07.2-REQ-26 — Tests green:** Per **E07-REQ-04 — No behaviour drift:** The full test suite shall pass on ephemeral Supabase.
- **E07.2-REQ-27 — No test skips:** Per **E07-REQ-04 — No behaviour drift:** The panel shall not skip, loosen, or disable tests.
- **E07.2-REQ-28 — Locator updates:** Per **E07-REQ-04 — No behaviour drift:** E2E locators shall change only where the DOM changes.
- **E07.2-REQ-29 — Stable names:** Per **E07-REQ-04 — No behaviour drift:** Accessible names in E2E shall stay stable.

## Invariants & Boundaries

- Binds decision record `decision-sidebar-navigation-base-2026-12-16.md` (accepted with conditions).
- Must not change: routes, data, RLS, migrations, role-switch rules, or non-rail E07.1 follow-up gaps (file field, pagination, date field, KPI set).
- Must not reopen or amend E07.1 requirements in place.
- Out of scope: `npx untitledui add`, new npm packages, PRO Untitled UI, dark mode, search, Untitled logo, marketing account card, `button`/`avatar` diff refresh in this PR.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E07.2-REQ-03, E07.2-REQ-04 | Signed-in trainer and admin shells | Rail uses `NavItemBase` LPA variant; no `SidebarNavigationSimple`, `NavAccountCard`, or `MobileNavigationHeader` in primary nav | Code review |
| E07.2-REQ-07–E07.2-REQ-12 | Viewport 1280 px, trainer on Miesiące | Rail 244 px, `bg-tertiary`, heading „Panel LPA”, current item `bg-quaternary` with inset brand bar | Playwright + visual vs SCR-RAIL-01 |
| E07.2-REQ-13–E07.2-REQ-15 | Navigate nested trainer routes | Prefix match sets `aria-current`; Polish labels unchanged; company leave still prompts via `attemptNavigate` | Playwright + unit hooks where present |
| E07.2-REQ-19–E07.2-REQ-21 | Viewport 390 px and 700 px trainer | Below 640 px: bottom dock with bottom brand bar on current item. At 700 px: left rail visible | Playwright |
| E07.2-REQ-16–E07.2-REQ-18 | Dual-role admin, collapse rail | Collapse unchanged; SCR-18 at rail foot expanded, in header when collapsed or &lt;640 px | Playwright |
| E07.2-REQ-22 | Arch spine diff | FREE list names `sidebar-navigation-base` instead of `sidebar-simple` | Doc review |
| E07.2-REQ-23 | `npm run screenshots` | Updated PNG pairs for signed-in screens at 1280 and 390 | Manual / PR artifact |
| E07.2-REQ-25–E07.2-REQ-29 | Ephemeral Supabase prepush gate | All gates green; no skipped tests; E2E names stable except DOM-driven locator updates | prepush-gate |

Verify: On a seeded trainer account at 1280 px width, open Miesiące and confirm the current rail item shows a visible `bg-quaternary` fill and yellow inset bar on `bg-tertiary`; resize to 700 px and confirm the left rail still appears; resize to 390 px and confirm the bottom dock shows the current target with a 2 px bottom brand bar.

## References

- parent — _bmad-output/initiative-panel-lpa-v1/tickets/epic-design-system/epic-design-system.md
- design — _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md, § Szyna nawigacji
- design — _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md (signed-in shell, trainer &lt;640 px dock)
- mockup — _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/szyna-navigation-base.html (SCR-RAIL-01)
- decision — _bmad-output/initiative-panel-lpa-v1/tickets/epic-design-system/decision-sidebar-navigation-base-2026-12-16.md
- architecture — _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md (FREE component inventory)
- story — _bmad-output/initiative-panel-lpa-v1/tickets/epic-design-system/tickets/story-wdrozenie-design-systemu.md (E07.1; gap #2 deferred here)

## Notes

- Decision: 2026-12-16 — Owner and Winston accepted `sidebar-navigation-base` with LPA variant; see decision record. E07.1c gap #2 is in scope; other E07.1 gaps stay out of scope.
- Decision: 2026-12-16 — `ThemeProvider` uses `forcedTheme="light"` and `enableSystem={false}` so v1 never mounts `.dark-mode` (DESIGN.md: no dark mode).
- Decision: 2026-12-16 — Squash-merged into `integration/panel-v1` as **PR #41** (`7f3ebda`); CI quality gates **11/11** on run 49694427296. Architect visual sign-off vs SCR-RAIL-01 (E07.2-REQ-23) remains owner checklist before production.
- Risk: medium — shell touch across trainer and admin layouts; breakpoint fix may update E2E assumptions that expected rail only at `lg`.