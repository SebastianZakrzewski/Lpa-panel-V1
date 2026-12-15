---
id: 2
type: story
title: "Miesiąc bez warsztatów"
parent: epic-raport-miesiaca-i-warsztaty
covers: [FR-15, FR-16, FR-60]
okrs: [OKR-1]
invariants: [INV-6, INV-10]
context: [_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md, _bmad-output/initiative-panel-lpa-v1/tickets/epic-raport-miesiaca-i-warsztaty/ux-epic-raport-miesiaca-i-warsztaty/EXPERIENCE.md, _bmad-output/initiative-panel-lpa-v1/tickets/epic-raport-miesiaca-i-warsztaty/ux-epic-raport-miesiaca-i-warsztaty/ux-epic-raport-miesiaca-i-warsztaty.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/raport-szkic.html, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/raport-szkic-mobile.html, _bmad-output/initiative-panel-lpa-v1/tickets/epic-raport-miesiaca-i-warsztaty/arch-epic-raport-miesiaca-i-warsztaty/arch-epic-raport-miesiaca-i-warsztaty.md, _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md]
after: [1]
refined: true
hitl: false
risk: high
---

# Miesiąc bez warsztatów

## Description

A trainer files a zero report for a month that has no workshops, and cannot open a second report for that month.

## Requirements

- **E03-REQ-120 — Zero only when empty:** The zero action shall show only when the workshop list is empty.
- **E03-REQ-121 — Set zero:** WHEN the trainer presses „Brak warsztatów w tym miesiącu”, the panel shall set kind to zero.
- **E03-REQ-122 — Does not submit:** That press shall not submit the report.
- **E03-REQ-123 — Zero chip:** WHEN kind is zero, the panel shall show the chip „Zerowy”.
- **E03-REQ-124 — Hide fields:** WHEN kind is zero, the panel shall hide the workshop fields.
- **E03-REQ-125 — Enable submit:** WHEN kind is zero and no gap remains, the panel shall enable „Złóż raport”.
- **E03-REQ-126 — Same function:** The zero report shall use the same submit function as a workshop report.
- **E03-REQ-127 — Same chip place:** The zero report shall reserve the same timing-chip place as a workshop report.
- **E03-REQ-128 — No timing words:** This story shall not write the late, ordinary, or backlog words.
- **E03-REQ-129 — Hide while workshops:** IF any workshop remains, THEN the panel shall hide the zero action.
- **E03-REQ-130 — Show after last delete:** WHEN the trainer deletes the last workshop, the panel shall show the zero action again.
- **E03-REQ-131 — No second open:** The panel shall not open a second report for that trainer and month.
- **E03-REQ-132 — Open existing:** IF a report row already exists for that month, THEN the panel shall open that row.
- **E03-REQ-133 — No second insert:** The panel shall not insert a second monthly report row for that month.
- **E03-REQ-134 — Zero snapshot:** A zero submit shall write one report revision snapshot through the same function.
- **E03-REQ-135 — Zero read only:** The panel shall keep a submitted zero report read-only.
- **E03-REQ-136 — Zero sentence:** The submitted zero screen shall show „Raport złożony. Poprawki przyjmuje Fundacja poza panelem.”
- **E03-REQ-137 — No migration:** This story shall add no migration.

## Invariants & Boundaries

- Binding invariants: `INV-6` (no accept or return), `INV-10` (one report for the trainer and the month).
- Must not change: the workshop submit path, the phase-1 migrations, and the file rules from story 1.
- Must not change: E04 timing words. This story only reserves the chip place.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E03-REQ-120, E03-REQ-121, E03-REQ-122, E03-REQ-123, E03-REQ-124, E03-REQ-125, E03-REQ-129, E03-REQ-130 | An empty month, then one workshop, then delete of that last workshop | The zero action shows, sets kind to zero, and does not submit by itself. It hides while a workshop remains and returns after the last delete | Playwright, mobile |
| E03-REQ-126, E03-REQ-127, E03-REQ-128, E03-REQ-134, E03-REQ-135, E03-REQ-136 | Zero chosen, then submit | The same submit function writes one snapshot. The chip place is reserved and the timing words are absent. The screen is read-only | pgTAP and Playwright, mobile |
| E03-REQ-131, E03-REQ-132, E03-REQ-133 | A month that already has a report row | The panel opens that row and inserts no second row | Vitest integration and pgTAP |
| E03-REQ-137 | REQ-137 deviation | Additive migration `20251215120200` (Winston 2026-12-15): zero-choice RPCs + guard branch | pgTAP `005`/`006`, review AD row |

Verify: On a mobile viewport a trainer with no workshops chooses the zero action, submits, and cannot open a second report for that month.

## References

- parent — _bmad-output/initiative-panel-lpa-v1/tickets/epic-raport-miesiaca-i-warsztaty/epic-raport-miesiaca-i-warsztaty.md
- design — _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md
- design — _bmad-output/initiative-panel-lpa-v1/tickets/epic-raport-miesiaca-i-warsztaty/ux-epic-raport-miesiaca-i-warsztaty/EXPERIENCE.md#screens-and-routes
- design — _bmad-output/initiative-panel-lpa-v1/tickets/epic-raport-miesiaca-i-warsztaty/ux-epic-raport-miesiaca-i-warsztaty/EXPERIENCE.md#key-flows
- design — _bmad-output/initiative-panel-lpa-v1/tickets/epic-raport-miesiaca-i-warsztaty/ux-epic-raport-miesiaca-i-warsztaty/EXPERIENCE.md#state-patterns
- design — _bmad-output/initiative-panel-lpa-v1/tickets/epic-raport-miesiaca-i-warsztaty/ux-epic-raport-miesiaca-i-warsztaty/EXPERIENCE.md#component-patterns
- design — _bmad-output/initiative-panel-lpa-v1/tickets/epic-raport-miesiaca-i-warsztaty/ux-epic-raport-miesiaca-i-warsztaty/EXPERIENCE.md#microcopy-and-accessibility
- design — _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/raport-szkic.html
- design — _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/raport-szkic-mobile.html
- architecture — _bmad-output/initiative-panel-lpa-v1/tickets/epic-raport-miesiaca-i-warsztaty/arch-epic-raport-miesiaca-i-warsztaty/arch-epic-raport-miesiaca-i-warsztaty.md#story-seam-contracts
- architecture — _bmad-output/initiative-panel-lpa-v1/tickets/epic-raport-miesiaca-i-warsztaty/arch-epic-raport-miesiaca-i-warsztaty/arch-epic-raport-miesiaca-i-warsztaty.md#data-schema-and-migrations
- architecture — _bmad-output/initiative-panel-lpa-v1/tickets/epic-raport-miesiaca-i-warsztaty/arch-epic-raport-miesiaca-i-warsztaty/arch-epic-raport-miesiaca-i-warsztaty.md#ad-50--second-submit
- architecture — _bmad-output/initiative-panel-lpa-v1/tickets/epic-raport-miesiaca-i-warsztaty/arch-epic-raport-miesiaca-i-warsztaty/arch-epic-raport-miesiaca-i-warsztaty.md#ad-54--licence-amount-is-sql
- architecture — _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md#testing-standard
- architecture — _bmad-output/initiative-panel-lpa-v1/tickets/epic-raport-miesiaca-i-warsztaty/arch-epic-raport-miesiaca-i-warsztaty/arch-epic-raport-miesiaca-i-warsztaty.md#ad-55--empty-save-is-not-a-zero-report

## Notes

- Decision: 2026-12-14 05:04 Europe/Warsaw — Story draft. `refined: false` until the owner approves the text. The plan stays `draft`. This story waits on story 1.
- Decision: 2026-12-14 05:24 Europe/Warsaw — Owner approved this story. `refined: true`. The plan is `ready-for-dev`. Work has not started. It still waits on story 1.
- Decision: 2026-12-15 | E03.2 | Decision: Winston under owner autonomy 2026-12-15: accept additive migration (REQ-137 deviation found during implementation) with tightened guard branch and RPCs | B: no-migration toggle (impossible under the baseline guard) | baseline guard only allows open->submitted in submit ctx | https://github.com/SebastianZakrzewski/Lpa-panel-V1/pull/27
- Decision: 2026-12-15 — Test-fixture: `cleanupTrainerAndFacilities` removes ephemeral cleanup-admin rows after postgres deletes.
- Assumption: The timing chip place is visible and empty of E04 words. Story 1 already reserved that place on the month list.
