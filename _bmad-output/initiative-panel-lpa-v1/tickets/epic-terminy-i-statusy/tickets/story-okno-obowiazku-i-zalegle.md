---
id: 1
type: story
title: "Okno obowiązku i zaległe"
parent: epic-terminy-i-statusy
covers: [FR-33, FR-34, FR-35, FR-37, FR-38]
okrs: [OKR-1]
invariants: []
context: [_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md, _bmad-output/initiative-panel-lpa-v1/tickets/epic-terminy-i-statusy/ux-epic-terminy-i-statusy/EXPERIENCE.md, _bmad-output/initiative-panel-lpa-v1/tickets/epic-terminy-i-statusy/ux-epic-terminy-i-statusy/ux-epic-terminy-i-statusy.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/miesiace-trenera.html, _bmad-output/initiative-panel-lpa-v1/tickets/epic-terminy-i-statusy/arch-epic-terminy-i-statusy/arch-epic-terminy-i-statusy.md, _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md]
after: ['1.1']
refined: true
hitl: false
risk: medium
---

# Okno obowiązku i zaległe

## Description

A trainer sees the obligation window, including each 2026 backlog month, and a 2027 registration sees no 2026 month. The month route itself stays in E03.

## Requirements

- **E04-REQ-01 — One function:** The report domain shall export one classifier named classifyMonths.
- **E04-REQ-02 — Three values:** That function shall return only on_time, late, or backlog.
- **E04-REQ-03 — Injected clock:** That function shall take an injected clock.
- **E04-REQ-04 — No database:** That function shall not query the database.
- **E04-REQ-05 — No column:** The panel shall not store a timing column.
- **E04-REQ-06 — No view:** The panel shall not classify a month in a SQL view.
- **E04-REQ-07 — Month list:** The month list shall call classifyMonths.
- **E04-REQ-08 — Report screen:** The report screen shall call classifyMonths.
- **E04-REQ-09 — No second classifier:** The panel shall not add a second month classifier.
- **E04-REQ-10 — Null month:** WHEN first_reporting_month is null, classifyMonths shall return no month.
- **E04-REQ-11 — Empty sentence:** WHEN that column is null, the month list shall show „Brak miesięcy obowiązku.”
- **E04-REQ-12 — No guess:** The classifier shall not derive a month from created_at.
- **E04-REQ-13 — No write:** The panel shall not write first_reporting_month.
- **E04-REQ-14 — Start:** The obligation list shall start at the registration month.
- **E04-REQ-15 — Floor:** The obligation list shall not start before 1 January 2026.
- **E04-REQ-16 — End:** The obligation list shall end at the current Warsaw month.
- **E04-REQ-17 — No future:** The panel shall not list a month after the current Warsaw month.
- **E04-REQ-18 — Earlier 2026:** IF registration is in 2026, THEN the list shall include each earlier month from January 2026.
- **E04-REQ-19 — Backlog class:** The classifier shall mark each of those earlier months backlog.
- **E04-REQ-20 — Registration class:** The classifier shall not mark the registration month backlog.
- **E04-REQ-21 — Year 2027:** IF registration is in 2027, THEN the list shall omit every 2026 month.
- **E04-REQ-22 — Not backlog:** The classifier shall not mark a pre-registration 2027 month backlog.
- **E04-REQ-23 — Null end:** WHILE final_reporting_month is null, the classifier shall not end the list.
- **E04-REQ-24 — Ignore end:** The classifier shall ignore final_reporting_month until the owner sets an end rule.
- **E04-REQ-25 — Chip always:** The month row shall show a timing chip for every listed month.
- **E04-REQ-26 — Chip on Brak:** WHEN the stage is Brak, the panel shall still show the timing chip.
- **E04-REQ-27 — No kind:** WHEN the stage is Brak, the panel shall hide the kind chip.
- **E04-REQ-28 — On time word:** The on_time chip shall read „W terminie”.
- **E04-REQ-29 — Late word:** The late chip shall read „Spóźniony”.
- **E04-REQ-30 — Backlog word:** The backlog chip shall read „Zaległy”.
- **E04-REQ-31 — No fourth word:** The panel shall not show a chip „Zwykły”.
- **E04-REQ-32 — Civil day 5:** IF the Warsaw civil date is day 5 of the next month, THEN the classifier shall return on_time.
- **E04-REQ-33 — Civil day 6:** IF the Warsaw civil date is day 6 of the next month, THEN the classifier shall return late.
- **E04-REQ-34 — Backlog wins:** IF the month is backlog, THEN the classifier shall return backlog after Warsaw day 5.
- **E04-REQ-35 — Open instant:** WHEN submitted_at is null, the classifier shall use the injected now.
- **E04-REQ-36 — Submitted instant:** WHEN submitted_at is set, the classifier shall use that instant.
- **E04-REQ-37 — No new surface:** The panel shall add no new route, token, screen id, or dependency.

## Invariants & Boundaries

- Binding invariants: none on this story. INV-8 binds story 2.
- Must not change: E01 signup, E03 submit gates, E05 mail, E06 matrix chrome.
- Must not change: the timing words E03 reserved but did not classify. This story fills them.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E04-REQ-01, E04-REQ-02, E04-REQ-03, E04-REQ-04, E04-REQ-05, E04-REQ-06, E04-REQ-09 | A domain call with an injected clock and no database | One function returns only on_time, late, or backlog. No timing column and no SQL view | Vitest unit, review of the diff |
| E04-REQ-10, E04-REQ-11, E04-REQ-12, E04-REQ-13 | A null first_reporting_month | No months. The list shows „Brak miesięcy obowiązku.” The column is not written | Vitest unit |
| E04-REQ-14, E04-REQ-15, E04-REQ-16, E04-REQ-17, E04-REQ-18, E04-REQ-19, E04-REQ-20 | Registration 2026-04-01 and now in 2026-06 | January through March are backlog. April is not backlog. June is the last month | Vitest unit |
| E04-REQ-21, E04-REQ-22 | Registration 2027-03-01 and now in 2027-03 | No 2026 month. January 2027 and February 2027 are absent | Vitest unit |
| E04-REQ-23, E04-REQ-24 | A null final_reporting_month, then a non-null value | The list does not end at that column in either case | Vitest unit |
| E04-REQ-32, E04-REQ-33 | February 2026, 2026-03-05 23:59 Warsaw, then 2026-03-06 00:00 Warsaw | on_time, then late. The same pair for September 2026 at 2026-10-05 23:59 and 2026-10-06 00:00 Warsaw | Vitest unit |
| E04-REQ-32, E04-REQ-36 | submitted_at on Warsaw day 5, now on day 6 | The class stays on_time | Vitest unit |
| E04-REQ-34, E04-REQ-35 | A January 2026 backlog month, now on 2026-06-06, submitted_at null | backlog, not late | Vitest unit |
| E04-REQ-07, E04-REQ-25, E04-REQ-26, E04-REQ-27, E04-REQ-28, E04-REQ-29, E04-REQ-30, E04-REQ-31, E04-REQ-37 | Mobile SCR-03 for a 2026 registration, a 2027 registration, and a null month | Zaległy on earlier 2026 rows, W terminie on the open registration month, no 2026 row for 2027, empty sentence for null. Brak has a timing chip and no kind chip | Playwright, mobile |

Verify: On a mobile viewport a 2026 registration sees Zaległy before the registration month, and a 2027 registration sees no 2026 month.

## References

- parent — _bmad-output/initiative-panel-lpa-v1/tickets/epic-terminy-i-statusy/epic-terminy-i-statusy.md
- design — _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md
- design — _bmad-output/initiative-panel-lpa-v1/tickets/epic-terminy-i-statusy/ux-epic-terminy-i-statusy/EXPERIENCE.md#screens-and-routes
- design — _bmad-output/initiative-panel-lpa-v1/tickets/epic-terminy-i-statusy/ux-epic-terminy-i-statusy/EXPERIENCE.md#key-flows
- design — _bmad-output/initiative-panel-lpa-v1/tickets/epic-terminy-i-statusy/ux-epic-terminy-i-statusy/EXPERIENCE.md#state-patterns
- design — _bmad-output/initiative-panel-lpa-v1/tickets/epic-terminy-i-statusy/ux-epic-terminy-i-statusy/EXPERIENCE.md#component-patterns
- design — _bmad-output/initiative-panel-lpa-v1/tickets/epic-terminy-i-statusy/ux-epic-terminy-i-statusy/EXPERIENCE.md#microcopy-and-accessibility
- design — _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/miesiace-trenera.html
- architecture — _bmad-output/initiative-panel-lpa-v1/tickets/epic-terminy-i-statusy/arch-epic-terminy-i-statusy/arch-epic-terminy-i-statusy.md#story-seam-contracts
- architecture — _bmad-output/initiative-panel-lpa-v1/tickets/epic-terminy-i-statusy/arch-epic-terminy-i-statusy/arch-epic-terminy-i-statusy.md#ad-62--pure-classifier
- architecture — _bmad-output/initiative-panel-lpa-v1/tickets/epic-terminy-i-statusy/arch-epic-terminy-i-statusy/arch-epic-terminy-i-statusy.md#ad-63--obligation-window
- architecture — _bmad-output/initiative-panel-lpa-v1/tickets/epic-terminy-i-statusy/arch-epic-terminy-i-statusy/arch-epic-terminy-i-statusy.md#ad-64--civil-date-and-backlog
- architecture — _bmad-output/initiative-panel-lpa-v1/tickets/epic-terminy-i-statusy/arch-epic-terminy-i-statusy/arch-epic-terminy-i-statusy.md#ad-65--null-registration-month
- architecture — _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md#testing-standard

## Notes

- Decision: 2026-12-14 05:17 Europe/Warsaw — Story draft. `refined: false` until the owner approves the text. The plan stays `draft`. Depends on E01 story 1.
- Decision: 2026-12-14 05:27 Europe/Warsaw — Owner approved this story. `refined: true`. The plan is `ready-for-dev`. Work has not started. It still waits on E01 story 1.
- Decision: 2026-12-14 05:17 Europe/Warsaw — The month route is E03. This story fills the chip E03 reserved. It does not submit.
- Assumption: October 2026 stands for the daylight-saving month. The 5 October and 6 October pair uses civil dates, including the fall-back on 25 October 2026. The March pair covers the spring-forward month.
- Risk: medium. A wrong window hides a 2026 month or shows a future month. The unit table is the check.
- Decision: 2026-12-15 — Implementation uses one `classifyMonths` in `features/report/domain/` with Warsaw civil dates via `@internationalized/date`; month list and report screen call `classifyTrainerMonths` / `classifyTrainerMonth` server helpers. No migration. Backlog months remain openable on SCR-07; E03 submit RPCs still reject actions before `GREATEST(first_reporting_month, reporting_start_month)` — unchanged.
- Decision: 2026-12-15 — E04-REQ-11 empty-list copy is not asserted in Playwright: `trainers_active_requires_first_month` forbids NULL `first_reporting_month` on active trainers who can open `/months`; unit test covers null classifier output.
