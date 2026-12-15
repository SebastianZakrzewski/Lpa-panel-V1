---
title: "E04 timing and statuses"
template: arch-epic
status: draft
created: 2026-12-14
updated: 2026-12-14
sources:
  - ../epic-terminy-i-statusy.md
  - ../../../initiative-panel-lpa-v1.md
  - ../../../prd-panel-lpa-v1/prd-panel-lpa-v1.md
  - ../../../architecture-panel-lpa-v1/architecture-panel-lpa-v1.md
  - ../../../architecture-panel-lpa-v1/schema-map-panel-lpa-v1.md
  - ../../../ux-system-panel-lpa-v1/EXPERIENCE.md
  - ../../../ux-system-panel-lpa-v1/DESIGN.md
  - ../ux-epic-terminy-i-statusy/EXPERIENCE.md
companions: []
---

# E04 timing and statuses

Epic technical design for [Terminy i statusy](../epic-terminy-i-statusy.md). Parent spine: [Architecture spine — Panel LPA v1](../../../architecture-panel-lpa-v1/architecture-panel-lpa-v1.md) and [Schema map — Panel LPA v1](../../../architecture-panel-lpa-v1/schema-map-panel-lpa-v1.md). Local decisions are AD-62 through AD-65. Parent AD-1 through AD-20 stay in the spine. E01 holds AD-21 through AD-37. E02 holds AD-38 through AD-42 and reserved AD-43 through AD-49. E03 may use AD-50 through AD-61. This file does not reuse those numbers.

The owner accepted this pack on 2026-12-14 05:17 Europe/Warsaw and chose this short note instead of a separate full review. This file stays draft until the owner commits the `lpa` baseline pull. This epic adds no column. The pull still supplies the two counts in [Open questions](#open-questions).

## Table of Contents

- [Context and inherited spine](#context-and-inherited-spine)
- [Codebase grounding](#codebase-grounding)
- [Story seam contracts](#story-seam-contracts)
- [Data schema and migrations](#data-schema-and-migrations)
- [Component and state flows](#component-and-state-flows)
- [AI and probabilistic boundaries](#ai-and-probabilistic-boundaries)
- [Invariants and decisions](#invariants-and-decisions)
- [Stack](#stack)
- [Spine impact and deferred](#spine-impact-and-deferred)
- [Open questions](#open-questions)

## Context and inherited spine

The epic ticket is [Terminy i statusy](../epic-terminy-i-statusy.md). The product contract is the PRD [Panel LPA v1](../../../prd-panel-lpa-v1/prd-panel-lpa-v1.md). Screens are the epic [EXPERIENCE.md](../ux-epic-terminy-i-statusy/EXPERIENCE.md). Tokens stay in the parent [DESIGN.md](../../../ux-system-panel-lpa-v1/DESIGN.md).

This epic owns month class (CAP-5). It moves OKR-1 and OKR-2. Neither OKR has a numeric Passable band or a numeric Good band. E06 is the measuring instrument. This epic adds no latency budget.

Driving requirements: mark a submit after the 5th as late (FR-31), keep that submit allowed (FR-32, INV-8), start the obligation in the registration month (FR-33), keep that month ordinary (FR-34), require each earlier 2026 month when registration is in 2026 (FR-35, FR-36), omit 2026 when registration is in 2027 (FR-37), and show stage, kind, and timing together (FR-38).

Binding parent decisions, read-only:

| ID | Short title | What E04 inherits |
| --- | --- | --- |
| AD-10 | Report lifecycle | Timing is computed in Europe/Warsaw. Late still submits. Only `lpa.submit_monthly_report` sets `submitted` |
| AD-20 | Calendar and identifiers | A month is a `date` on day 1. Deadline math uses Europe/Warsaw |
| AD-32 | Signup defaults trigger | The app does not write `first_reporting_month`. A null insert receives the Warsaw month of `created_at` |
| V-02 | Pure domain | The action reads, calls the domain, then writes. The domain does no I/O |
| D1–D15, V-01, V-03–V-06 | Spine finals | Not reopened. Submit, files, licence freeze, and edit-after-submit stay in E03 |

`lpa.app_config.reporting_deadline_day` is 5. `reporting_start_month` is 2026-01-01 (assumption A-10). Warsaw dates use `@internationalized/date`. Storage stays UTC.

## Codebase grounding

No application code exists yet. The spine assigns E04 to `features/report/domain/` with no new package. E03 reserves the timing-chip place and does not classify the month. This epic fills that place.

The domain tests use an injected clock and no database. The testing standard names the values `on_time`, `late`, and `backlog`. Addresses in fixtures use `@example.com`. Tests contain no rate and no currency amount.

## Story seam contracts

No `contract.yaml`. One function, `classifyMonths`, lives in `features/report/domain/`. The month list, the report screen, E05, and E06 call it. E03 does not add a second classifier.

Inputs:

| Input | Type | Rule |
| --- | --- | --- |
| `firstReportingMonth` | `date` or null | Day 1. Null returns no months (AD-65) |
| `finalReportingMonth` | `date` or null | Ignored. A null does not end the window (OD-11). A non-null value also does not end it until the owner decides |
| `now` | injected instant | Used for an open month and for the list end |
| `deadlineDay` | integer | From `reporting_deadline_day`. v1 is 5 |
| `reportingStartMonth` | `date` | 2026-01-01 |
| `reports` | list | Each item is `month` plus `submittedAt` or null |

Output: a list of `{ month, timing }`. `timing` is `on_time`, `late`, or `backlog`. The list is empty when `firstReportingMonth` is null.

Window (AD-63):

- End is the Warsaw civil month of `now`. No later month appears.
- Ordinary months run from the later of `firstReportingMonth` and `reportingStartMonth` through that end.
- When `firstReportingMonth` falls in 2026, the list also includes January 2026 through the month before `firstReportingMonth`, floored at `reportingStartMonth`. Those months are `backlog`.
- A 2027 registration includes no 2026 month. A 2027 month before registration is absent, not `backlog`.

Class (AD-64):

- `backlog` wins over the clock.
- Otherwise the instant is `submittedAt` when set, and `now` when the report is open.
- Compare Warsaw civil dates. The whole of day `deadlineDay` in the next month is `on_time`. `late` starts at 00:00 on the next Warsaw civil day.
- The three values are mutually exclusive.

Chip words are not a second function. `on_time` is „W terminie”. `late` is „Spóźniony”. `backlog` is „Zaległy”. There is no chip „Zwykły”.

## Data schema and migrations

This epic adds no table, column, index, policy, or function in SQL, except the E03 floor defect fix in story 4.2 (Winston, 2026-12-15): one forward migration replaces `lpa.choose_zero_monthly_report` month-floor logic only. It does not add a timing column and it does not add a SQL view.

`first_reporting_month` stays the E01 column. `submitted_at` stays the E03 submit timestamp. `final_reporting_month` stays unread as an end date.

Rollback of story 4.2 reapplies the prior `choose_zero_monthly_report` from `20251215120200_e03_zero_choice.sql`. Other E04 stories still ship no migration file.

## Component and state flows

No new route. SCR-03 and SCR-07 already belong to E03. This epic reads `classifyMonths` in the server component and paints the chip.

```mermaid
stateDiagram-v2
  [*] --> OnTime: obligation month before day 6
  OnTime --> Late: Warsaw day 6, not backlog
  [*] --> Backlog: earlier 2026 month
  Backlog --> Backlog: day 6 does not change class
  Late --> Late: submit still sets submitted
```

A skipped backlog month stays stage Brak. Other months stay open. Submit gates for a missing file or an incomplete facility stay in E03. Lateness is not one of those gates.

## AI and probabilistic boundaries

<!-- settled out: E04 adds no LLM, RAG, agent loop, or other probabilistic component. The spine records the same limit for Panel LPA v1. -->

## Invariants and decisions

OKR-1 and OKR-2 have no numeric band. None of these rules invents one. Each rule was checked against late submit (INV-8). A conflict with a parent decision is listed under spine impact. There is no new latency number.

### AD-62 — Pure classifier

- **Status:** Accepted by the owner 2026-12-14 05:17 Europe/Warsaw
- **Binds:** E04, E05, E06
- **Prevents:** a timing column, a SQL view, and a second classifier in E03
- **Rule:** `classifyMonths` in `features/report/domain/` is the only month classifier. It is pure and takes an injected clock. The month list, the report screen, E05, and E06 call it. It does no I/O.
- **Why:** V-02 and the E04 row in the spine. A stored class goes stale when a draft crosses day 5.

### AD-63 — Obligation window

- **Status:** Accepted by the owner 2026-12-14 05:17 Europe/Warsaw
- **Binds:** E04, E05
- **Prevents:** a future month on the list, and a 2026 month for a 2027 registration
- **Rule:** The list ends at the current Warsaw month. It starts at the registration month, floored at 2026-01-01. A 2026 registration also lists each earlier 2026 month as backlog. A null `finalReportingMonth` does not trim the list.
- **Why:** FR-33, FR-35, and FR-37. The deadline of the current month is day 5 of the next month, so the current month stays on the list.

### AD-64 — Civil date and backlog

- **Status:** Accepted by the owner 2026-12-14 05:17 Europe/Warsaw
- **Binds:** E04, E05
- **Prevents:** a fixed UTC offset, and a backlog month that becomes late after day 5
- **Rule:** Compare Warsaw civil dates from `@internationalized/date`. The whole of day 5 of the next month is `on_time`. `late` starts at 00:00 on day 6. Backlog wins over that clock. An open report uses `now`. A submitted report uses `submitted_at`.
- **Why:** FR-31 matches the spine line „after 23:59:59 on the 5th” when the comparison is the civil date. Europe/Warsaw changes offset.

### AD-65 — Null registration month

- **Status:** Accepted by the owner 2026-12-14 05:17 Europe/Warsaw
- **Binds:** E04
- **Prevents:** a guessed month, and an app write to `first_reporting_month`
- **Rule:** A null `firstReportingMonth` returns no months. The screen shows „Brak miesięcy obowiązku.” The function does not derive a month from `created_at`. The app does not write the column.
- **Why:** AD-32 already forbids that write. New rows are covered. Existing nulls wait for the owner count.

## Stack

Inherited pins stay in the spine table. Re-check them at implementation. This epic adds no package, no route, and no new stack pin. `@internationalized/date` stays the Warsaw calendar, as the spine already pins it. The spine quality gates cover this epic. Playwright for the trainer timing journeys runs in that same end-to-end job, on a mobile viewport.

## Spine impact and deferred

The parent spine needs no amendment. Contract index: no new row. The month-class row already points at `features/report/domain/`.

| Deferred | Owner | When |
| --- | --- | --- |
| Backfill rule for a null `first_reporting_month` | Owner, from a count only | The baseline pull reports a count above zero |
| Whether a non-null `final_reporting_month` ends the obligation | Owner, from a count only | The baseline pull reports a count above zero. Until then the function ignores the column |
| Admin matrix chrome | E06 | E06 paints the chip word this function returns |
| Reminder send | E05 | E05 skips `backlog` using this function |
| Route files and component files | `bmad-build` | At implementation |

## Open questions

| Question | Who answers | Needed by |
| --- | --- | --- |
| Owner baseline pull of schema `lpa` | Owner | This note stays draft until that SQL is in the repo. E04 still adds no column |
| Count of trainers with a null `first_reporting_month` | Owner, counts only, no row contents | Launch backfill. New rows are already covered by AD-32. A null lists no months (AD-65) |
| Count of trainers with a non-null `final_reporting_month` | Owner, counts only, no row contents | Whether that month ends the obligation (OD-11). This epic does not end the window |
