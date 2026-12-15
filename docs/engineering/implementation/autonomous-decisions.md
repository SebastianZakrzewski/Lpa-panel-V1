# Autonomous decisions log

Decisions taken during the autonomous E01–E06 run on `integration/panel-v1`. Repository AD and INV records remain authoritative in `_bmad-output/`.

| Date | Story | Decision | Alternatives | Rationale | PR |
| --- | --- | --- | --- | --- | --- |
| 2026-12-15 | E02.0 Leave-guard release modes (AD-43) | Split `releaseBackGuard` into required `restore` (E01 `history.back`) and `beforeReplace` (synchronous `replaceState` before `router.replace`); arm by merging plain-object `history.state` | Single `history.back()` release for all paths; replaceState-only release for all paths | `history.back()` races `router.replace` in Next 16.5.1; replaceState-only on restore duplicates the URL and breaks E01 first-Back e2e | this PR |