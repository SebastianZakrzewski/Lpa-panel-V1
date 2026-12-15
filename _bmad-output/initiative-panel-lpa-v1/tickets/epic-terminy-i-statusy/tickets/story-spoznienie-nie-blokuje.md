---
id: 2
type: story
title: "Spóźnienie nie blokuje"
parent: epic-terminy-i-statusy
covers: [FR-31, FR-32, FR-36, FR-38]
okrs: [OKR-1, OKR-2]
invariants: [INV-8]
context: [_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md, _bmad-output/initiative-panel-lpa-v1/tickets/epic-terminy-i-statusy/ux-epic-terminy-i-statusy/EXPERIENCE.md, _bmad-output/initiative-panel-lpa-v1/tickets/epic-terminy-i-statusy/ux-epic-terminy-i-statusy/ux-epic-terminy-i-statusy.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/miesiace-trenera.html, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/raport-szkic-mobile.html, _bmad-output/initiative-panel-lpa-v1/tickets/epic-terminy-i-statusy/arch-epic-terminy-i-statusy/arch-epic-terminy-i-statusy.md, _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md]
after: [1, '3.1']
refined: true
hitl: false
risk: high
---

# Spóźnienie nie blokuje

## Description

A trainer files a late month and a 2026 backlog month. Lateness does not block submit. The backlog chip stays Zaległy after day 5.

## Requirements

- **E04-REQ-38 — Same function:** This story shall call classifyMonths from story 1.
- **E04-REQ-39 — No new classifier:** This story shall not add a second month classifier.
- **E04-REQ-40 — Late chip:** WHEN the class is late, the report screen shall show „Spóźniony”.
- **E04-REQ-41 — Late sentence:** WHEN the class is late, the trainer screen shall show „Raport jest spóźniony. Złożenie jest nadal możliwe.”
- **E04-REQ-42 — Backlog sentence:** WHEN the class is backlog, the trainer screen shall show „Ten miesiąc jest zaległy. Złóż raport zerowy albo raport z warsztatami.”
- **E04-REQ-43 — No sentence on time:** WHEN the class is on_time, the trainer screen shall hide those two sentences.
- **E04-REQ-44 — Trainer only:** The admin cell shall not show the late sentence.
- **E04-REQ-45 — No backlog sentence:** The admin cell shall not show the backlog sentence.
- **E04-REQ-46 — Same admin chip:** The class result shall carry the same chip word for the admin cell.
- **E04-REQ-47 — Late submit:** IF the only gap is lateness, THEN the panel shall keep „Złóż raport” enabled.
- **E04-REQ-48 — File still blocks:** IF the E03 file gap remains, THEN the panel shall keep „Złóż raport” disabled.
- **E04-REQ-49 — Facility still blocks:** IF the facility is incomplete, THEN the panel shall keep „Złóż raport” disabled.
- **E04-REQ-50 — Submit succeeds:** WHEN the trainer submits a late month, the panel shall set the stage to Złożony.
- **E04-REQ-51 — Stays late:** WHEN that submit succeeds, the timing chip shall stay „Spóźniony”.
- **E04-REQ-52 — Three chips:** WHEN a report row exists, the panel shall show the stage chip, the kind chip, and the timing chip.
- **E04-REQ-53 — Backlog zero:** IF the month is backlog, THEN the panel shall accept the E03 zero submit.
- **E04-REQ-54 — Backlog workshops:** IF the month is backlog, THEN the panel shall accept the E03 workshop submit.
- **E04-REQ-55 — Stays backlog:** WHEN a backlog submit succeeds after Warsaw day 5, the chip shall stay „Zaległy”.
- **E04-REQ-56 — Skip stays open:** IF the trainer skips a backlog month, THEN the panel shall leave other months open.
- **E04-REQ-57 — Read only:** WHEN submit succeeds, the panel shall keep the E03 read-only submitted screen.
- **E04-REQ-58 — No mail:** This story shall not send MSG-01 or MSG-02.
- **E04-REQ-59 — No matrix chrome:** This story shall not build the admin matrix.
- **E04-REQ-60 — No new surface:** The panel shall add no new route, token, screen id, or dependency.

## Invariants & Boundaries

- Binding invariants: `INV-8` (late still submits).
- Must not change: E03 file rules, facility completeness, licence freeze, and the read-only screen after submit.
- Must not change: E05 mail and E06 table layout. This story supplies the chip word those epics read.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E04-REQ-38, E04-REQ-39 | A late month and a backlog month | Both calls use classifyMonths. No second function | Vitest unit, review of the diff |
| E04-REQ-40, E04-REQ-41, E04-REQ-42, E04-REQ-43 | An on_time month, a late month, and a backlog month on SCR-07 | The matching chip. The late sentence or the backlog sentence. Neither sentence on an on_time month | Playwright, mobile |
| E04-REQ-44, E04-REQ-45, E04-REQ-46 | The class result for a late month and a backlog month | The chip word is Spóźniony or Zaległy. The result has no imperative sentence | Vitest unit |
| E04-REQ-47, E04-REQ-48, E04-REQ-50, E04-REQ-51, E04-REQ-52, E04-REQ-57 | A mobile late month with no E03 gap, then with a missing file | Submit stays enabled and succeeds for lateness alone. The file gap still disables it. After success the three chips show and the screen is read-only | Playwright, mobile |
| E04-REQ-49 | An open report with an incomplete facility | „Złóż raport” stays disabled | Vitest unit (`tests/unit/month-timing-messages.test.ts`) |
| E04-REQ-53, E04-REQ-54, E04-REQ-55, E04-REQ-56 | A backlog month after Warsaw day 5, zero submit, then a skipped month | Zero submit and workshop submit both succeed. The chip stays Zaległy. The skipped month stays Brak and other months stay open | Playwright, mobile |
| E04-REQ-58, E04-REQ-59, E04-REQ-60 | The story diff | No mail send, no admin table, no new route | Review of the diff |

Verify: On a mobile viewport a trainer files a late month and a backlog month. The late submit succeeds. The backlog chip stays Zaległy.

## References

- parent — _bmad-output/initiative-panel-lpa-v1/tickets/epic-terminy-i-statusy/epic-terminy-i-statusy.md
- design — _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md
- design — _bmad-output/initiative-panel-lpa-v1/tickets/epic-terminy-i-statusy/ux-epic-terminy-i-statusy/EXPERIENCE.md#screens-and-routes
- design — _bmad-output/initiative-panel-lpa-v1/tickets/epic-terminy-i-statusy/ux-epic-terminy-i-statusy/EXPERIENCE.md#key-flows
- design — _bmad-output/initiative-panel-lpa-v1/tickets/epic-terminy-i-statusy/ux-epic-terminy-i-statusy/EXPERIENCE.md#state-patterns
- design — _bmad-output/initiative-panel-lpa-v1/tickets/epic-terminy-i-statusy/ux-epic-terminy-i-statusy/EXPERIENCE.md#component-patterns
- design — _bmad-output/initiative-panel-lpa-v1/tickets/epic-terminy-i-statusy/ux-epic-terminy-i-statusy/EXPERIENCE.md#microcopy-and-accessibility
- design — _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/miesiace-trenera.html
- design — _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/raport-szkic-mobile.html
- architecture — _bmad-output/initiative-panel-lpa-v1/tickets/epic-terminy-i-statusy/arch-epic-terminy-i-statusy/arch-epic-terminy-i-statusy.md#story-seam-contracts
- architecture — _bmad-output/initiative-panel-lpa-v1/tickets/epic-terminy-i-statusy/arch-epic-terminy-i-statusy/arch-epic-terminy-i-statusy.md#ad-62--pure-classifier
- architecture — _bmad-output/initiative-panel-lpa-v1/tickets/epic-terminy-i-statusy/arch-epic-terminy-i-statusy/arch-epic-terminy-i-statusy.md#ad-64--civil-date-and-backlog
- architecture — _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md#testing-standard

## Notes

- Decision: 2026-12-14 05:17 Europe/Warsaw — Story draft. `refined: false` until the owner approves the text. The plan stays `draft`. Depends on story 1 and on E03 story 1 for the submit path.
- Decision: 2026-12-14 05:27 Europe/Warsaw — Owner approved this story. `refined: true`. The plan is `ready-for-dev`. Work has not started. It still waits on story 1 and on E03 story 1.
- Decision: 2026-12-14 05:17 Europe/Warsaw — Clock cases for day 5 and day 6, including the October 2026 daylight-saving month, live in story 1. This story reuses that function.
- High-risk check: a late month with no E03 gap still reaches stage Złożony, and the chip stays Spóźniony.
- Decision: 2026-12-15 — Winston under owner autonomy: E03 `choose_zero_monthly_report` month floor fixed in migration `20251215130000_e04_backlog_month_floor.sql` to match `classify-months.ts`; seed `reporting_start_month` set to `2026-01-01`. No other SQL functions contained the old floor (`submit_monthly_report`, `switch_monthly_report_to_workshops`, workshop save path checked).
- Decision: 2026-12-15 — Trainer timing sentences on SCR-07 only via `trainerTimingMessage`; submit gate unchanged (`isMonthReportSubmitEnabled` ignores timing for INV-8).
