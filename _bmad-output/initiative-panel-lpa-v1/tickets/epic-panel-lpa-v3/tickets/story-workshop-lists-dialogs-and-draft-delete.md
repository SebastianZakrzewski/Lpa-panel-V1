---
id: 21
type: story
title: "Workshop lists, dialogs, and draft delete"
parent: epic-panel-lpa-v3
covers: [FR-114, FR-61]
invariants: [INV-10, INV-11]
context: [docs/engineering/implementation/integration-arch-review-2026-12-17.md, _bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v3-delta.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md]
after: [19]
refined: false
hitl: false
risk: medium
---

# Workshop lists, dialogs, and draft delete

## User path

A trainer opens a workshop from Moje warsztaty, from the Raporty month panel, or from the month page. Edytuj opens that workshop’s form. Save or delete from Moje warsztaty returns to `#lista-warsztatow`. Trash on a draft removes it. A refused delete shows the Polish error. A submitted workshop has no trash.

## Rewrite vs stabilize

**Rewrite.** One workshop list component replaces the three copied row blocks in `moje-warsztaty-workshops-section.tsx`, `raporty-hub.tsx`, and `month-report-editor.tsx`. One `WorkshopDetailDialog` serves all three, with an accessible dialog title. Delete failures use one visible error. The action reports a workshop delete that fails after the document delete.

**Stabilize.** `deleteWorkshopAction` keeps the session, trainer role, draft state, owner, and submitted-report checks. It does not write `report_month` (W1, INV-11). No month-picker (W2). Facility archive stays in story 20. Column sets may differ per surface; the component takes columns as props rather than a fourth layout.

## File boundaries

- `features/report/components/moje-warsztaty-workshops-section.tsx`
- `features/report/components/raporty-hub.tsx`
- `features/report/components/month-report-editor.tsx`
- `features/report/components/workshop-detail-dialog.tsx`
- `features/report/components/list-row-delete-button.tsx` (only if the error hook needs a caller contract)
- `features/report/actions/delete-workshop-action.ts`
- `features/report/repositories/workshops-repository.ts`
- `features/report/domain/moje-warsztaty-routing.ts` (return hash only if the helper does not already add `#lista-warsztatow`)
- e2e under `e2e/` for the three lists, plus a unit or integration test for the refused delete

New file allowed: one `features/report/components/workshop-list.tsx` if that is the single list. Do not add a second dialog.

## Requirements

- **REQ-21-01:** Moje warsztaty, the Raporty month panel, and the month page shall render workshop rows through one list component.
- **REQ-21-02:** The workshop dialog shall have an accessible name „Szczegóły warsztatu”.
- **REQ-21-03:** Edytuj shall open `editWorkshop` for that id. From Moje warsztaty, save and delete shall land on `#lista-warsztatow`.
- **REQ-21-04:** A draft row shall offer trash. A submitted workshop shall not.
- **REQ-21-05:** IF delete returns `ok: false`, THEN each list shall show the Polish `formError` and shall leave the row.
- **REQ-21-06:** The action shall refuse a workshop whose trainer is not the session, a non-draft, and a workshop on a submitted report.
- **REQ-21-07:** Delete shall not change `report_month`.

## Acceptance criteria

- Given a draft on Moje warsztaty, when delete succeeds, then the browser is on the workshop list hash and the row is gone.
- Given a submitted workshop, when the list renders, then it has no trash control.
- Given a delete that the server refuses, when the trainer uses trash, then the error text is visible and the row remains.
- Given trainer B’s id for trainer A’s draft, when B calls the action, then A’s workshop remains.

## Tests required

- Unit or integration: owner, draft, and submitted-report guards; `report_month` unchanged.
- Playwright: three entry lists, return hash, hidden trash on submitted, visible error.
- Risk is medium. No migration. No service-role client.

## Out of scope

Facility archive. Phone Menu. Admin chrome. Turning the calendar flag on.
