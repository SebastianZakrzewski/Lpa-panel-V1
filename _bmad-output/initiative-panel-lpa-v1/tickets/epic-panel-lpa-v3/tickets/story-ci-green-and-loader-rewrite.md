---
id: 19
type: story
title: "CI green and loader rewrite"
parent: epic-panel-lpa-v3
covers: [FR-114, NFR-08]
invariants: [INV-11]
context: [docs/engineering/implementation/integration-arch-review-2026-12-17.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/ux-validation-integration-2026-12-17.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md]
after: []
refined: false
hitl: false
risk: medium
---

# CI green and loader rewrite

## User path

A trainer opens Raporty, selects a month that has workshops, and the month panel renders. From a link with `editWorkshop`, the month page opens that workshop’s form without a flash of the closed editor. Keyboard and filter tests follow the controls that are on the screen.

## Rewrite vs stabilize

**Rewrite.** `MojeWarsztatyHubPanelWorkshop` gains `detail`. The edit-open effect in `month-report-editor.tsx` (the `setState` block around line 178) is replaced by derived initial state or a `key` reset. The two stale e2e specs are rewritten to the current controls.

**Stabilize.** The loader’s `mapWorkshopDetail` call stays. The zero-report reopen request stays a single cancellable effect. Flags stay false. No month-picker. No lint suppression.

## File boundaries

- `features/report/server/load-moje-warsztaty-hub.ts`
- `features/report/components/raporty-hub.tsx`
- `features/report/components/month-report-editor.tsx`
- `e2e/e08-12-design-application.spec.ts`
- `e2e/facility-form-v2-filters.spec.ts`
- Unit tests next to the editor only if the derived initial draft needs one

Do not edit facility archive, the phone Menu, or admin chrome in this story.

## Requirements

- **REQ-19-01:** `MojeWarsztatyHubPanelWorkshop` shall include `detail: WorkshopDetailView`.
- **REQ-19-02:** The Raporty month-panel row click shall pass that `detail` into `WorkshopDetailDialog` with no cast.
- **REQ-19-03:** Opening `editWorkshop` shall set the composer from the matching workshop during the first render, not from an effect that calls `setState`.
- **REQ-19-04:** The story shall not disable `react-hooks/set-state-in-effect`.
- **REQ-19-05:** `e08-12` shall stop requiring `min-height` of 44 px and shall not require the hidden header add pill on `/months`.
- **REQ-19-06:** The facility-list keyboard spec shall focus the hub voivodeship pill, not `select[name="voivodeship"]`.
- **REQ-19-07:** `npm run typecheck`, `npm run lint`, and `npm run build` shall pass on the integration tip after this story.

## Acceptance criteria

- Given a month panel row, when the trainer activates it, then the detail dialog opens with that workshop’s termin and facility.
- Given `?editWorkshop=` for a draft on that month, when the page loads, then the composer is open on that workshop and no effect-setState lint fires in `month-report-editor.tsx`.
- Given `/months` with the header add flag false, when e2e runs, then it does not look for a 44 px yellow pill.
- Given the facility list, when the keyboard spec tabs from search, then focus lands on the voivodeship pill.

## Tests required

- Typecheck covers REQ-19-01 and REQ-19-02.
- Lint covers REQ-19-03 and REQ-19-04.
- Rewrite `e2e/e08-12-design-application.spec.ts` and `e2e/facility-form-v2-filters.spec.ts`.
- Risk is medium: pre-push gate and CI. No migration.

## Out of scope

Delete error copy, archive confirmation, Menu identity, admin parity. Those are stories 20–23.
