---
id: 14
type: story
title: "Shell and navigation"
parent: epic-panel-lpa-v2
covers: [FR-125, NFR-08]
invariants: []
context: [_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v3-delta.md, _bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v3-delta.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/ux-validation-ui-design-2026-12-17.md, docs/engineering/implementation/ui-design-arch-review.md]
after: [13]
refined: false
hitl: false
risk: medium
---

# Shell and navigation

Supersedes `story-ui-design-integration.md`. That file is removed. Stories 15–18 own the report, profile, settlements, export, and asset paths.

## User path

A trainer signs in and sees the photographic shell: Inter, a 256 px rail, and the wordmark „Panel LifePlan Academy”. The rail lists Pulpit, Raporty, Moje warsztaty, Placówki, and Rozliczenia. Profil and Wyloguj sit in the account menu at the bottom of the rail. Below `md`, the header button Menu opens the same list in a full-screen dialog. There is no bottom bar. The header searches the five rail destinations and opens a notifications bell whose body is „Brak nowych powiadomień.” An administrator sees the rail item Eksport raportów. The login screen keeps the photographic art column.

## Requirements

- **REQ-14-01:** The trainer rail shall list Pulpit, Raporty, Moje warsztaty, Placówki, and Rozliczenia, in that order.
- **REQ-14-02:** The trainer rail shall omit Profil.
- **REQ-14-03:** The account menu shall link to Profil at `/company` and shall include Wyloguj.
- **REQ-14-04:** Below the `md` breakpoint the header shall open navigation with the control Menu.
- **REQ-14-05:** The shell shall not render a mobile bottom bar.
- **REQ-14-06:** Search shall return only the five rail destinations.
- **REQ-14-07:** The notifications control shall show „Brak nowych powiadomień.” when the list is empty.
- **REQ-14-08:** The signed-in shell shall use Inter and a 256 px trainer rail.
- **REQ-14-09:** The login art column shall use the branch photographic plate and logo glow.
- **REQ-14-10:** The admin rail shall include Eksport raportów linking to `/admin/export`.
- **REQ-14-11:** On a facility record the trainer rail shall show „Wróć do placówek”, „Dane placówki”, and „Kontakt”.

## Acceptance criteria

- Given a trainer session, when the desktop shell renders, then the five labels above are visible and Profil is only in the account menu.
- Given a viewport below `md`, when the trainer activates Menu, then a dialog lists the same destinations and Escape closes it.
- Given an empty query, when search opens, then Profil is absent and the five rail labels are present.
- Given the bell, when it opens, then the body is „Brak nowych powiadomień.”
- Given an administrator, when the admin rail renders, then Eksport raportów is present.
- Given `/login`, when the gate renders, then the art column is the branch photo, not the 2026-12-16 wash.

## Tests required

- Unit or component test for the five trainer labels, the absent bottom bar, and search results without Profil.
- Playwright smoke at 1280 and 390 for the trainer header Menu and the admin rail label.
- Follow `docs/engineering/process/implementation-workflow.md` and `docs/engineering/implementation/quality-gates.md`. Risk is medium: pre-push gate and CI 11/11. No mandatory independent review.

## Files likely touched

- `app/layout.tsx`, `app/(trainer)/layout.tsx`, `app/(admin)/` shell
- `features/account/components/trainer-shell.tsx`, `trainer-top-bar.tsx`, `trainer-panel-sidebar.tsx`, `trainer-account-menu.tsx`, `trainer-search-panel.tsx`, `trainer-notifications-menu.tsx`, `panel-rail-aside.tsx`
- `features/account/trainer-panel-nav-items.ts`
- `features/admin` nav labels
- `lib/ui/components/ui/auth-split-shell.tsx`
- `lib/ui/styles/theme.css` only if a token must point at Inter; do not revive the 244 px shell
- Route modules for `/settlements` and `/admin/export` so the new links are not dead. Story 17 replaces their server rules.

## Reuse

Reuse the branch shell, nav, search, bell, account menu, and login shell from `cursor/ui-design` at `b2bcb0c`. Reuse the same files from PR #62 only when they match that branch UI. Do not reuse a bottom tab bar. Do not take report-month or profile-write logic from either branch in this story.

## Dependency order

After story 13. Stories 15, 16, and 17 need this shell. Build order is 14 → 15 → 16 → 17 → 18. Do not start 15 until this pull request is merged to `integration/panel-v1`.

## Risk

Medium. Wrong chrome is visible on every page and is reversible. No migration, no RLS change, no live database apply.

## Out of scope

W1–W7 server rules, avatar bucket, settlement queries, WebP re-encode, calendar locale. Those are stories 15–18.

## Notes

- Open question, default no: search does not list Profil. See the readiness check.
- UX-1, UX-2, UX-3, UX-4, UX-5, UX-7, UX-11.
