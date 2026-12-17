---
status: active
track: FEATURE
slug: 2026-12-17-integration-e09
opened: 2026-12-17
current_phase: step 1 docs drafted; epic not signed off
---

# Change request: integration tip hardening (E09)

## Approvals

| Gate | Approver | Date | Notes |
| --- | --- | --- | --- |
| Track selected | Owner commits on `integration/panel-v1` | 2026-12-17 | `1a1cf80`, `fad56d2`, `8549514`, `3e7547f` above `d170587`. |
| Planning artifacts | | | UX validation, architecture review, PRD v3 and architecture v3 updates, E09 stories. `refined` stays false. |
| Epic stories (batch) | | | Not signed off. This change request does not start implementation. |

## Artifacts

- UX validation: `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/ux-validation-integration-2026-12-17.md`
- DESIGN / EXPERIENCE: same folder, updated to the tip
- Architecture review: `docs/engineering/implementation/integration-arch-review-2026-12-17.md`
- Architecture delta: `_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v3-delta.md` (AD-109 amends A-5)
- PRD delta: `_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v3-delta.md` (FR-128)
- Tickets: `epic-panel-lpa-v3` stories 19–23
- Readiness: `_bmad-output/change-requests/2026-12-17-integration-e09/readiness-check.md`
- Tip: `integration/panel-v1` at `3e7547f`
- Prototype leftover source: `origin/cursor/ui-design` at `b2bcb0c`. Do not merge it.

## Next step

Readiness is CONDITIONAL. Story 19 can start when Delivery picks it up. Story 20 is risk high and changes A-5; it waits for the architect sign-off the implementation rules already require. Do not claim the epic is accepted.

## Open questions

- OQ-E09-1. Archive is one-way in E09 (confirmation, no restore screen).
- OQ-E09-2. Phone Menu shows the same identity and „Mój raport” / „Administracja” as the desktop account menu.
- OQ-E09-3. `panel-rail-header.tsx` stays unmounted. The rail keeps the existing brand mark.
