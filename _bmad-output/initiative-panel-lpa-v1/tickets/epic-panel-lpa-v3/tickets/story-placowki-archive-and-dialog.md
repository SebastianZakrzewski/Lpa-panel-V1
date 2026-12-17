---
id: 20
type: story
title: "Placówki archive and dialog"
parent: epic-panel-lpa-v3
covers: [FR-128, FR-10, NFR-08]
invariants: []
context: [_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v3-delta.md, _bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v3-delta.md, docs/engineering/implementation/integration-arch-review-2026-12-17.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md]
after: [19]
refined: false
hitl: true
risk: high
---

# Placówki archive and dialog

## User path

A trainer opens Placówki, reads a row in the detail dialog, edits it, and lands back on `/facilities`. The trash control asks before archiving. Cancel leaves the row. A failure shows „Nie znaleziono.” Another trainer’s facility is unchanged.

## Rewrite vs stabilize

**Rewrite.** One post-save navigation in `facility-form.tsx`: drop the effect that `router.replace`s to `/facilities/{id}`. Archive returns not-found when the update matches zero rows. The list shows that error. Confirmation is a dialog, not `window.confirm` if the hub dialog tokens already exist; use those tokens. `FacilityDetailDialog` gets an accessible title (`DialogTitle` or `aria-labelledby` pointing at the visible name).

**Stabilize.** Session, trainer-role, and `owner_trainer_id` checks stay. RLS `facilities_update_owner` stays. Lists keep `archived_at is null`. No admin archive button. No restore screen. No new column. AD-109 is the rule. This story is risk high: Delivery does not merge it without the architect sign-off the implementation rules require. This story file is not that sign-off.

## File boundaries

- `features/facilities/actions/archive-facility-action.ts`
- `features/facilities/repositories/facilities-repository.ts`
- `features/facilities/components/facility-list.tsx`
- `features/facilities/components/facility-detail-dialog.tsx`
- `features/facilities/components/facility-form.tsx`
- `features/facilities/domain/facility-messages.ts` (confirmation copy only)
- Tests: integration or pgTAP for the update predicate, unit for the zero-row result, e2e for confirm, cancel, and the error line

Do not change workshop delete here.

## Requirements

- **REQ-20-01:** The archive action shall require a session and a trainer role.
- **REQ-20-02:** The update shall match `id`, `owner_trainer_id = session`, and `archived_at is null`.
- **REQ-20-03:** IF the update changes zero rows, THEN the action returns `ok: false` and `formError` „Nie znaleziono.”
- **REQ-20-04:** The trash control shall open a confirmation dialog before the action. Cancel shall not call the action.
- **REQ-20-05:** A failed archive shall show the form error on the list and shall leave the row in place.
- **REQ-20-06:** The facility detail dialog shall expose an accessible name equal to the facility name.
- **REQ-20-07:** A successful facility save shall navigate only to `/facilities`.
- **REQ-20-08:** Trainer B shall not change trainer A’s `archived_at`.

## Acceptance criteria

- Given trainer A’s facility, when trainer B submits A’s id, then A’s `archived_at` is still null and B sees „Nie znaleziono.”
- Given the trash control, when the trainer cancels, then the row remains and no update runs.
- Given a confirmed archive, when it succeeds, then the row leaves the active list and past workshops still name that facility.
- Given a successful save on the facility form, when navigation finishes, then the URL is `/facilities` and not `/facilities/{id}`.
- Given the open detail dialog, when a screen reader queries the dialog name, then it is the facility name.

## Tests required

- Integration or pgTAP: cross-trainer update does not set `archived_at` (IDOR / ownership).
- Unit: zero-row update maps to not-found.
- Playwright: confirm, cancel, visible error, save lands on `/facilities`, dialog name.
- Risk is high. No live database. No new migration.

## Out of scope

Un-archive UI. Admin archive. Workshop lists.
