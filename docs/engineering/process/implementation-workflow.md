# Implementation workflow (process standards)

Owner-approved 2026-12-15. These rules sit beside [`implementation-management.md`](../implementation/implementation-management.md) and [`quality-gates.md`](../implementation/quality-gates.md). The ticket tree and architecture spine remain the source of truth for requirements and gates.

## 1. Pre-push gate

Before every `git push`, the implementing agent runs locally:

```bash
bash scripts/prepush-gate.sh
```

(or `npm run prepush-gate`).

The script runs `typecheck`, `lint`, and unit tests, then starts a throwaway Postgres container (`PREPUSH_PG_IMAGE`, default `postgres:16`, with automatic pull fallbacks to `mirror.gcr.io/library/postgres:16` and `public.ecr.aws/docker/library/postgres:16`), applies [`scripts/prepush-postgres-stubs.sql`](../../../scripts/prepush-postgres-stubs.sql) and LPA migrations in filename order, and runs pgTAP. When the Supabase CLI can talk to Docker without `sudo`, it uses `supabase test db --db-url …?sslmode=disable` (same SQL files as CI); otherwise it runs those files with `psql` (equivalent assertions, no pg_prove wrapper). Integration tests run only when loopback Supabase env vars are already set (full `supabase start`); they are skipped otherwise because they need Auth and PostgREST, not Postgres alone.

Full local `supabase start` is **not** part of this gate (Realtime migrate failures on CLI 3.6.0). Push only when the gate exits 0. Paste a short summary of gate output into the pull request body.

Direct SQL from tests and scripts follows the local-DB guard in [`scripts/local-db-guard.mjs`](../../../scripts/local-db-guard.mjs): loopback URL allowlist, `execFileSync` argv only, `psql -X -q -A -t -v ON_ERROR_STOP=1 -f -` with SQL on stdin. See [`db-and-test-pitfalls.md`](db-and-test-pitfalls.md).

## 2. Tiered review

Closes the open “review mode” decision.

| Story `risk` | Review |
| --- | --- |
| `high` | Full independent review on **grok-4.7**, `model_params` `{"fast":"false","reasoning_effort":"medium"}`, `bmad-code-review` thorough |
| `medium` / `low` | CI 11/11 green, plus a **diff-only** review with the same model and params |

Every follow-up review round covers only the diff since the previous reviewed head. Maximum **two** review rounds per pull request; then **REPLAN** by user journey.

Reviews never use fast mode, high reasoning effort, or Composer.

## 3. Story sizing (from E03.2)

Split stories by user journey so each pull request stays small, for example:

- schema + pgTAP
- server actions + integration
- UI + e2e

## 4. Short briefs

Implementation and review briefs reference repo standard files instead of restating them. Use [`brief-template.md`](brief-template.md). Scope, acceptance criteria, and risks stay story-specific.

## 5. Fixes after review

Review fixes go to the **same** coding agent (follow-up on the same branch), not a fresh agent.

## 6. Delivery decisions

A single targeted auto-fix push after review is pre-approved when it stays within the story scope and touches no `AD-*` / `INV-*`, grants/RLS semantics, or migration meaning beyond fixing a reviewed defect.

Consult Winston (separate session) only for:

- `risk: high` design or merge sign-off
- `AD-*` / `INV-*` conflicts
- REPLAN
- Items on the owner end-of-epics list

The autonomous merge gate for `integration/panel-v1` is unchanged: eleven CI checks green, no blocking review findings, leak check, acceptance-criteria and invariant tests, Winston for `risk: high`. See [`implementation-management.md`](../implementation/implementation-management.md).

## 7. Parallel stories

Independent stories may run in parallel when they do not touch the same migrations or the same files.

## CI not reproduced locally

The pre-push gate does **not** replace full CI. These jobs still run only on GitHub Actions:

| CI job | Why not in pre-push |
| --- | --- |
| `e2e`, `build` | Needs full Supabase stack and Playwright browser install |
| `migrations` | Empty and seeded `supabase db reset` plus handle_new_lpa_user digest check |
| `types-drift` | Requires schema from `supabase start` |
| `secret-scan`, `specs` | Full git history / BMad ticket lint |

See [`.github/workflows/quality-gates.yml`](../../../.github/workflows/quality-gates.yml).

### Pre-push vs CI `pgtap` (intentional differences)

| Topic | CI (`pgtap` job) | Pre-push gate |
| --- | --- | --- |
| Stack | `scripts/ci-supabase-start.sh` (full local Supabase DB image, Postgres **17** per `supabase/config.toml`) | Throwaway **`postgres:16`** (or `PREPUSH_PG_IMAGE`) + [`prepush-postgres-stubs.sql`](../../../scripts/prepush-postgres-stubs.sql) |
| Migrations | `supabase db reset` (tracks history, applies seed when enabled) | Ordered `psql -f supabase/migrations/*.sql`, **no seed** (pgTAP files use their own fixtures) |
| Test runner | `npx supabase test db` (Docker-backed pg_prove) | `supabase test db --db-url` when unsandboxed Docker works; else `psql -f supabase/tests/*.sql` |
| Auth schema | Full Supabase `auth` / `storage` catalog | Minimal stub matching roles `anon`, `authenticated`, `service_role` and `auth.users` columns used in pgTAP |

If pgTAP passes in pre-push but fails in CI (or the reverse), compare seed state, Postgres major version, and stub drift before blaming application code.