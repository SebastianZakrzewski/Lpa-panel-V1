# Readiness check — UI design correct-course

Date: 2026-12-17. Base: `integration/panel-v1` at `ca564ea` (includes docs PR #61). Prototype: `origin/cursor/ui-design` at `b2bcb0c`. PR #62 was read and is not a merge source.

This check does not sign off the epic, a story pull request, or a live migration.

## Verdict

**READY** to implement stories 14, 15, 16, 17, and 18, in that order, one pull request each, into `integration/panel-v1`.

Reasons:

- W1–W7 are owner-approved 2026-12-17 and are written in the decisions log, the architecture delta, and the PRD delta.
- The architecture review named the branch gaps (report month trust, company wipe, avatar column, export names, asset weight). Each gap has a story requirement.
- Sally's validation corrected DESIGN.md and EXPERIENCE.md to the branch labels, shell, and search behavior. W3, W5, and W6 stay as approved targets where the branch does not match them yet.
- Every v3 requirement FR-03, FR-25, FR-61, FR-97–FR-105, FR-111, FR-114, FR-117–FR-120, FR-122, FR-123–FR-127, and NFR-08 is on a story `covers` list.
- Open questions below have a default that the stories already implement. They do not block story 14.

`refined` stays false. Stories are not marked accepted.

## Traceability

| Requirement | Architecture | UX | Story |
| --- | --- | --- | --- |
| FR-125 search and bell | AD-105 shell routes | UX-4, UX-5 | 14 |
| NFR-08 shell keyboard | AD-105 | UX-1, UX-2, accepted deviations | 14, 18 |
| FR-97–FR-105, FR-111, FR-114, FR-122 hubs | AD-106, AD-107 | EXPERIENCE SCR-16, SCR-17 | 15 |
| FR-117–FR-120 no picker | AD-107 | SCR-22 unmounted | 15 |
| FR-25, FR-61, INV-10, INV-11 | AD-106, AD-107 | Polish field error | 15 |
| W6 calendar | Operational W6 | UX-8 | 15 |
| FR-03, FR-126, W3 profile | AD-102 | UX-6 | 16 |
| W4 avatar | AD-103 | Profile photo | 16 |
| W7 migration not live | Operational W7 | — | 16 |
| FR-123 Rozliczenia | AD-104 | SCR-ROZLICZENIA | 17 |
| FR-124 `/admin/export` | AD-105 | Admin rail | 17 |
| FR-127, W3 export names | AD-108 | UX-10 | 17 |
| W5 assets | Operational W5 | UX-9 | 18 |

Story 13 remains the earlier visual spike. Stories 14–18 replace the single story 14 that tried to land the whole branch in one pull request.

## Open questions for the owner

Defaults are what the stories do if the owner does not answer.

1. **Search and Profil.** The branch keyword map mentions `/company`, and the result list never shows Profil. Default: leave search as the five rail destinations (branch UI). Say if Profil should be added in story 14.
2. **Admin writes of `billing_email` and `settlement_kind`.** The database allows an admin to update both. W4 forbids that only for `avatar_object_key`. Default: story 16 blocks the avatar column and leaves the other two admin-writable.
3. **Signed URL lifetime.** The branch uses 3600 seconds. Default: keep 3600. Say if the URL should expire sooner.
4. **Hub tagline.** „Każdy warsztat to początek nowej drogi.” stays, as on the branch (existing OQ-UI1).

## Not blockers

- PR #62 may be mined for the report-month restore and for pgTAP `017_` / the catalog half of `018_`. It is not the UI source of truth. `cursor/ui-design` at `b2bcb0c` is.
- Live apply of `20251217010000` waits for an explicit owner go (W7). CI and local Supabase are in scope for story 16.
- Epic `refined` remains false. That does not stop these five stories under the autonomous rule once Delivery starts them. This document is not that start.
