---
status: active
track: FEATURE
slug: 2026-12-17-ui-design
opened: 2026-12-17
current_phase: story drafted
---

# Change request: UI design correct-course

## Approvals

| Gate | Approver | Date | Notes |
| --- | --- | --- | --- |
| Track selected | Owner | 2026-12-17 | FEATURE. Supersedes visual-only spike acceptance where the owner prototype on `origin/cursor/ui-design` diverges from PRD v2 / DESIGN 2026-12-16. |
| Planning artifacts | | | PRD v3 delta, architecture v3 delta, EXPERIENCE / DESIGN amendments, story 14 drafted. No owner sign-off claimed in this PR. |
| Epic stories (batch) | | | Story 14 registered; implementation on a branch merged from `integration/panel-v1` + `cursor/ui-design`. |

## Artifacts

- PRD / delta: `_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v3-delta.md`
- UX (EXPERIENCE / DESIGN / audit): `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/` (`EXPERIENCE.md`, `DESIGN.md`, `ux-audit-branding-ui-2026-12-17.md`)
- Architecture (AD / arch delta): `_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v3-delta.md`
- Tickets / stories: `_bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-lpa-v2/tickets/story-ui-design-integration.md` (id 14)
- Branches / PRs: `origin/cursor/ui-design` (prototype, head `b2bcb0c`); docs PR https://github.com/SebastianZakrzewski/Lpa-panel-V1/pull/61 (`cursor/ui-design-docs-37e2` → `integration/panel-v1`). Implementation story targets merge of ui-design onto integration, not verbatim branch merge.

## Open questions

- OQ-UI1. Shared hub tagline „Każdy warsztat to początek nowej drogi.” on photographic hubs — kept as on branch unless owner replaces copy.
- OQ-UI2. Notifications bell: launch is empty state only; no in-app notification feed until a later epic.

## Next step

Implement story 14 on `composer-2.5`: merge `cursor/ui-design` into a branch from `integration/panel-v1`, resolve conflicts keeping branch UI and PR #60 server hardening, apply Winston decisions W1–W7, and run full quality gates. Do not apply migration `20251217010000` to live databases (owner list).