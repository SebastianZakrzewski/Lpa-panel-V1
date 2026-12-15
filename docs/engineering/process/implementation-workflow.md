# Implementation workflow (process standards)

Owner-approved 2026-12-15. These rules sit beside [`implementation-management.md`](../implementation/implementation-management.md) and [`quality-gates.md`](../implementation/quality-gates.md). The ticket tree and architecture spine remain the source of truth for requirements and gates.

## 1. Pre-push gate

Before every `git push`, the implementing agent runs locally:

```bash
bash scripts/prepush-gate.sh
```

(or `npm run prepush-gate`).

The script runs `typecheck`, `lint`, and unit tests, then starts a throwaway Postgres container (`PREPUSH_PG_IMAGE`, default **`postgres:17`** to match `supabase/config.toml` `major_version`, with automatic pull fallbacks to `mirror.gcr.io/library/postgres:17` and `public.ecr.aws/docker/library/postgres:17`), applies [`scripts/prepush-postgres-stubs.sql`](../../../scripts/prepush-postgres-stubs.sql) and LPA migrations in filename order, and runs pgTAP. This is **stock Postgres plus stubs**, not the Supabase platform DB image; **CI remains authoritative** for pgTAP on the full stack.

pgTAP execution:

- When the Supabase CLI can use Docker without `sudo`, `supabase test db --db-url '…?sslmode=disable'` runs; a non-zero exit **fails the gate** (no psql fallback after CLI failure).
- Otherwise the gate uses `pg_prove` inside the container when installed, or guarded `psql` via [`scripts/prepush-exec-psql.mjs`](../../../scripts/prepush-exec-psql.mjs) (`--tap`: fail on `not ok`, `# Looks like you failed`, `planned N but ran M`, or non-zero `psql`).

Integration tests run only when loopback Supabase env vars are already set (full `supabase start`); they are skipped otherwise because they need Auth and PostgREST, not Postgres alone.

Full local `supabase start` is **not** part of this gate (Realtime migrate failures on CLI 3.6.0). Push only when the gate exits 0. Paste a short summary of gate output into the pull request body.

All prepush `psql` calls use [`scripts/local-db-guard.mjs`](../../../scripts/local-db-guard.mjs) rules through `prepush-exec-psql.mjs`: loopback URL, sanitized `PG*` env, `psql -X -q -A -t -v ON_ERROR_STOP=1 -f -` with SQL on stdin. See [`db-and-test-pitfalls.md`](db-and-test-pitfalls.md).

## 2. Tiered review

Closes the open “review mode” decision.

| Story `risk` | Review |
| --- | --- |
| `high` | Full independent review on **grok-4.7**, `model_params` `{"fast":"false","reasoning_effort":"medium"}`, `bmad-code-review` **thorough** |
| `medium` / `low` | CI **11/11** green, plus a **diff-only** review with the same model and params |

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

**Security findings are not auto-fix.** They stop the story the same way as in [`implementation-management.md`](../implementation/implementation-management.md) (no automatic fix attempt). Security findings, grants/RLS semantic changes, `AD-*` / `INV-*` conflicts, and migration semantics beyond a reviewed defect always go to **Winston** and/or the owner before merge.

Consult Winston (separate session) for:

- `risk: high` design or merge sign-off
- `AD-*` / `INV-*` conflicts
- REPLAN
- Security findings
- Items on the owner end-of-epics list

**Merge gate for `integration/panel-v1` (tiered review, 2026-12-15):** all eleven CI checks green on the pull request head; public-repo leak check passed; tests cover acceptance criteria and `INV-*`; **no blocking review findings** from the tiered `bmad-code-review` above; Winston sign-off when `risk: high` or `AD-*` / `INV-*` conflict applies. Details in [`implementation-management.md`](../implementation/implementation-management.md).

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
| Stack | `scripts/ci-supabase-start.sh` — **Supabase platform DB image** (Postgres **17**) | Throwaway **`postgres:17`** (or `PREPUSH_PG_IMAGE`) + [`prepush-postgres-stubs.sql`](../../../scripts/prepush-postgres-stubs.sql); **CI wins on conflict** |
| Migrations | `supabase db reset` (tracks history, applies seed when enabled) | Guarded `psql` over `supabase/migrations/*.sql`, **no seed** (pgTAP files use their own fixtures) |
| Test runner | `npx supabase test db` (Docker-backed pg_prove) | `supabase test db --db-url` when unsandboxed Docker works; else `pg_prove` or guarded `psql` with TAP checks |
| Auth schema | Full Supabase `auth` / `storage` catalog | Minimal stub matching roles `anon`, `authenticated`, `service_role` and `auth.users` columns used in pgTAP |

If pgTAP passes in pre-push but fails in CI (or the reverse), compare seed state, stack image (Supabase vs stock Postgres), and stub drift before blaming application code.