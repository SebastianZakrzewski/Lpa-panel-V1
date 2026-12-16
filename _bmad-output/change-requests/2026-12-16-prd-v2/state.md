---
status: active
track: FEATURE
slug: 2026-12-16-prd-v2
opened: 2026-12-16
current_phase: stories drafted
---

# Change request: PRD v2 delta

## Approvals

| Gate | Approver | Date | Notes |
| --- | --- | --- | --- |
| Track selected | Owner | 2026-12-16 | FEATURE. Extends E01, E02, E03, and E06. |
| Planning artifacts | Owner | 2026-12-16 | PRD delta product decisions were already accepted. Architecture package accepted the same day: D-V2-1 through D-V2-9, the report_month rebuild, the RLS plan, the AD-84 amendment, and the twelve-story order. |
| Epic stories (batch) | | | Awaiting Sally, then Winston, then one owner acceptance. |

## Artifacts

- PRD / delta: `_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v2-delta.md`
- UX (EXPERIENCE / DESIGN / mockups): `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/`
- Architecture (AD / arch-epic): `_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v2-delta.md` (AD-88 through AD-101)
- Tickets / stories: `_bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-lpa-v2/` (12 stories, `refined: false`)
- Branches / PRs: `cursor/prd-v2-architecture-stories-2140` into `integration/panel-v1`. Docs only. Not merged.

## Open questions

- OQ-D1. Truth-checkbox wording is the placeholder „Oświadczam, że dane w tym raporcie są zgodne z prawdą.” Stories do not wait on the Foundation.
- OQ-D2 and OQ-D3. Tests use the lengths and age bounds already in the PRD until the owner replaces those numbers.
- OQ-D7. Administrator overview counters stay unchanged. No story.

## Next step

Open a new chat with Sally (`bmad-agent-ux-designer`) to validate the twelve drafted stories against EXPERIENCE.md, DESIGN.md, and the v2 mockups, then Winston (`bmad-agent-architect`) validates them against the v2 architecture delta. The owner accepts the epic in one move after that. Do not implement, do not write migration SQL, and do not open Linear issues before that acceptance.
