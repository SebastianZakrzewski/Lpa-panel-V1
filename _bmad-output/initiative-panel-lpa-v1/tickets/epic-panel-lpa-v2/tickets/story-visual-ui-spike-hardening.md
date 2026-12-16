---
id: 13
type: story
title: "Visual UI spike hardening"
parent: epic-panel-lpa-v2
covers: [FR-25, FR-61, FR-97, FR-98, FR-99, FR-100, FR-101, FR-102, FR-103, FR-104, FR-105, FR-114, FR-117, FR-118, FR-119, FR-120, FR-122, FR-111, NFR-08]
invariants: [INV-10, INV-11]
context: [_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v2-delta.md, _bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v2-delta.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md, docs/engineering/implementation/visual-ui-spike-review.md, origin/cursor/visual-ui]
after: [8]
refined: false
hitl: true
risk: high
---

# Visual UI spike hardening

## Description

Land the owner prototype on `origin/cursor/visual-ui` as production-ready UI on `integration/panel-v1`: **Raporty** (`/reports`), refreshed **Moje warsztaty** (calendar, list, workshop detail dialog), expanded **Pulpit**, facility form layout polish, and deferred add-workshop flow — without weakening AD-92 / FR-25 / FR-61. **No apply to live database.** Rebase spike commits onto a new implementation branch; do not merge the spike branch verbatim without review fixes in [`visual-ui-spike-review.md`](../../../../../docs/engineering/implementation/visual-ui-spike-review.md).

## User path

A trainer signs in to Pulpit, opens Raporty to submit a month or edit a report, browses workshops on Moje warsztaty via calendar and list, and adds a workshop without picking a month when only one open month exists.

## Acceptance criteria

**Navigation and routes**

- **Given** a signed-in trainer, **when** they view the rail or mobile bar, **then** they see five destinations: Pulpit, Raporty, Moje warsztaty, Placówki, Profil (pending owner acceptance of UX-F1).
- **Given** a signed-in trainer, **when** they open `/reports` without editor params, **then** they see the Raporty hub (year, month tiles, selected-month panel).
- **Given** legacy URL `/months?month=YYYY-MM…`, **when** the trainer navigates, **then** they are redirected to `/reports` with equivalent params.
- **Given** a user without trainer role, **when** they request `/reports` or `/months`, **then** the panel responds with not-found (no cross-role leak).

**Raporty**

- **Given** an open obligation month selected on Raporty, **when** the trainer adds a workshop from the month panel, **then** SCR-07 opens on `/reports` for that month with a new workshop shell.
- **Given** a submitted month, **when** the trainer selects its tile, **then** they can open read-only or editor rules already defined for submitted reports (not-found / read-only per existing gates).

**Moje warsztaty**

- **Given** workshops with delivery dates in the selected year, **when** the trainer views Moje warsztaty, **then** the calendar highlights those dates and the list respects year and facility filters.
- **Given** a list row or calendar day with a workshop, **when** the trainer activates it, **then** a detail dialog opens and **Edytuj** navigates to SCR-07.
- **Given** no workshops in the filtered year, **when** the list renders, **then** copy reads „Brak warsztatów w wybranym roku.”

**Add workshop (deferred month)**

- **Given** exactly one open non-future month, **when** the trainer taps **+ Dodaj warsztat** from Moje warsztaty (or Raporty header without tile), **then** SCR-07 opens for that month without SCR-22 (FR-118).
- **Given** more than one open non-future month, **when** the trainer taps **+ Dodaj warsztat** without a known month, **then** SCR-22 opens before SCR-07 (FR-117) — spike deviation must be fixed.
- **Given** zero open months, **when** the trainer views the add control, **then** it is disabled with FR-119 helper text.

**Report month (FR-25, FR-61, AD-92)**

- **Given** a new workshop draft, **when** the trainer sets `delivery_date` whose month differs from the stored `report_month`, **then** save is rejected with Polish field errors (domain), not only a database exception.
- **Given** a workshop with both delivery dates set, **when** either date falls outside `report_month`, **then** save is rejected (FR-25).
- **Given** an existing non-admin workshop, **when** save would change `report_month`, **then** save is rejected (INV-11).

**Pulpit**

- **Given** a trainer on Pulpit, **when** the page loads, **then** year KPIs and „Do uzupełnienia” render with no money amount (FR-104), and gap rows for months link to Raporty.
- **Given** hero art configured for the current month, **when** Pulpit loads, **then** the image uses `next/image` and optimised assets (not a multi-megabyte PNG).

**Facility form**

- **Given** a trainer on facility detail, **when** the form renders, **then** section cards and completeness hint match spike layout without breaking save validation.

## Requirements (machine ids)

- **E08-13-REQ-01:** Trainer nav shall expose `/reports` labelled „Raporty” and five destinations as per accepted UX-F1.
- **E08-13-REQ-02:** Raporty shall host the month tile grid and selected-month actions previously specified for Moje warsztaty „Widok miesięczny”.
- **E08-13-REQ-03:** Moje warsztaty shall host calendar + list + workshop detail dialog; it shall not host the obligation month grid.
- **E08-13-REQ-04:** Add-workshop shall implement FR-117–FR-120 and FR-114 entry points per EXPERIENCE (post-review), including SCR-22 when multiple open months.
- **E08-13-REQ-05:** `save-workshop-draft-action` shall enforce FR-25 in domain validation before write.
- **E08-13-REQ-06:** New workshop `report_month` shall follow `visual-ui-spike-review.md` report-month rule (resolve from start date on insert, immutable thereafter for non-admin).
- **E08-13-REQ-07:** Pulpit gap links and reminder/deep links shall target Raporty where the UX expects month obligation (audit `render-reminder-mail.ts` and pulpit domain).
- **E08-13-REQ-08:** Pulpit hero assets shall use optimised images per review (WebP, reasonable byte size).
- **E08-13-REQ-09:** Keyboard users shall reach Raporty tiles, Moje warsztaty calendar/list/dialog, and Pulpit controls (NFR-08).

## Dependencies

Stories 6, 7, and 8 (editor, domain, Pulpit baseline). Owner acceptance of UX-F1 (five nav items) and autonomous decisions dated 2026-12-16 in `autonomous-decisions.md`.

## Out of scope

Merging `origin/cursor/visual-ui` without hardening; live Supabase migration apply; changing submit RPC semantics; admin UI redesign; new HTML mockups (spike UI remains reference until mockup refresh).

## Invariants & Boundaries

- Binding invariants: `INV-10`, `INV-11`
- Governing decisions: AD-92, AD-97, AD-98
- **Risk: high** — IA split, report-month validation, and e2e screenshot updates
- **No live DB changes.** If a migration is ever required to relax FR-25, that is a separate owner-only story; this story assumes schema from `20251216130000_e08_03_report_month_workshop_columns.sql` stands.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E08-13-REQ-02, E08-13-REQ-03 | Trainer with obligations and workshops | Raporty shows tiles; Moje warsztaty shows calendar + list + dialog | Vitest integration, Playwright 1280 and 390 |
| E08-13-REQ-04 | 0, 1, and 2+ open months | Disabled helper, direct SCR-07, or SCR-22 | Vitest unit, Playwright |
| E08-13-REQ-05, E08-13-REQ-06 | Delivery date in wrong month on draft | Polish field error; no silent DB error | Vitest unit |
| E08-13-REQ-07, E08-13-REQ-08 | Pulpit gaps and hero | Links to `/reports`; hero via `next/image` | Playwright, unit |
| E08-13-REQ-09 | Keyboard-only | Focus order on Raporty, Moje warsztaty, dialogs | Playwright |
| Screenshots | Visual regression | Updated `e2e/e08-12-screenshots.spec.ts` baselines for new IA | Playwright screenshot job |

Required test layers: **unit** (routing, `resolveWorkshopReportMonth`, FR-25 validation, pulpit domain), **integration** (loaders, redirects, save action), **e2e** (flows above + screenshot spec), existing **pgTAP** unchanged unless a migration is added (not expected).

## Files touched (expected)

- `app/(trainer)/reports/page.tsx`, `app/(trainer)/months/page.tsx`, `app/(trainer)/pulpit/page.tsx`
- `features/account/trainer-panel-nav-items.ts`
- `features/report/components/*` (hub, calendar, dialog, pulpit, raporty)
- `features/report/domain/*` (routing, pulpit, workshop-report, calendar)
- `features/report/server/load-*`, `features/report/actions/save-workshop-draft-action.ts`
- `features/facilities/components/facility-form.tsx`
- `proxy.ts`
- `public/images/pulpit/*` (optimised hero assets)
- `e2e/e08-07-moje-warsztaty.spec.ts`, `e2e/e08-08-pulpit.spec.ts`, `e2e/e08-12-screenshots.spec.ts`, `e2e/report-*-mobile.spec.ts`
- `tests/unit/e08-07-moje-warsztaty.test.ts`, `tests/unit/e08-08-pulpit.test.ts`, `tests/unit/report-domain.test.ts`

## References

- review — `docs/engineering/implementation/visual-ui-spike-review.md`
- spike — `origin/cursor/visual-ui` @ `d59a58e`
- parent — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-lpa-v2/epic-panel-lpa-v2.md`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md`

## Notes

- Decision: 2026-12-16 — Sally/Winston spike review on branch `docs/visual-ui-spike-review`. `refined: false`, `hitl: true`, **risk: high** until owner accepts UX-F1 and report-month rule.
- Do **not** apply migrations to production from this story.