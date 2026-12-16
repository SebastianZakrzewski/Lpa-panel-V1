---
type: decision-record
title: Signed-in rail uses sidebar-navigation-base with an LPA variant
status: accepted-with-conditions
date: 2026-12-16
deciders: owner, Winston (architecture)
story: E07 follow-up → recommend new story E07.2
---

# Decision: signed-in rail uses sidebar-navigation-base with an LPA variant

- **Date:** 2026-12-16
- **Status:** Accepted with conditions (not yet implemented)
- **Deciders:** Owner (UX, recorded in DESIGN.md § Szyna nawigacji); Winston (architecture compliance for a follow-up PR)
- **Story:** E07.1 merged (visual sign-off E07.1c, PR #39). This record does not reopen it.
- **Binds:** the next design-system implementation PR for the signed-in shell

## Context

E07.1 applied DESIGN.md tokens, wired Poppins, and replaced hand-rolled controls with Untitled UI FREE components already under `lib/ui`. Its non-goals forbid dark mode, PRO source, `npx untitledui add`, and new dependencies. It is merged. Follow-up gap 2 from the 2026-12-16 sign-off: at ≥1024 px the current rail item has no visible marker. Shipped `PanelNavLink` paints the current item with `bg-secondary` on a rail that is also `bg-secondary`, so the fill matches the rail.

The owner decision of 2026-12-16 in DESIGN.md selects FREE `sidebar-navigation-base` (`NavItemBase`, `NavList`; `MobileNavigationHeader` only where EXPERIENCE already uses a header panel) and rejects the `sidebar-simple` demo (search, Untitled logo, marketing account card, 280 px). Reference mockup: `mockups/szyna-navigation-base.html` (SCR-RAIL-01). Rail: 244 px, `bg-tertiary`, `border-secondary`, no shadow, heading “Panel LPA”, items without icons, 12 px padding, 12 px radius, `text-sm` semibold `text-primary`, current fill `neutral-200` (`bg-quaternary`) plus a 2 px inset `brand-500` bar. Trainer dock below 640 px uses the same `aria-current` with a 2 px bottom bar. Admin collapse behaviour is unchanged. SCR-18 stays at the bottom of the desktop rail and moves to the header below 640 px and when the admin rail is collapsed.

Code already contains the barrel `lib/ui/components/application/app-navigation/sidebar-navigation-base.tsx` and `base-components/nav-item.tsx`. The signed-in shells do not mount either demo. They use feature sidebars and `PanelNavLink`. `NavItemBase` hardcodes its classes, so the LPA measures require a named variant. `NavList` activates only on an exact `href` and uses React Aria `Link`. Trainer goals use prefix match and `attemptNavigate` for company leave.

The architecture spine stack inventory still names `sidebar-simple`. DESIGN.md (2026-12-16) supersedes that noun for the signed-in shell. AD-2 is unchanged.

E07-REQ-04 forbids behaviour drift. Aligning the trainer shell to the 640 px rule in EXPERIENCE closes a shipped gap: between 640 px and 1023 px the trainer currently has neither rail nor dock.

## Decision

The follow-up may implement the LPA rail on the FREE files already in the repository.

- Signed-in shell uses `NavItemBase` with a named **LPA variant** matching DESIGN.md § Szyna nawigacji and SCR-RAIL-01. Default variant stays as copied.
- Feature shell code keeps Next.js navigation, prefix current-state, company-leave guard, Polish labels, admin collapse, and SCR-18 placement.
- Do not mount `SidebarNavigationSimple`, `NavAccountCard`, or `MobileNavigationHeader`.
- This PR does not run `npx untitledui add` and does not add dependencies.
- Trainer shell adopts the 640 px breakpoint from EXPERIENCE. Admin collapse unchanged.
- Update architecture spine copy list: shell primitive is `sidebar-navigation-base`, not `sidebar-simple` (no new AD).
- Regenerate screenshot pairs for signed-in screens at 1280 px and 390 px.

## Consequences

- Gap 2 closes via `bg-quaternary` on `bg-tertiary` plus inset brand bar, not via Untitled demo.
- `NavItemBase` gains a local variant; future CLI refresh is owner-ordered and separate.
- E2E may need updates if they assumed rail only at `lg`.
- Ten product mockups: main content unchanged; rail chrome follows SCR-RAIL-01.

## Out of scope

- Reopening E07.1 in place.
- CLI refresh, PRO, dark mode, new npm packages, `button`/`avatar` refresh in the same PR.
- Other E07.1 gaps (file field, pagination, date, KPI).
- Routes, data, RLS, migrations, role-switch rules.
- Search, Untitled logo, marketing account card.

## References

- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md` (§ Szyna nawigacji)
- mockup — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/szyna-navigation-base.html`
- story — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-design-system/tickets/story-wdrozenie-design-systemu.md`