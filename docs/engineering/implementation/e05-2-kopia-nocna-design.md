# E05.2 (SEL-209) — design note: Kopia nocna i wartownik

Status: **Phase 1 (design only).** Awaiting architect design sign-off before Phase 2 implementation. This note does not claim architect approval, merge, or production sign-off.

Story: `_bmad-output/initiative-panel-lpa-v1/tickets/epic-powiadomienia/tickets/story-kopia-nocna-i-wartownik.md`  
Epic architecture: `_bmad-output/initiative-panel-lpa-v1/tickets/epic-powiadomienia/arch-epic-powiadomienia/arch-epic-powiadomienia.md`  
Base branch: `integration/panel-v1`  
Head story dependencies: E03.1 merged (#25), E05.1 merged (#30).

## Summary

A **GitHub Actions** workflow (not the Next.js cron) runs **once per night** in a **protected GitHub environment**, dumps **schema `lpa` only** with a **dedicated read-only Postgres role**, copies **panel Storage** from bucket `lpa-workshop-files` using the **technical Auth user `backup`**, **encrypts** the tarball with **age** to `ops/backup/backup-recipient.pub`, **uploads** to an **EU Cloudflare R2** bucket (30-day retention), then pings **n8n** with job name **`nightly-backup` only**. A repo-held **n8n export** (no secrets) watches **`reminder-cron`** and **`nightly-backup`** with stale mails at **2 h / 26 h** and a **weekly alive** mail. Owner-only items: secrets, R2 bucket + lifecycle, age pubkey bytes, Auth user `backup`, restore drills.

## AD / INV mapping

| Decision | How E05.2 implements it |
| --- | --- |
| **AD-71** | age encrypt before upload; pubkey path `ops/backup/backup-recipient.pub`; refuse when file missing; no private key in repo |
| **AD-73** | `nightly-backup` = GHA only; `reminder-cron` unchanged (E05.1); shared n8n watcher export |
| **D10, D13** | Nightly encrypted copy of `lpa` + panel files to EU R2, 30-day retention; Supabase daily backup unchanged |
| **V-04** | Restore drill checklist (counts only, ephemeral project, not production) in docs |
| **V-04a** | Technical Auth `backup`: Storage **SELECT** only on `lpa-workshop-files`; no panel role; dump uses **Postgres role**, not service role |
| **V-04b** | n8n job names only; stale thresholds 2 h / 26 h; weekly alive |
| **V-05** | `backup` Auth user excluded from trainer creation (baseline trigger unchanged; no new trainer row expected) |
| **AD-6 / REQ-61** | Workflow uses **not** `SUPABASE_SERVICE_ROLE_KEY` |

No binding invariants (MSG-01/02). Does not change E03 upload/replace rules or E05.1 cron behaviour except n8n export naming `reminder-cron`.

---

## 1. GitHub Actions workflow

**File:** `.github/workflows/nightly-backup.yml`

| Aspect | Design |
| --- | --- |
| **Triggers** | `schedule` (nightly; propose `0 2 * * *` UTC — owner may shift) and `workflow_dispatch` only. **No** `pull_request`, **no** `push`. PR/CI stay inert; quality-gates does not run backup steps against real infra. |
| **Environment** | GitHub Environment `panel-production-backup` (name placeholder — owner creates). **Protection rules:** required reviewers optional; **secrets scoped to this environment only**. |
| **Runner** | `ubuntu-latest` |
| **Concurrency** | `group: nightly-backup` / `cancel-in-progress: false` so a long run is not killed mid-upload. |
| **High-level steps** | 1) `set +e` off / `set -x` off (`set +x` before any secret use). 2) Checkout. 3) Install pinned **age** CLI and **AWS CLI** (S3-compatible for R2). 4) **Pre-flight:** fail if `ops/backup/backup-recipient.pub` is missing (REQ-68). 5) **DB dump:** `pg_dump` with `--schema=lpa` only (REQ-58), connection string from env secret `BACKUP_DATABASE_URL` (role below; REQ-60, REQ-61). 6) **Storage:** list/download objects in `lpa-workshop-files` via Supabase Storage API authenticated as `backup` (REQ-59, REQ-62); stream into tarball layout `storage/...`. 7) **Package:** `tar` + `age -r ops/backup/backup-recipient.pub -o archive.age` (REQ-66, REQ-67). 8) **Upload:** `aws s3 cp` (or equivalent) to R2 endpoint from secrets (REQ-71). Object key pattern `lpa-panel/YYYY-MM-DD/archive.age` (counts/dates in logs only; no object body in logs). 9) **Ping:** `curl -fsS -X POST -H 'content-type: text/plain; charset=utf-8' --data 'nightly-backup'` to `N8N_WATCHER_WEBHOOK_URL` (REQ-74, REQ-75). 10) Remove local plaintext tarball and `.age` from runner disk; **no** `actions/upload-artifact` (REQ-73). |
| **Logging** | Counts only where needed (table count from dump metadata optional; object count). Never echo URL credentials, keys, webhook URLs, or connection strings. GitHub `::add-mask::` for secret env vars before use (REQ-82). |
| **Failure** | Non-zero exit; no n8n ping on failed steps before success (ping only after successful upload). |

**Orchestration scripts (Phase 2):** `scripts/nightly-backup/` — small shell entrypoints (`run-backup.sh`, `dump-lpa-schema.sh`, `fetch-workshop-files.sh`, `encrypt-and-upload.sh`) so workflow YAML stays thin and **Vitest/shell tests** can call the same refuse/mask logic in dry-run mode (`BACKUP_DRY_RUN=1`).

**CI safety:** A **unit test** (or shell test) asserts the workflow YAML has no `pull_request` trigger and no `upload-artifact` step (REQ-73). Optional `workflow_dispatch` dry-run job stays behind environment protection.

---

## 2. Read-only database role (schema `lpa` only)

| Question | Decision | Why |
| --- | --- | --- |
| **Where created?** | **Repo migration** (timestamp after `20251215130100`), e.g. `supabase/migrations/20251215140200_e05_backup_dump_role.sql` | Grants must be reproducible; pgTAP asserts least privilege on clean `supabase db reset` / prepush gate. |
| **Role name** | `lpa_backup_dump` | Distinct from Auth `backup` and from `service_role`. |
| **Privileges** | `LOGIN`; `REVOKE ALL ON SCHEMA public FROM lpa_backup_dump`; `GRANT USAGE ON SCHEMA lpa`; `GRANT SELECT ON ALL TABLES IN SCHEMA lpa`; `ALTER DEFAULT PRIVILEGES IN SCHEMA lpa GRANT SELECT ON TABLES TO lpa_backup_dump`; `REVOKE ALL ON ALL TABLES IN SCHEMA lpa FROM lpa_backup_dump` then re-grant SELECT only; no `CREATE`, no `WRITE`, no access to `auth`, `storage`, `extensions`, other schemas. | REQ-60, REQ-61. |
| **Password** | **Not in migration.** Migration leaves password unset or uses `PASSWORD NULL` / invalid until owner sets password on **production** once (`ALTER ROLE lpa_backup_dump PASSWORD '…'`). Connection string stored only in GitHub secret `BACKUP_DATABASE_URL` (host, db, user `lpa_backup_dump`, sslmode). | Secrets only in GitHub (REQ-81); public repo must not hold credentials. |
| **Local / CI** | pgTAP uses `has_schema_privilege` / `has_table_privilege` and forbidden access to a non-`lpa` table (e.g. stub `auth.users`) **without** needing production password. | Matches db-and-test-pitfalls: fixtures, exact `plan(n)`. |

**Owner-applied SQL (one-time, production):** set role password and verify `pg_dump --schema=lpa` connect using pooled/direct host from Supabase dashboard. Documented in restore-drill checklist, not committed.

---

## 3. Technical Auth user `backup` and Storage policy (REQ-62..65)

| Requirement | Design |
| --- | --- |
| **Auth user** | Owner creates Supabase Auth user **`backup`** with email **`backup@example.com`** (no panel signup metadata / no trainer row — V-05). **Not** created by migration. |
| **Credentials** | GitHub secrets e.g. `BACKUP_SUPABASE_URL`, `BACKUP_SUPABASE_ANON_KEY` is wrong — use **email/password** or **refresh** pattern: `BACKUP_AUTH_EMAIL`, `BACKUP_AUTH_PASSWORD` to obtain JWT for Storage API only. Never service role (REQ-61, REQ-62). |
| **Storage policy** | **Additive migration** in same E05 file (does **not** edit `20251215120100_e03_workshop_files_bucket.sql`): `CREATE POLICY lpa_workshop_files_select_backup ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'lpa-workshop-files' AND (auth.jwt() ->> 'email') = 'backup@example.com');` No INSERT/UPDATE/DELETE policies for that principal. Existing owner policies unchanged (E03 rules intact). |
| **No other bucket** | pgTAP: exactly one backup-related SELECT policy on `storage.objects`; its `qual` references only `lpa-workshop-files`; no backup policy on other buckets. |
| **No panel role** | pgTAP / integration: user `backup` has no row in `lpa.user_roles` / no trainer role grants (document seed if test needs JWT: optional fixture user in pgTAP only for policy inspective tests, not production email). |

Workflow downloads via Storage list/download with user JWT; logs **object count** only.

---

## 4. age encryption (REQ-66..70)

| Item | Design |
| --- | --- |
| **Public key path** | `ops/backup/backup-recipient.pub` — owner adds file **before first production run**; Phase 2 commits `ops/backup/README.md` + `.gitkeep` only. |
| **Repo content** | **No** age key bytes in git (public or private). Optional `.gitignore` entry for `backup-recipient.pub` only if owner prefers local-only key file; workflow on GHA still requires owner to deploy pubkey via protected branch or environment-specific checkout step — **preferred:** owner commits pubkey when ready (still no private key). Story default: file absent until owner adds. |
| **Refuse when absent** | `scripts/nightly-backup/require-backup-recipient.sh` exits non-zero with a generic message (no paths to secrets). Test: Vitest or shell test sets empty temp dir and expects refusal (REQ-68). |
| **Private key** | Owner holds offline; restore drill doc references `age -d -i …` without storing key in repo (REQ-69, REQ-70). |
| **Pin** | Pin `age` version in workflow (record in Phase 2; align with arch “pin at implementation”). |

---

## 5. Cloudflare R2 (REQ-71..73, REQ-72)

| Item | Design |
| --- | --- |
| **Upload** | S3-compatible API via AWS CLI; secrets `R2_ENDPOINT`, `R2_BUCKET_NAME`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` (names illustrative; single set in `panel-production-backup` environment) (REQ-81). |
| **EU** | Owner creates bucket in **EU jurisdiction** (dashboard choice). Workflow does not embed account id, bucket name, or endpoint literals (REQ-71). |
| **30-day lifecycle** | **Owner/dashboard item:** R2 lifecycle rule deletes objects older than 30 days. Document in `integrations-backlog.md` and restore checklist; **not** encoded in repo unless owner later adds infra-as-code outside v1 scope (REQ-72). |
| **Not in GitHub** | No artifacts, no release assets, no LFS for archives (REQ-73). |

---

## 6. n8n watcher (REQ-74..80, REQ-76..77)

| Item | Design |
| --- | --- |
| **Export path** | `ops/n8n/lpa-watcher-workflow.json` (replace `.gitkeep`). |
| **Webhook** | Two Webhook nodes or one webhook + Switch: body plain text job name. Matches E05.1 `lib/n8n/watcher-ping.ts` (`text/plain`, body = job name). |
| **Job names** | **`reminder-cron`** (existing cron) and **`nightly-backup`** (this workflow). Constants: extend `lib/n8n/watcher-ping.ts` with `NIGHTLY_BACKUP_JOB_NAME` for reuse in tests/docs (REQ-77). |
| **Stale logic** | Hourly schedule in n8n: if last `reminder-cron` ping &gt; **2 hours** → email owner; if last `nightly-backup` &gt; **26 hours** → email owner (REQ-78, REQ-79). Placeholder recipient `owner@example.com` in export **only** as a visible placeholder — owner replaces in n8n UI (not a secret). |
| **Weekly alive** | Cron weekly → send one “watcher alive” mail (REQ-80). |
| **Secrets** | No webhook URL, no SMTP/API keys in JSON (REQ-76). |

**integrations-backlog:** Update n8n row to cite both job names; add R2, backup GHA env, age pubkey owner action (Phase 2 commit).

---

## 7. GitHub secrets (REQ-81..82)

All backup-specific secrets live in environment **`panel-production-backup`** (owner renames allowed):

| Secret | Purpose |
| --- | --- |
| `BACKUP_DATABASE_URL` | `pg_dump` as `lpa_backup_dump` |
| `BACKUP_AUTH_EMAIL` / `BACKUP_AUTH_PASSWORD` | Storage API session as `backup` |
| `N8N_WATCHER_WEBHOOK_URL` | Shared with production cron ping (same watcher) |
| `R2_ENDPOINT`, `R2_BUCKET_NAME`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` | Upload encrypted archive |

Workflow: `set +x`, mask variables, no `echo`/`printenv` of secrets. **Test:** shell or Vitest parses workflow + scripts for forbidden `echo $BACKUP` patterns (REQ-82) — behavioural, not sole string grep.

---

## 8. Owner restore-drill checklist (REQ-83..88)

**File (Phase 2):** `docs/engineering/operations/backup-restore-drill-checklist.md`

| REQ | Checklist content |
| --- | --- |
| 83–84 | Run once before production launch, then quarterly |
| 85 | Use **ephemeral** Supabase project / local stack with **only** schema `lpa` restored |
| 86 | Record **table counts** per `lpa` table and **object count** in `lpa-workshop-files` only — template table, no PII |
| 87 | Tear down ephemeral project after recording |
| 88 | Explicit warning: never run drill against production |

Steps reference decrypt with owner-held age key, `psql` restore of `pg_dump --schema=lpa` output, Storage upload into `lpa-workshop-files`. No automated test; manual/owner REQs mapped here.

---

## 9. Test plan (REQ matrix)

| REQ | Verification |
| --- | --- |
| 57 | Workflow `schedule` present; tests assert trigger config |
| 58 | `pg_dump` invocation includes single `--schema=lpa` (script unit test parses argv) |
| 59 | Storage script targets bucket id `lpa-workshop-files` only |
| 60 | pgTAP: role `lpa_backup_dump` has SELECT on `lpa.*`, no INSERT/UPDATE/DELETE |
| 61 | Repo search + workflow review: no `SUPABASE_SERVICE_ROLE_KEY`; lint boundary unchanged |
| 62–65 | pgTAP: backup SELECT policy; no other bucket; no write policies for backup email; no `lpa.user_roles` for backup principal in fixture doc |
| 66–67 | Script calls `age -r …/backup-recipient.pub` |
| 68 | Shell/Vitest: missing pubkey → non-zero exit |
| 69 | Repo search test: no `AGE-SECRET-KEY`, no `age1` private key files; leak-check clean |
| 70 | Manual / checklist (owner holds key) |
| 71–72 | Workflow uses R2 env vars; lifecycle documented as owner dashboard (manual) |
| 73 | Workflow has no `upload-artifact`; search test |
| 74–75 | Workflow POST body exactly `nightly-backup`; content-type plain text |
| 76–80 | JSON export structure review + unit test that export contains both job name strings and threshold constants (2h/26h/weekly) without URL secrets |
| 81 | Secrets documented; only `secrets:` from environment in YAML |
| 82 | Script/workflow test forbids secret echo patterns |
| 83–88 | `backup-restore-drill-checklist.md` |

**pgTAP file (Phase 2):** `supabase/tests/009_e05_backup_role_and_storage.sql` — bump baseline table count in `000_lpa_baseline.sql` only if new `lpa` tables (none expected); adjust policy count assertions on `storage.objects` as needed.

**Grants/RLS impact:** New role + one storage policy; explicit `REVOKE ALL FROM PUBLIC` on role usage where applicable; **no** change to `notification_sends`, cron route, or E03 owner policies.

---

## 10. Phase 2 file list (after architect approval)

| Path | Purpose |
| --- | --- |
| `.github/workflows/nightly-backup.yml` | Scheduled backup |
| `scripts/nightly-backup/*` | Dump, storage fetch, encrypt, upload, preflight |
| `supabase/migrations/20251215140200_e05_backup_dump_role.sql` | Role + storage policy (name/timestamp finalized in implementation) |
| `supabase/tests/009_e05_backup_role_and_storage.sql` | pgTAP |
| `ops/n8n/lpa-watcher-workflow.json` | Watcher export |
| `ops/backup/README.md` | Owner instructions for pubkey |
| `docs/engineering/operations/backup-restore-drill-checklist.md` | REQ-83..88 |
| `docs/engineering/implementation/integrations-backlog.md` | New rows: R2, GHA backup env, age pubkey |
| `tests/unit/nightly-backup-*.test.ts` | Workflow triggers, refuse pubkey, no artifact, no secret echo |
| `lib/n8n/watcher-ping.ts` | Add `NIGHTLY_BACKUP_JOB_NAME` |

**STOP rule:** If implementation requires changes beyond this design (extra migrations, service-role use, second bucket policy, or trigger changes), stop before push and report.

---

## 11. Owner items (outside repo)

- Create GitHub environment and secrets (§7).
- Create R2 bucket (EU) + **30-day lifecycle rule**.
- Add `ops/backup/backup-recipient.pub` (public key bytes only).
- Create Auth user `backup` / `backup@example.com`; no panel roles.
- Set `lpa_backup_dump` password on production Postgres.
- Import n8n workflow; set real webhook URL and alert email.
- Execute restore drill per checklist (counts only).

---

## 12. Out of scope (unchanged)

E05.1 cron logic, E03 bucket limits/MIME, E06 admin matrix, project-wide PITR, merging to `main`.