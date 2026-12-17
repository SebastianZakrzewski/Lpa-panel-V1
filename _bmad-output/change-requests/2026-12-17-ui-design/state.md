---
status: active
track: FEATURE
slug: 2026-12-17-ui-design
opened: 2026-12-17
current_phase: stories 14-18 drafted
---

# Change request: UI design correct-course

## Approvals

| Gate | Approver | Date | Notes |
| --- | --- | --- | --- |
| Track selected | Owner | 2026-12-17 | FEATURE. Supersedes visual-only spike acceptance where the owner prototype on `origin/cursor/ui-design` diverges from PRD v2 / DESIGN 2026-12-16. |
| Planning artifacts | | | PRD v3 delta, architecture v3 delta, EXPERIENCE / DESIGN amendments. W1–W7 owner-approved 2026-12-17. No implementation sign-off in the docs PR. |
| Epic stories (batch) | | | Stories 14–18 replace the single integration story. `refined` stays false. |

## Artifacts

- PRD / delta: `_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v3-delta.md`
- UX (EXPERIENCE / DESIGN / audit): `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/` (`EXPERIENCE.md`, `DESIGN.md`, `ux-audit-branding-ui-2026-12-17.md`)
- Architecture (AD / arch delta): `_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v3-delta.md`
- Tickets / stories: epic-panel-lpa-v2 stories 14–18 (`story-shell-and-navigation.md` through `story-design-application-and-assets.md`)
- Readiness: `_bmad-output/change-requests/2026-12-17-ui-design/readiness-check.md`
- Architecture review: `docs/engineering/implementation/ui-design-arch-review.md`
- UX validation: `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/ux-validation-ui-design-2026-12-17.md`
- Branches / PRs: `origin/cursor/ui-design` (prototype, head `b2bcb0c`); docs PR https://github.com/SebastianZakrzewski/Lpa-panel-V1/pull/61 (`cursor/ui-design-docs-37e2` → `integration/panel-v1`). Implementation story targets merge of ui-design onto integration, not verbatim branch merge.

## Next step

Implement story 14, then 15, then 16, then 17, then 18. One branch and one pull request each, from `integration/panel-v1`. Keep branch UI. Apply W1–W7 in the story that owns them. Do not apply migration `20251217010000` to a live database until the owner says so.

## Open questions

- OQ-UI1. Shared hub tagline „Każdy warsztat to początek nowej drogi.” on photographic hubs — kept as on branch unless owner replaces copy.
- OQ-UI2. Notifications bell: launch copy is „Brak nowych powiadomień.” No in-app notification feed until a later epic.
- OQ-UI3. Search does not list Profil. Default: keep the five rail results.
- OQ-UI4. Admin may update `billing_email` and `settlement_kind`. Avatar column is trainer-only.
- OQ-UI5. Signed avatar URL TTL is 3600 seconds unless the owner shortens it.