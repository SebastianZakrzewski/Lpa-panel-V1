---
id: 3
type: story
title: "Leave-guard release modes"
parent: epic-placowki-trenera
covers: ["E01-REQ-38", "E01-REQ-39"]
okrs: []
invariants: []
context:
  - _bmad-output/initiative-panel-lpa-v1/tickets/epic-placowki-trenera/arch-epic-placowki-trenera/arch-epic-placowki-trenera.md
  - _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md
after: []
refined: true
hitl: false
risk: high
---

# Leave-guard release modes

## Description

The E01 company-profile leave guard arms a synthetic `history` entry so browser Back opens „Masz niezapisane zmiany.” Releasing that entry must not race `router.replace` in Next.js 16.5.1, and must not leave a duplicate same-URL entry that breaks the E01 clean-restore Back test. This story adds two explicit `releaseBackGuard` modes and preserves Next.js `history.state` when arming.

## Requirements

- **E02-REQ-128 — Required mode:** `releaseBackGuard` shall require a `restore` or `beforeReplace` argument with no default.
- **E02-REQ-129 — Restore pop:** WHEN the mode is `restore` and the guard is armed, the provider shall pop the synthetic entry with `history.back()` and shall not call `history.replaceState`.
- **E02-REQ-130 — Before replace:** WHEN the mode is `beforeReplace` and the guard is armed, the provider shall synchronously strip `companyLeaveGuard` via `history.replaceState` and shall not call `history.back()`.
- **E02-REQ-131 — Preserve Next state:** WHEN the guard arms or re-pushes, the pushed state shall spread a plain-object `history.state` or `{}`, then set `companyLeaveGuard: true`.
- **E02-REQ-132 — Non-object state:** WHEN `history.state` is null, a primitive, or an array, arming and stripping shall not throw.
- **E02-REQ-133 — Clean uses restore:** `setLeaveDirty(false)` shall release with `restore`.
- **E02-REQ-134 — Ignore release popstate:** WHILE release sets the ignore flag, `popstate` shall not open the dialog or re-push the guard.
- **E02-REQ-135 — Skip no-op:** WHEN `skipBackGuard` is set or the guard is not armed, `releaseBackGuard` shall do nothing.
- **E02-REQ-136 — E01 e2e unchanged:** The company leave-guard Playwright specs shall stay unchanged; CI proves they pass.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E02-REQ-128–E02-REQ-135 | Unit harness with mocked `history` | Modes, state merge, popstate ignore, skip, and revert-then-edit-then-Wyjdź (`history.go(-2)`) | Vitest unit |
| E02-REQ-136 | Unchanged E01 company leave e2e files | Green on both Playwright projects | CI on `integration/panel-v1` |

Verify: Unit tests cover both release modes and Next state preservation; E01 leave-guard e2e stays green in CI.

## References

- architecture — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-placowki-trenera/arch-epic-placowki-trenera/arch-epic-placowki-trenera.md#ad-43--leave-guard-release-modes`

## Notes

- Decision: 2026-12-15 Winston under owner autonomy 2026-12-15: two explicit release modes (restore keeps E01 history.back; beforeReplace uses synchronous replaceState before router.replace) — history.back races router.replace in Next 16.5.1, replaceState-only leaves a duplicate entry breaking E01 first-Back test.
