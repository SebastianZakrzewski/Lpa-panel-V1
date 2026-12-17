---
id: 14
type: story
title: "UI design branch integration"
parent: epic-panel-lpa-v2
covers: [FR-03, FR-25, FR-61, FR-97, FR-98, FR-99, FR-100, FR-101, FR-102, FR-103, FR-104, FR-105, FR-114, FR-117, FR-118, FR-119, FR-120, FR-122, FR-123, FR-124, FR-125, FR-126, FR-127, NFR-08]
invariants: [INV-10, INV-11]
context: [_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v3-delta.md, _bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v3-delta.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/ux-audit-branding-ui-2026-12-17.md, origin/cursor/ui-design, docs/engineering/implementation/autonomous-decisions.md]
after: [13]
refined: false
hitl: true
risk: high
---

# UI design branch integration

## Description

Merge `origin/cursor/ui-design` into a branch from `integration/panel-v1`, resolving merge conflicts (**~26** at last estimate) by **keeping branch UI/UX** and **integration server hardening from PR #60** (`fetchWorkshopForTrainer`, `validateStoredReportMonthOnUpdate`, related tests). Apply Winston decisions **W1–W7**. Deliver photographic hub shell, Rozliczenia read hub, admin `/admin/export`, extended trainer profile with avatar bucket migration (local/CI only), and add-workshop flow **without** SCR-22. **Do not apply** migration `20251217010000` to owner-listed live databases.

## User path

A trainer signs in to photographic Pulpit, uses Menu on phone, submits months on Raporty, browses workshops on Moje warsztaty, checks Rozliczenia lines with amounts, updates profile (photo and settlement kind), and adds workshops without choosing a month. An administrator downloads both `.xlsx` files from the export hub and existing month toolbars.

## Acceptance criteria

**Merge and shell**

- **Given** integration at merge base, **when** the story branch merges ui-design, **then** trainer rail shows Pulpit, Raporty, Moje warsztaty, Placówki, Rozliczenia; Profil is only in the account menu; header has Menu (mobile), search, and empty notifications bell.
- **Given** a non-trainer session, **when** `/settlements` is requested, **then** response is not-found.

**Report month (W1, W2)**

- **Given** a workshop update payload with a tampered `report_month`, **when** save runs, **then** the server rejects using stored month from DB.
- **Given** multiple open obligation months, **when** the trainer adds from Moje warsztaty header without SCR-22, **then** SCR-07 opens and `report_month` is the newest open month until dates imply another open month per server rules.
- **Given** delivery dates outside stored `report_month`, **when** save runs, **then** Polish field errors appear (FR-25).

**Settlements and profile**

- **Given** trainer A signed in, **when** Rozliczenia loads, **then** only A's settlement lines and rates from RLS-backed reads appear.
- **Given** contract settlement kind, **when** the trainer saves profile, **then** existing company fields are not silently cleared (W3).
- **Given** trainer self, **when** avatar upload runs, **then** admin cannot write `avatar_object_key` (extended `e01-no-admin-trainer-write`).

**Admin export**

- **Given** administrator, **when** `/admin/export` opens, **then** two whole-month downloads are listed; trainer receives not-found.

**Quality**

- Lint clean (`trainer-search-panel` setState-in-effect, `pulpit-panel` component-in-render).
- Three failing unit tests fixed by **labelling** new dropdowns (associate labels), not loosening assertions.
- Calendar Polish locale (W6). Images WebP, no spaced filenames (W5).

## Requirements (machine ids)

- **REQ-01:** Merge shall prefer branch UI for conflict hunks in `app/`, `features/`, `lib/ui/`, and `public/images/` except where W1–W2 require server action/repository logic from integration.
- **REQ-02:** `save-workshop-draft-action` shall implement W1 and W2 and keep FR-25 domain validation.
- **REQ-03:** Protected routes shall include `/reports`, `/settlements`, `/admin/export` per AD-105.
- **REQ-04:** Migration reference `20251217010000` shall ship for local/CI with W3 constraint fix and pgTAP renumber (W7).
- **REQ-05:** pgTAP shall assert `lpa-profile-photos` owner policies and settlements owner SELECT isolation.
- **REQ-06:** E2E shall cover add-workshop without picker (`e08-13` open-months seed adapted), `calendar-day-workshops-dialog`, `require-trainer-report-access`, `/settlements` and `/admin/export` guards, hero WebP regression.
- **REQ-07:** Design-application screenshot check shall compare key hubs to branch baselines at 1280 and 390.
- **REQ-08:** Story shall not weaken `e01-no-admin-trainer-write`; extend for avatar column (W4).

## Dependencies

Story 13 (visual hardening) may land before or in parallel; this story supersedes spike-only scope where v3 delta differs. Docs change request `2026-12-17-ui-design` is the planning source.

## Out of scope

Applying migrations to owner-listed production; admin settlement write workflows; implementing notification feed; reverting to Poppins/244 px shell (audit R-1–R-9) without new owner decision.

## Invariants & Boundaries

- **INV-10**, **INV-11**
- **Risk: high** — large merge, RLS read surface, asset pipeline
- **No live DB apply** on owner list (W7)

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| REQ-02 | Tampered month on update | Rejected | Vitest unit + integration |
| REQ-02 | Add without picker, 2 open months | Newest month on insert | Vitest + Playwright |
| REQ-05 | Trainer B session | No A rows | pgTAP |
| REQ-06 | Trainer hits `/admin/export` | not-found | Playwright |
| REQ-06 | Admin hits `/settlements` | not-found | Playwright |
| REQ-07 | Pulpit / Raporty | Screenshot vs branch baseline | Playwright design check |
| REQ-08 | Admin updates foreign trainer avatar | Denied | Vitest `e01-no-admin-trainer-write` |