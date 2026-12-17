---
id: 15
type: story
title: "Trainer report path"
parent: epic-panel-lpa-v2
covers: [FR-25, FR-61, FR-97, FR-98, FR-99, FR-100, FR-101, FR-102, FR-103, FR-104, FR-105, FR-111, FR-114, FR-117, FR-118, FR-119, FR-120, FR-122, NFR-08]
invariants: [INV-10, INV-11]
context: [_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v3-delta.md, _bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v3-delta.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md, docs/engineering/implementation/autonomous-decisions.md, docs/engineering/implementation/ui-design-arch-review.md]
after: [14]
refined: false
hitl: true
risk: high
---

# Trainer report path

## User path

A trainer opens Pulpit, then Raporty, then Moje warsztaty. Pulpit shows counts and no money total. Raporty is the month grid and the month editor. Moje warsztaty is the calendar, the list, and the detail dialog. Adding a workshop from the list header or from a facility does not show a month picker. The server chooses `report_month`. Saving a date outside that month shows a Polish field error. The calendar uses Polish month and weekday labels, and the week starts on Monday.

## Requirements

- **REQ-15-01:** Pulpit shall show the branch layout and shall not show a money total.
- **REQ-15-02:** Raporty shall open the month obligation grid and the month editor.
- **REQ-15-03:** Moje warsztaty shall offer calendar, list, and detail dialog.
- **REQ-15-04:** The panel shall not mount SCR-22.
- **REQ-15-05:** On insert the server shall set `report_month` from the delivery start when that month is open.
- **REQ-15-06:** On insert the server shall otherwise use the newest open non-future obligation month.
- **REQ-15-07:** On update the server shall load `report_month` from the database.
- **REQ-15-08:** The server shall reject a client `report_month` that differs from the stored month.
- **REQ-15-09:** The server shall reject delivery dates outside the stored report month with a Polish field error.
- **REQ-15-10:** The workshop calendar shall use locale `pl-PL`.
- **REQ-15-11:** The workshop calendar week shall start on Monday.
- **REQ-15-12:** The workshop calendar shall not show the English strings Today or Date.

## Acceptance criteria

- Given a workshop update whose payload changes `report_month`, when save runs, then the stored month is unchanged and the action rejects the change.
- Given two open obligation months and no delivery start, when the trainer adds a workshop from Moje warsztaty, then SCR-07 opens and the stored month is the newest open non-future month.
- Given a delivery start in another open month on that insert, when save runs, then `report_month` is that delivery month.
- Given a delivery date outside the stored month, when save runs, then the field error is Polish.
- Given the calendar, when it renders, then weekday headers start on Monday and the visible chrome is Polish.
- Given Pulpit, when it renders, then no money total is shown.

## Tests required

- Restore the PR #60 unit and integration tests for `fetchWorkshopForTrainer` and `validateStoredReportMonthOnUpdate`. A tampered month must fail.
- Unit tests for W2 insert month choice and for FR-25 Polish errors.
- Unit test that the calendar locale is `pl-PL` and the first weekday is Monday.
- Playwright: add workshop from Moje warsztaty does not show „Za który miesiąc?”. Adapt the open-months seed used by `e08-13`.
- Risk is high. One full `bmad-code-review` on composer-2.5 with `{"fast":"false"}`. Pre-push gate before push. See `docs/engineering/process/implementation-workflow.md`.

## Files likely touched

- `features/report/actions/save-workshop-draft-action.ts`
- `features/report/domain/workshop-report.ts`
- `features/report/repositories/workshops-repository.ts`
- `features/report/components/moje-warsztaty-calendar-panel.tsx`
- `lib/ui/components/application/date-picker/calendar.tsx` only for the locale and the Polish chrome used by this calendar
- Pulpit, Raporty, and Moje warsztaty components that story 14 did not already copy
- Matching unit, integration, and Playwright specs

## Reuse

Reuse Pulpit, Raporty, and Moje warsztaty UI from `cursor/ui-design` at `b2bcb0c`. Reuse `fetchWorkshopForTrainer` and `validateStoredReportMonthOnUpdate` from integration (PR #60) or from PR #62 if those functions still reject a tampered month. Do not reuse the branch update path that copies `input.reportMonth` when a workshop id is set. Do not reuse the branch calendar without a locale.

## Dependency order

After story 14. Before story 16 in the build order. Does not need the profile migration.

## Risk

High. A wrong month breaks INV-11 and the submit join on `report_month`. One review round, then Winston decides. No live database apply.

## Invariants

- **INV-10 — One report**
- **INV-11 — Workshop month**

## Out of scope

Avatar, settlement ledger, export names, WebP encode.

## Notes

- Check beyond the criteria: integration test with a client month that is a different open month, not only a malformed string.
- Findings AR-7 and UX-8.
