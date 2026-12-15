---
id: 4
type: story
title: "Test data isolation and local-DB guard"
parent: epic-placowki-trenera
covers: []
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

# Test data isolation and local-DB guard

## Description

Shared test infrastructure so integration and Playwright specs create LPA trainers with a guaranteed `lpa.trainers` row, insert isolated facilities, and control list ordering without page-global assertions. A fail-closed local-database guard replaces hostname-only loopback checks so libpq query parameters and `PG*` environment variables cannot redirect `psql` away from loopback.

## Requirements

- **E02-REQ-137 — Trainer fixture:** The shared helper shall create a confirmed auth user with `user_metadata.app = "lpa"` and `signup_source = "lpa_panel"`, assert an `lpa.trainers` row exists, and return a signed-in user JWT client plus identifiers.
- **E02-REQ-138 — Facility fixture:** The shared helper shall insert a facility owned by that trainer via the JWT client with a unique per-test name token and shall throw with the PostgREST error message on failure.
- **E02-REQ-139 — Fixture cleanup:** A cleanup helper shall delete facilities and auth users created through the fixtures.
- **E02-REQ-140 — One code path:** Integration and e2e tests shall use the shared helpers instead of ad-hoc trainer creation where migration is cheap and behaviour stays unchanged.
- **E02-REQ-141 — Loopback host allowlist:** The local-DB guard shall accept only `postgres:` / `postgresql:` URLs whose hostname is exactly `127.0.0.1`, `localhost`, or `::1` (including bracketed IPv6) and shall refuse empty host, multi-host, unix-socket paths, unparsable URLs, and non-loopback hosts fail-closed.
- **E02-REQ-142 — Query parameter allowlist:** The guard shall allow no query parameter except `sslmode` (case-insensitive keys); `host`, `hostaddr`, `service`, `options`, `passfile`, and all other keys shall be refused.
- **E02-REQ-143 — Sanitized PG environment:** Spawns for `psql` shall copy `process.env` and delete `PGHOST`, `PGHOSTADDR`, `PGSERVICE`, `PGSERVICEFILE`, `PGPASSFILE`, and `PGOPTIONS` before execution; SQL identifiers shall use argv and psql `-v` variables only after strict UUID validation.
- **E02-REQ-144 — Guard unit coverage:** Unit tests shall cover each refusal vector and acceptance cases for loopback hosts, `sslmode=disable`, and non-UUID psql variables without connecting to a remote host.
- **E02-REQ-145 — Secret-scan clean test URLs:** Test and guard unit URLs shall omit credential-bearing `user@host` patterns so `npm run secret-scan` passes without widening the leak checker allowlist.
- **E02-REQ-146 — Verify script on guard:** `scripts/verify-handle-new-lpa-user-unchanged.mjs` shall invoke `psql` only through the local-DB guard with unchanged behaviour for the default local URL.
- **E02-REQ-147 — Engineering standard:** The quality-gates learnings doc shall document mandatory use of the local-DB guard for direct database connections from tests and scripts.
- **E02-REQ-148 — Created-at isolation:** A helper shall set a facility `created_at` via the guarded connection (`newest`, `oldest`, or an explicit timestamp), with `oldest` older than deterministic seed rows.
- **E02-REQ-149 — Scoped list assertions:** List or page text assertions that seed data can repeat shall target a labelled region or row locator, not page-global locators.
- **E02-REQ-150 — Fixture proof test:** At least one integration or e2e test shall create a trainer fixture, insert a facility, mark it newest, and read it back under the trainer JWT without changing RLS.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E02-REQ-137–E02-REQ-140 | Shared fixture helpers | Trainer row present; facility insert errors surface; cleanup removes rows | Vitest integration |
| E02-REQ-141–E02-REQ-144 | Guard unit matrix | Refusal for bypass vectors; acceptance for allowed loopback URLs | Vitest unit |
| E02-REQ-145–E02-REQ-146 | `npm run secret-scan` and verify script | No new leak findings; handle_new_lpa_user check still passes locally | CI / local scripts |
| E02-REQ-147–E02-REQ-149 | Docs and helper header | Standard documents guard and isolation rules | Review |
| E02-REQ-150 | Trainer JWT after fixture + newest | Trainer sees the facility row | Vitest integration |

Verify: Unit tests cover the guard matrix; integration proves fixtures and `created_at` isolation; secret-scan stays green; no changes under `app/`, `features/`, or `supabase/` (approved shared `stripEnvQuotes` export in `lib/guard/resolve-supabase-url.ts` for DB_URL quoting).

## References

- architecture — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-placowki-trenera/arch-epic-placowki-trenera/arch-epic-placowki-trenera.md#ad-44--test-data-isolation-and-local-db-guard`

## Notes

- Decision: 2026-12-15 Winston under owner autonomy 2026-12-15: push #5, fixed execPsql argv -X -q -A -t (no \pset in templates) — \pset status output broke the function-body hash; last push on #24.
- Decision: 2026-12-15 Winston under owner autonomy 2026-12-15: option (a) final targeted push (execPsql via stdin -f - with ON_ERROR_STOP, real-psql local proof) — psql -c does not interpolate variables; one guarded path kept.
- Decision: 2026-12-15 Winston under owner autonomy 2026-12-15: option (a) one final targeted push (quoted DB_URL, multi-@ rejection, -X argv test) — root cause is CI env quoting; guard core already verified.
- Decision: 2026-12-15 Winston under owner autonomy 2026-12-15: new test-infrastructure story E02.T (AD-44) merged before PR #23 resumes — e2e fixtures silently failed and the loopback guard was bypassable via libpq query params/env; fixing it once in shared helpers beats per-story copies.