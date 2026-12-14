---
id: 2
type: story
title: "Administrator pobiera miesiąc"
parent: epic-panel-administratora-i-eksporty
covers: ["FR-46", "FR-47", "FR-48", "FR-49", "FR-50", "FR-51", "FR-52", "FR-67", "NFR-01", "NFR-06", "NFR-07"]
okrs: ["OKR-3"]
invariants: ["INV-7"]
context:
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md
  - _bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-administratora-i-eksporty/EXPERIENCE.md
  - _bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-administratora-i-eksporty/joint-e06.md
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/admin-przeglad.html
  - _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md
after: [1, '3.1']
refined: true
hitl: false
risk: high
---

# Administrator pobiera miesiąc

## Description

An administrator downloads two whole-month `.xlsx` files, one click each. A draft workshop does not enter either file. The command menu starts the same two downloads.

## Requirements

- **E06-REQ-76 — Workshop gate:** The workshop export route shall check the admin role before the query.
- **E06-REQ-77 — Summary gate:** The summary export route shall check the admin role before the query.
- **E06-REQ-78 — Empty body:** IF the session lacks the admin role, THEN the export route shall return an empty body.
- **E06-REQ-79 — Trainer sentence:** IF the session lacks the admin role, THEN the panel shall show „Nie znaleziono.”
- **E06-REQ-80 — Workshop click:** The workshop button shall download one xlsx file in one click.
- **E06-REQ-81 — Summary click:** The summary button shall download one xlsx file in one click.
- **E06-REQ-82 — Whole month:** The summary shall include each trainer whose classifyMonths window contains that month.
- **E06-REQ-83 — Ignore filter:** The export shall ignore the trainer-table status filter.
- **E06-REQ-84 — Stream:** The export route shall stream the HTTP response.
- **E06-REQ-85 — Server file:** The server shall build the xlsx file.
- **E06-REQ-86 — Row cap:** IF workshop rows exceed 10000, THEN the export route shall refuse the download.
- **E06-REQ-87 — Fail sentence:** IF the download fails, THEN the panel shall show „Nie udało się pobrać pliku.”
- **E06-REQ-88 — Keep month:** IF the download fails, THEN the panel shall keep the selected month.
- **E06-REQ-89 — Log line:** The export route shall log the event name, actor UUID, month, result, and row count.
- **E06-REQ-90 — Log limits:** The export log shall omit address, phone, NIP, file body, and rate.
- **E06-REQ-91 — No batches:** The export route shall not insert an export_batches row.
- **E06-REQ-92 — No queue:** The export route shall not enqueue a background job.
- **E06-REQ-93 — No service role:** The export route shall not import the service-role client.
- **E06-REQ-94 — Month required:** IF no month is selected, THEN the panel shall disable both download buttons.
- **E06-REQ-95 — Menu exports:** The command menu shall start those two exports for the month param.
- **E06-REQ-96 — Menu inactive:** IF the month param is missing, THEN the command menu shall leave both export items inactive.
- **E06-REQ-97 — Company column:** The workshop file shall write the company name.
- **E06-REQ-98 — Blank company:** IF company_name is empty, THEN the workshop file shall write „Profil bez nazwy firmy”.
- **E06-REQ-99 — Facility column:** The workshop file shall write the facility name.
- **E06-REQ-100 — No NIP:** The workshop file shall not write a NIP.
- **E06-REQ-101 — No contact:** The workshop file shall not write a phone, an email, or a street.
- **E06-REQ-102 — No file name:** The workshop file shall not write the confirmation file name.
- **E06-REQ-103 — Child count:** The workshop file shall write the child count as a count.
- **E06-REQ-104 — Hours blank:** IF the model is not KF, THEN the workshop file shall leave hours blank.
- **E06-REQ-105 — Date cells:** The workshop file shall write delivery dates as date cells.
- **E06-REQ-106 — Fee cell:** The workshop file shall write a submitted fee as a number with two fraction digits.
- **E06-REQ-107 — No rate:** The workshop file shall not write a rate column.
- **E06-REQ-108 — Unavailable fee:** IF the frozen amount is null, THEN the workshop file shall write „Kwota niedostępna”.
- **E06-REQ-109 — No recompute:** The export route shall not call licence_amount for a submitted workshop.
- **E06-REQ-110 — Escape text:** The export route shall escape text that starts with =, +, -, @, tab, or a carriage return.
- **E06-REQ-111 — Submitted rows:** The workshop file shall include workshops only from a submitted report.
- **E06-REQ-112 — Zero counts:** IF the report is a submitted zero report, THEN the summary shall write 0 for hours and children.
- **E06-REQ-113 — Zero licence:** IF the report is a submitted zero report, THEN the summary shall leave the licence cell blank.
- **E06-REQ-114 — Missing sums:** IF the trainer has no report, THEN the summary shall leave the sums blank.
- **E06-REQ-115 — Missing status:** IF the trainer has no report, THEN the summary shall write status Brak.
- **E06-REQ-116 — Draft sums:** IF the report is a draft, THEN the summary shall leave the sums blank.
- **E06-REQ-117 — Draft status:** IF the report is a draft, THEN the summary shall write status Szkic.
- **E06-REQ-118 — Draft workshops:** IF the report is a draft, THEN the workshop file shall omit that report's workshops.
- **E06-REQ-119 — Zero row:** The summary shall include one row for a submitted zero report.
- **E06-REQ-120 — Missing row:** The summary shall include one row for a trainer with no report.
- **E06-REQ-121 — Licence sum:** The summary shall sum frozen amounts for paid own-delivery only.
- **E06-REQ-122 — No registration date:** The export files shall not write the registration date.
- **E06-REQ-123 — Empty exports:** IF the month has no rows, THEN the overview shall still show both export buttons.
- **E06-REQ-124 — Draft children:** IF the report is a draft, THEN the workshop file shall omit that report's child counts.
- **E06-REQ-125 — Draft fee:** IF the report is a draft, THEN the workshop file shall omit that report's fee.

## Invariants & Boundaries

- Binding invariant: a draft body stays hidden (INV-7), including inside both files.
- Must not change: the frozen fee (AD-50, AD-57), `classifyMonths` (AD-62), or the service-role import limit (D3).
- Non-goal: the matrix chrome. Story 1 owns the grid, SCR-09, and the signed file URL.
- Non-goal: `export_batches`, a queue, and a new rate limiter (AD-86).

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E06-REQ-105, E06-REQ-106, E06-REQ-108, E06-REQ-110 | A submitted workshop, a null frozen amount, and a company name that starts with `=` | Date cells, a numeric fee with two fraction digits, the unavailable sentence, and an escaped text cell. No sample amount | Vitest unit |
| E06-REQ-112, E06-REQ-113, E06-REQ-114, E06-REQ-116, E06-REQ-117 | A zero report, a missing trainer, and a draft | Zero hours and children with a blank licence. Missing and draft sums stay blank. Draft status is Szkic | Vitest unit |
| E06-REQ-78, E06-REQ-86, E06-REQ-89, E06-REQ-111, E06-REQ-118, E06-REQ-124, E06-REQ-125 | A trainer session, a draft workshop, and a month with 10001 workshop rows, on ephemeral Supabase | Empty body for the trainer. Draft children and fee absent. The cap refuses the file. The log line has counts only | Vitest integration |
| E06-REQ-80, E06-REQ-82, E06-REQ-83 | Admin on SCR-15 with a status filter, then one export click, at 1280 px | One click downloads the whole month. The filter does not remove a row from the file | Playwright |

Verify: One click downloads the whole selected month, including a zero row and a missing row, and the screen filter does not narrow the file.

## References

- parent — _bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-administratora-i-eksporty/epic-panel-administratora-i-eksporty.md
- design — _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md
- design — _bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-administratora-i-eksporty/EXPERIENCE.md#key-flows
- design — _bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-administratora-i-eksporty/EXPERIENCE.md#state-patterns
- design — _bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-administratora-i-eksporty/EXPERIENCE.md#component-patterns
- architecture — _bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-administratora-i-eksporty/joint-e06.md#ad-83--workbook-cell-types
- architecture — _bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-administratora-i-eksporty/joint-e06.md#ad-84--export-columns
- architecture — _bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-administratora-i-eksporty/joint-e06.md#ad-85--zero-missing-and-draft-rows
- architecture — _bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-administratora-i-eksporty/joint-e06.md#ad-86--stream-cap-and-log
- architecture — _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md#testing-standard

## Notes

- Decision: 2026-12-14 05:52 Europe/Warsaw — Story draft. `refined: false` until the owner approves the text. The plan stays `draft`. Depends on story 1 and on E03 story 1.
- Decision: 2026-12-14 06:01 Europe/Warsaw — Owner approved this story. `refined: true`. The plan is `ready-for-dev`. Work has not started. It still waits on story 1 and on E03 story 1.
- Assumption: A few lines may reject a second overlapping export for the same admin (AD-86). That guard is not a new limiter.
- Open question: Which AD-81 indexes are missing waits on the baseline pull. This story does not name the migration files.
- Risk: high. A draft row in the workbook, or a rate column, leaves the system with the administrator.
