---
title: Architecture and code review — integration tip 2026-12-17
status: review
created: 2026-12-17
updated: 2026-12-17
tip: integration/panel-v1@3e7547f
range: d170587..3e7547f
---

# Architecture and code review — integration tip 2026-12-17

Winston read every file in `d170587..3e7547f` and the loaders, actions, and components those edits call. This review does not sign off epic E09. It does not authorize a live database write. W1–W7 stay.

Commits on the tip, all pushed:

| Commit | Subject |
| --- | --- |
| `1a1cf80` | Per-hub banner sentences, Placówki hub chrome, calendar and header-add flags off |
| `fad56d2` | Shared 13 px list row, add control on the banner when rows exist |
| `8549514` | Hub detail dialog, `editWorkshop`, return to the workshop list, month date range |
| `3e7547f` | Trash on lists, facility save returns to `/facilities`, sharp mobile WebP |

GitHub Actions run `50075347142` on this tip failed `typecheck`, `lint`, `e2e`, and `build`. `migrations`, `types-drift`, `specs`, `integration`, `pgtap`, `unit`, and `secret-scan` passed. The defects below are what those red jobs are failing on. Story 19 makes the gates green without lint suppression and without weakening W1–W7.

## CI failures

### `workshop.detail` on Raporty rows

`load-moje-warsztaty-hub.ts` builds each selected-month row with `detail: mapWorkshopDetail(...)`. The exported type `MojeWarsztatyHubPanelWorkshop` has no `detail` field. `raporty-hub.tsx` then reads `workshop.detail` (the row click around line 279). Typecheck cannot see the field the loader returns.

**Rewrite, story 19.** Add `detail: WorkshopDetailView` to `MojeWarsztatyHubPanelWorkshop` so the loader return and the hub share one contract. Do not cast. Do not duplicate `mapWorkshopDetail` inside the client component. The month editor already maps detail from the editor view; leave that mapper, and do not invent a second detail shape.

### `react-hooks/set-state-in-effect` in `month-report-editor.tsx`

The effect around line 169 looks up `editWorkshopId` and then calls `setActiveWorkshopId`, `setWorkshopVersion`, `setDraft`, `setComposerOpen`, `setFormError`, and `setFieldErrors`. A ref (`editOpenStarted`) blocks a second run. That is state copied from props. Lint is right to flag it. Do not disable the rule.

**Rewrite, story 19.** Derive the initial composer from `editWorkshopId` and `data.workshops` during render (or from a server-passed initial draft). Reset with a `key` on the editor when `editWorkshopId` or `data.month` changes, instead of an effect that writes state. The earlier effect that calls `reopenWorkshopsMonthlyReportAction` is a real request, not a derived value. Keep that request in one place, with its cancellation flag, and do not fold the edit-form state into it.

### Stale e2e

`e2e/e08-12-design-application.spec.ts` still expects the disabled add control to have `min-height` of at least 44 px and looks for „+ Dodaj warsztat” on `/months`. The header control is behind `SHOW_ADD_WORKSHOP_HEADER_BUTTON = false`. Hub buttons are 32 px. Asserting 44 px would re-introduce the yellow pill.

`e2e/facility-form-v2-filters.spec.ts` keyboard test still focuses `select[name="voivodeship"]` and `.flex.flex-wrap.items-end`. The list filter is a hub pill. `input[name="q"]` is still there.

**Rewrite, story 19.** Point both specs at the controls that render today. Do not skip the tests. Do not turn the flags on to satisfy the old assertion.

## Facility archive (AD-109, amends A-5)

`archiveFacilityAction` is a server action. It uses `createServerSupabaseClient`, `getUser`, `fetchUserRoles`, and `hasTrainerAccess`. The repository update filters `id`, `owner_trainer_id = session`, and `archived_at is null`. RLS `facilities_update_owner` is `owner_trainer_id = auth.uid()` with the same check. Lists still use `.is("archived_at", null)`. Delete of a facility row is not added. W1 and W2 are untouched.

Gaps story 20 must close:

1. **False success.** The update does not `.select()` and does not check a row count. Zero matching rows (another trainer's id, or a second archive) returns `{ error: null }` from the client, and the action returns `ok: true`. Treat zero rows as `Nie znaleziono.`
2. **No confirmation.** The trash handler calls the action immediately. Archive has no restore screen in E09. Require a confirmation dialog. Cancel must not call the action.
3. **Silent failure.** `facility-list.tsx` ignores `result.ok === false`. Show `formError` on the list.
4. **Accessible name.** `FacilityDetailDialog` has no `DialogTitle` / `aria-labelledby`.
5. **Save return.** `onSubmit` pushes `/facilities`, but an effect still replaces to `/facilities/${id}` when `pendingReplaceFacilityIdRef` matches `saved.id`. One navigation: `/facilities`. Remove the detail replace.
6. **Tests.** IDOR: trainer B's action does not change trainer A's `archived_at` and returns not-found. Ownership: only the owner archives. E2E: confirm removes the row; cancel keeps it; a failed action shows the error.

`facilities_update_admin` still lets an admin update any facility, including `archived_at`, through some other client. This action must not take that path. Story 20 does not add an admin archive button.

## Workshop draft delete (W1, W2, INV-11)

`deleteWorkshopAction` checks session, trainer role, UUID, `trainer_id = session`, `state = draft`, and that the month's report is not `submitted`. RLS `workshops_delete_owner_draft` is the same trainer-and-draft predicate. `workshops_delete_admin` exists for admins; this action still refuses a workshop whose `trainer_id` is not the session, so an admin does not delete another trainer's draft through it.

The delete does not write `report_month`. INV-11 and W1 hold. There is no month-picker (W2).

Gaps story 21 must close:

1. List trash in `moje-warsztaty-workshops-section.tsx` and `raporty-hub.tsx` swallows `ok: false`. The month editor already sets `formError`. One visible error path for all three.
2. `deleteWorkshopAndDocument` deletes the document, then the workshop, and returns only the workshop delete. If the workshop delete fails after the document delete, the caller can report failure while the file row is already gone. Story 21 makes the action report that failure and covers it with a test. Do not add a service-role client.
3. E2E: draft delete from each list, return to `#lista-warsztatow` when `returnTo=months`, no trash on a submitted workshop, Polish error when delete is refused.

## Rewrite audit (`1a1cf80`..`3e7547f`)

| Pattern | Where | Story rewrite |
| --- | --- | --- |
| Four copies of list row + absolute trash + dialog open | `facility-list.tsx`, `moje-warsztaty-workshops-section.tsx`, `raporty-hub.tsx`, `month-report-editor.tsx` | Story 21: one workshop list component used by the three workshop surfaces, taking columns, a detail model, and a delete handler that surfaces errors. Story 20: facility list stays its own component (archive, not delete) and uses the same dialog tokens, confirmation, and error line. Do not merge facility archive into the workshop delete action. |
| Effect copies props into composer state | `month-report-editor.tsx` lines 169–184, plus the auto-open effect at line 122 | Story 19, as above. |
| Panel type drops a field the loader sets | `MojeWarsztatyHubPanelWorkshop` vs the `detail` literal | Story 19. |
| Detail dialogs repeat markup and omit an accessible title | `workshop-detail-dialog.tsx`, `facility-detail-dialog.tsx` | Story 21 shares the workshop dialog. Story 20 gives the facility dialog an accessible title. Same chrome tokens. |
| Post-save navigation split | `facility-form.tsx` push plus replace effect | Story 20. One destination: `/facilities`. |
| Client components call server actions directly | Lists are `"use client"` and import the actions. That boundary is allowed. Repositories stay server-side. No new browser Supabase client. | Keep. |
| `primaryActionPillClassName` still 44 px while hub classes are 32 px | `lib/ui/focus-ring.ts` | Story 23. Visual only. Do not change report-month code. |

No new dependency. No schema change in these four commits. Archive writes a column that already existed.

## Docs that were stale

`docs/engineering/implementation/ui-design-integration-status.md` said `8549514` was local and that work after it was uncommitted. Both `8549514` and `3e7547f` are on `origin/integration/panel-v1`. The same note said not to apply `20251217010000` until the owner agreed. The owner recorded on 2026-12-17 that production already has migrations #16–#21, including that file. The handoff, the PRD v3 delta, and this architecture delta now say that. Do not apply the file again.

AD-109 is the amendment to A-5. Story 20 is `risk: high`. Delivery does not merge that story without the architect sign-off the implementation rules already require. This review is the specification, not that sign-off.
