---
id: 2
type: story
title: "Administrator czyta wszystkie placówki"
parent: epic-placowki-trenera
covers: ["FR-70", "NFR-04", "NFR-07"]
okrs: ["OKR-1"]
invariants: ["INV-3"]
context:
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md
  - _bmad-output/initiative-panel-lpa-v1/tickets/epic-placowki-trenera/ux-epic-placowki-trenera/EXPERIENCE.md
  - _bmad-output/initiative-panel-lpa-v1/tickets/epic-placowki-trenera/ux-epic-placowki-trenera/ux-epic-placowki-trenera.md
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/placowki-listy.html
  - _bmad-output/initiative-panel-lpa-v1/tickets/epic-placowki-trenera/arch-epic-placowki-trenera/arch-epic-placowki-trenera.md
  - _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md
after: [1]
refined: true
hitl: false
risk: medium
---

# Administrator czyta wszystkie placówki

## Description

An administrator reads every facility on one paged list and opens a read-only preview. The list uses the facilities and the completeness chip from the trainer story, and this story adds no migration.

## Requirements

- **E02-REQ-91 — Admin route:** WHEN the session has the admin role, the panel shall open /admin/facilities.
- **E02-REQ-92 — Dual-role admin:** WHEN the account has both roles, the panel shall open /admin/facilities without a shell flag.
- **E02-REQ-93 — Trainer denied:** IF the session has no admin role, THEN the panel shall show „Nie znaleziono.”
- **E02-REQ-94 — No own rows:** IF a trainer session opens /admin/facilities, THEN the panel shall not render that trainer's rows.
- **E02-REQ-95 — Anonymous admin:** IF the session is anonymous, THEN the panel shall open login.
- **E02-REQ-96 — Page size:** The admin list shall show 25 facilities on a page.
- **E02-REQ-97 — Page param:** The admin list shall take its page from the page search param only.
- **E02-REQ-98 — No sort param:** The admin list shall not read a sort search param.
- **E02-REQ-99 — No filter param:** The admin list shall not read a filter search param.
- **E02-REQ-100 — Newest first:** The admin list shall order rows newest first, then by id.
- **E02-REQ-101 — Past the end:** IF page is past the last page, THEN the panel shall redirect to the last page.
- **E02-REQ-102 — Bad page:** IF page is not a positive integer, THEN the panel shall redirect to the last page.
- **E02-REQ-103 — Admin columns:** The admin list shall show the name, the city, the company name, and the chip.
- **E02-REQ-104 — Company fallback:** IF the company name is empty, THEN the admin list shall show „Profil bez nazwy firmy”.
- **E02-REQ-105 — Street line:** The admin list shall show the street, or „Bez ulicy” when that street is empty.
- **E02-REQ-106 — Empty admin:** IF no facility is active, THEN the admin list shall show „Brak placówek.”
- **E02-REQ-107 — No add:** The empty admin list shall show no add action.
- **E02-REQ-108 — Preview fields:** The preview shall show the form fields, the chip, and the company name.
- **E02-REQ-109 — No edit:** The preview shall show no save control, no archive control, and no delete control.
- **E02-REQ-110 — No draft:** The preview shall not show a draft report.
- **E02-REQ-111 — Hidden contact:** The admin list shall not render notes, phone, or email.
- **E02-REQ-112 — Second select:** The preview shall load by a second select on the facility id.
- **E02-REQ-113 — Desktop pane:** From 1024 px the preview shall be a 360 px column that does not trap focus.
- **E02-REQ-114 — Esc row:** WHEN Esc closes that column, the panel shall return focus to that row.
- **E02-REQ-115 — Scroll:** WHEN Esc closes that column, the panel shall keep the list scroll position.
- **E02-REQ-116 — Cards:** Below 1024 px the admin list shall show cards.
- **E02-REQ-117 — Overlay:** Below 1024 px the preview shall open as a full-width modal overlay.
- **E02-REQ-118 — Esc card:** WHEN Esc closes that overlay, the panel shall return focus to that card.
- **E02-REQ-119 — Pager copy:** The pager shall show „Poprzednia”, „Następna”, and „Strona {n} z {m}”.
- **E02-REQ-120 — Pager hides:** IF the admin read fails, THEN the panel shall hide the pager.
- **E02-REQ-121 — Read failed:** IF the admin read fails, THEN the panel shall show „Nie udało się wczytać danych.”
- **E02-REQ-122 — Retry:** IF the admin read fails, THEN the panel shall offer „Spróbuj ponownie”.
- **E02-REQ-123 — Admin read:** An admin session shall read every active facility row.
- **E02-REQ-124 — No trainer query:** The admin list query shall not run under a trainer session.
- **E02-REQ-125 — No migration:** This story shall add no facilities migration.
- **E02-REQ-126 — No submit:** This story shall not call `lpa.submit_monthly_report`.
- **E02-REQ-127 — No controls:** The admin list shall show no sort control and no filter control.

## Invariants & Boundaries

- Binding invariants: `INV-3` (trainer isolation)
- Must not change: the trainer save path, the G5 column, the completeness function, and the E06 matrix.
- Out: an edit control, a new screen id, a sort param, and a filter param.

## Verification

Test plan for this story. It reuses the story 1 seed. Company names in the seed are „Firma przykładowa A” and an empty name.

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E02-REQ-91, E02-REQ-93, E02-REQ-94, E02-REQ-104 | Trainer session, then an admin session, on a desktop viewport | Trainer sees „Nie znaleziono.” and no own rows. Admin sees „Profil bez nazwy firmy”, the preview, and no edit control | Playwright, desktop |
| E02-REQ-95, E02-REQ-96, E02-REQ-101 | Anonymous request, then `page` past the end, with 26 seeded rows | Login. Then the last page. Page 1 holds 25 rows | Vitest integration |
| E02-REQ-97, E02-REQ-98, E02-REQ-100 | `page`, plus a sort param and a filter param | Order is newest first, then id. Sort and filter change nothing | Vitest integration |
| E02-REQ-112, E02-REQ-113, E02-REQ-117 | One row opened at 1280 px, then at 800 px | 360 px preview, then a full-width overlay. Esc returns focus | Playwright, desktop and narrow |
| E02-REQ-123, E02-REQ-124 | Admin JWT and trainer JWT | Admin reads every active row. The trainer JWT does not run the admin query | pgTAP and Vitest integration |
| E02-REQ-125, E02-REQ-126 | This story's diff | No new migration and no call to `lpa.submit_monthly_report` | Review of the story 2 change |

Verify: On a desktop viewport an administrator sees the fallback company name, opens the preview, and finds no edit control. A trainer session on `/admin/facilities` sees „Nie znaleziono.”

## References

- parent — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-placowki-trenera/epic-placowki-trenera.md`, Requirements
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md`
- design — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-placowki-trenera/ux-epic-placowki-trenera/EXPERIENCE.md#screens-and-routes`
- design — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-placowki-trenera/ux-epic-placowki-trenera/EXPERIENCE.md#key-flows`
- design — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-placowki-trenera/ux-epic-placowki-trenera/EXPERIENCE.md#state-patterns`
- design — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-placowki-trenera/ux-epic-placowki-trenera/EXPERIENCE.md#component-patterns`
- design — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-placowki-trenera/ux-epic-placowki-trenera/EXPERIENCE.md#microcopy-and-accessibility`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/placowki-listy.html`
- architecture — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-placowki-trenera/arch-epic-placowki-trenera/arch-epic-placowki-trenera.md#story-seam-contracts`
- architecture — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-placowki-trenera/arch-epic-placowki-trenera/arch-epic-placowki-trenera.md#ad-38--routes-and-the-admin-page`
- architecture — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-placowki-trenera/arch-epic-placowki-trenera/arch-epic-placowki-trenera.md#ad-41--admin-list-query`
- architecture — `_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md#testing-standard`

## Notes

- Decision: 2026-12-14 04:48 Europe/Warsaw — Story draft. `refined: false` until the owner approves the text. This story waits on story 1.
- Decision: 2026-12-14 05:04 Europe/Warsaw — Owner approved this story. `refined: true`. The plan is `ready-for-dev`. Work has not started. It still waits on story 1.
- Assumption: Offset paging stays correct while facilities stay in the hundreds or a few thousand. Tens of thousands would need a different tool, and nothing in the sources suggests that count.
- Decision: 2026-12-15 Winston under owner autonomy 2026-12-15: one final targeted fix push on PR #23 (option a) — CI failures were test-only (fixture grant, ambiguous locator, pagination target) plus the preview notFound blocker; blocking the story would stall E03/E06.
- Decision: 2026-12-15 Winston under owner autonomy 2026-12-15: REPLAN — one final test-only push; option (b) rejected because dropping REQ-113/114/115 page-level coverage hides the test-isolation problem.
- Decision: 2026-12-15 Winston under owner autonomy 2026-12-15: resume after E02.T merged (433afeb) — one push adopting tests/support/fixtures.ts, setFacilityCreatedAt, scripts/local-db-guard.mjs and the getByLabel("Podgląd placówki") scope; local guard copy removed.
- Decision: 2026-12-15 Winston under owner autonomy 2026-12-15: option (b) locator-only push (row-scoped company fallback) — only the proven-broken assertion changes; cleanup debt to backlog.
