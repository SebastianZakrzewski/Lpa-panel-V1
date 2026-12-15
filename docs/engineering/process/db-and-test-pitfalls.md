# Database and test pitfalls

Checklist distilled from defects found during E01–E02. Pair with [`quality-gates.md`](../implementation/quality-gates.md) and the architecture spine testing standard.

## PostgreSQL and migrations

- **Generated columns in `BEFORE` triggers:** `workshops.report_month` is `GENERATED ALWAYS AS (date_trunc('month', delivery_date)::date) STORED`. It is unset/NULL inside `BEFORE INSERT/UPDATE` triggers on the same row. Compare `delivery_date` (or recompute the month from it), not `NEW.report_month`, when enforcing month alignment.
- **pgTAP `plan(n)`:** `SELECT plan(n)` must equal the number of test assertions executed (including those inside `lives_ok` blocks). A mismatch fails the whole file.
- **Trainer bootstrap:** `app:lpa` in `raw_user_meta_data` plus `signup_source = 'lpa_panel'` lets `handle_new_lpa_user` create the `lpa.trainers` row. Do not insert a trainer row manually for that path unless the test explicitly deletes the trigger result first.
- **Temp tables under `SET ROLE authenticated`:** Session temp tables need explicit `GRANT` to `authenticated`, or avoid temp tables in RLS tests (use permanent fixture tables inside the transaction).
- **Role escalation in fixtures:** Never leave a fixture user holding an escalated role. Use a separate admin fixture and `RESET role` after JWT tests.
- **Version / INV tests:** Run invariant checks on **open** (draft/editable) rows, not only submitted rows, when the invariant applies before submit.
- **Facility ownership:** Each trainer owns their own facilities in fixtures; do not share one facility id across trainers unless the test is about cross-tenant denial.

## Integration and e2e

- **Shared helpers:** Use [`tests/support/fixtures.ts`](../../../tests/support/fixtures.ts) (`createTrainerFixture`, `createFacilityFixture`, `setFacilityCreatedAt`, `cleanupTrainerAndFacilities`, `createServiceRoleAdmin`). Direct Postgres access must go through [`scripts/local-db-guard.mjs`](../../../scripts/local-db-guard.mjs) (`assertLocalDatabaseUrl`, `execPsql`).
- **List/page isolation (AD-44):** Scope assertions that repeat deterministic seed text to a labelled region (`getByLabel`) or a row locator; control sort order with `setFacilityCreatedAt`.
- **e2e cleanup order:** Delete children before parents: `report_revisions` → workshop documents → workshops → monthly reports → facilities → auth users. Use `try/finally` for cleanup but do not let `finally` swallow the primary assertion error (rethrow after cleanup).
- Baseline delete trigger `sync_workshop_confirmation_on_documents` updates the parent workshop; cleanup of submitted workshops must run with admin claims.
- **Signed upload URLs:** Use a **60 s** expiry in production code and in tests that assert TTL behaviour; do not hard-code longer windows.

## Application and CI hygiene

- **Zod:** Use `.strict()` on action input schemas so unknown keys fail fast.
- **Invariants:** Never rely on `git grep` or string search alone for an invariant; add a behavioural test (unit, integration, or pgTAP). CI has no `rg`; repo scripts use `git grep` and must fail if the search command errors.
- **Local DB only:** URLs must stay on the loopback allowlist; see `tests/unit/local-db-guard.test.ts` for bypass cases that must stay rejected.

## Pre-push database gate

The throwaway `postgres:17` flow is documented in [`implementation-workflow.md`](implementation-workflow.md). It applies [`scripts/prepush-postgres-stubs.sql`](../../../scripts/prepush-postgres-stubs.sql) before LPA migrations; it is not a substitute for CI `migrations` or `types-drift` jobs that need full `supabase start`.