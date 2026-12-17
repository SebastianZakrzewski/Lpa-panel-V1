# Readiness check — integration tip E09

Date: 2026-12-17. Tip: `integration/panel-v1` at `3e7547f`. Prototype leftovers: `origin/cursor/ui-design` at `b2bcb0c`. Stories 14–18 ended at `d170587`.

This check does not sign off the epic, a story pull request, or a live migration.

## Verdict

**CONDITIONAL.**

Story 19 is specified tightly enough to start: it is the CI break on this tip, and it does not change an architecture decision. Stories 20–23 are specified, traced, and drafted with `refined: false`. They are not a blanket go.

Conditions:

- Story 20 is `risk: high` and amends A-5 (AD-109). Delivery does not merge it without the architect sign-off the implementation rules already require. This check is not that sign-off.
- The quality-gates run on this tip is red on typecheck, lint, e2e, and build. That is story 19’s job, not a reason to drop the UI commits.
- Three owner questions below have defaults. If the owner reverses one, only that story’s note changes. Nothing in the four commits is left without a story.

## Traceability

### Owner commits `1a1cf80`..`3e7547f`

| Feature on the tip | Story | Treatment |
| --- | --- | --- |
| Per-hub banner sentences | 22 | Keep |
| Placówki hub chrome | 22, 20 | Keep chrome. Rewrite save-return and archive. |
| `SHOW_MOJE_WARSZTATY_CALENDAR = false` | 22 | Keep off. Test. W6 unchanged. |
| `SHOW_ADD_WORKSHOP_HEADER_BUTTON = false` | 22 | Keep off. Test. |
| 13 px list, gray headers, muted status | 22 | Keep |
| Add button: empty center, banner when rows exist | 22 | Keep |
| Detail dialogs on workshops and facilities | 21, 20 | Keep chrome. Add accessible titles. |
| `editWorkshop` and return to `#lista-warsztatow` | 21 | Keep. One list component. |
| Month date range prefilled from the known month | 19, 21 | Already in the editor. Do not regress. |
| Blocked submit grouped by workshop | 21 | Keep while rewriting the editor list. |
| Trash on draft workshops | 21 | Keep. Add visible errors. |
| Facility trash archives | 20 | Keep. Confirmation, errors, IDOR tests. AD-109. |
| Facility save returns to `/facilities` | 20 | Rewrite the competing detail `replace`. |
| Phone Menu: Profil and Wyloguj close the sheet | 22 | Keep, and restore identity plus the role switch. |
| Sharp mobile WebP (`unoptimized`) | 22 | Keep. No new PNG. |

### Prototype leftovers `b2bcb0c`

| Leftover | Story | Treatment |
| --- | --- | --- |
| Admin overview, month pill, list chrome | 23 | Port chrome only |
| „Eksport” in the admin command menu | 23 | Port the entry |
| W3 personal names on admin lists | 23 | Keep integration behavior. Do not port company-name-only cells. |
| 32 px `primaryActionPillClassName` | 23 | Port the class. Do not restore the yellow pill. |
| Breadcrumbs 13 px tertiary | 23 | Port |
| Auth-gate links on check-mail, signup, forgot-password | 23 | Port the class. Keep the WebP login plate. |
| `panel-rail-header.tsx` | 23 | Accounted. Unused on the prototype. Default: do not mount. |
| Month-picker, heavy PNGs, company wipe, admin avatar write | — | Still forbidden by W1–W7. Not in a story. |

### Requirements

| Requirement | Architecture | UX | Story |
| --- | --- | --- | --- |
| FR-114 row, edit, return | Review, loader type | UX validation “already matches” | 19, 21 |
| FR-128 archive | AD-109 | UX-I4 | 20 |
| FR-10 ownership | AD-109, RLS owner update | — | 20 |
| NFR-08 dialog name and keyboard specs | Review | UX-I2 | 19, 20, 21 |
| FR-61, INV-11 delete does not move month | Review, W1 | — | 21 |
| FR-125 Menu | AD-105 unchanged | UX-I1 | 22 |
| W5 mobile WebP | Operational W5 | UX validation photos | 22 |
| W6 calendar hidden | Operational W6 | Flag row | 22 |
| FR-124 command menu Eksport | AD-105 route already exists | UX-I6 | 23 |
| FR-127 names | AD-108 | UX-I5 drop list | 23 |

## Open questions for the owner

Defaults are what the stories do if the owner does not answer.

1. **Archive is one-way.** E09 confirms, then sets `archived_at`. It does not add a restore screen. Say if a restore control belongs in story 20.
2. **Phone Menu identity.** Story 22 shows the same account identity and „Mój raport” / „Administracja” as the desktop account menu. Say if the phone sheet should stay Profil and Wyloguj only.
3. **Rail header stub.** `panel-rail-header.tsx` is unused on `b2bcb0c`. Story 23 does not mount „Panel LPA” beside the brand mark. Say if that string should appear.

## Not blockers for story 19

- AD-109 does not block story 19.
- `refined: false` does not block story 19 under the autonomous rule once Delivery starts it. This document is not that start.
- Production already has migrations #16–#21, including `20251217010000`. Story 19 adds no migration.
