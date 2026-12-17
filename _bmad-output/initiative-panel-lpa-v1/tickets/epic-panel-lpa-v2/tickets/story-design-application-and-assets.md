---
id: 18
type: story
title: "Design application and assets"
parent: epic-panel-lpa-v2
covers: [NFR-08]
invariants: []
context: [_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/ux-validation-ui-design-2026-12-17.md, docs/engineering/implementation/autonomous-decisions.md, docs/engineering/implementation/ui-design-arch-review.md]
after: [17]
refined: false
hitl: false
risk: medium
---

# Design application and assets

## User path

A trainer and an administrator walk Pulpit, Raporty, Moje warsztaty, Placówki, Rozliczenia, Profil, the login gate, and Eksport raportów. The layout matches `cursor/ui-design` at `b2bcb0c`. Photographs are WebP, each under 400 KB, with no spaces in file names. Unused rasters are gone. Accepted accessibility deviations in DESIGN.md stay. English calendar chrome is already gone in story 15.

## Requirements

- **REQ-18-01:** Each committed hub, hero, and login raster shall be WebP.
- **REQ-18-02:** Each of those files shall be under 400 KB.
- **REQ-18-03:** The panel shall render those files with `next/image`.
- **REQ-18-04:** Filenames shall not contain spaces.
- **REQ-18-05:** The story shall remove rasters that no screen references.
- **REQ-18-06:** Screenshots at 1280 and 390 shall match the branch layout for Pulpit, Raporty, Moje warsztaty, Rozliczenia, and the login gate.
- **REQ-18-07:** The story shall not reverse the accepted accessibility deviations in DESIGN.md.
- **REQ-18-08:** Lint shall pass, including leftovers called out on the branch (`trainer-search-panel` setState-in-effect, `pulpit-panel` component-in-render) if those patterns are still present.

## Acceptance criteria

- Given the image directories, when the story is merged, then no committed raster used by the shell is a PNG over 400 KB and no filename contains a space.
- Given `warsztat-window (2).png`, when assets are rewritten, then the new name has no space and the Pulpit window still shows that picture.
- Given 1280 and 390, when Playwright captures Pulpit and the login gate, then the comparison against the branch baseline passes the project's screenshot check.
- Given the focus ring and 32 px pills, when the story ends, then those deviations are unchanged.

## Tests required

- A unit or script check that referenced rasters are WebP, under 400 KB, and have no spaces in the path.
- Playwright screenshot check at 1280 and 390 against baselines taken from the branch UI (layout, not the old PNG bytes).
- `npm run lint` clean on the touched files.
- Risk is medium: pre-push gate and CI 11/11. No mandatory independent review.

## Files likely touched

- `public/images/**`, `public/miesiace/**`
- `features/report/components/pulpit-panel.tsx`, `trainer-hub-promo-banner.tsx`
- `features/settlements` promo source, facility list art, `lib/ui/components/ui/auth-split-shell.tsx`
- `features/report/domain/pulpit.ts` hero path
- Playwright specs under `e2e/` for the screenshot check
- Lint fixes limited to files this UI merge made dirty

## Reuse

Reuse branch layout and crop positions from `b2bcb0c`. Re-encode the pictures; do not commit the branch PNG bytes as the final files. PR #62 image blobs fail W5. Unused candidates to drop after a reference check: `login.webp`, `login-mobile.png`, `placowki1.webp`, `public/images/pulpit/hero-grudzien.png`.

## Dependency order

After stories 14–17 so the screens being photographed exist with the approved server behavior.

## Risk

Medium. A bad encode changes the look the owner asked to keep. The layout stays; only the file format, size, and names change. No migration.

## Out of scope

New navigation, report-month rules, profile columns, settlement RLS. Audit items R-1–R-9.

## Notes

- Findings AR-12 and UX-9.
- Do not put real names or production hostnames into screenshot fixtures.
