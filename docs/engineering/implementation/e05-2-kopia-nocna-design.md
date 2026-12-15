# E05.2 (SEL-209) — design note: Kopia nocna i wartownik

Status: **Phase 2 implemented** on branch `cursor/story-kopia-nocna-i-wartownik` pending review. Architect approved design **with changes** (2026-12-15). This note does not claim merge or production sign-off.

Story: `_bmad-output/initiative-panel-lpa-v1/tickets/epic-powiadomienia/tickets/story-kopia-nocna-i-wartownik.md`  
Epic architecture: `_bmad-output/initiative-panel-lpa-v1/tickets/epic-powiadomienia/arch-epic-powiadomienia/arch-epic-powiadomienia.md`  
Base branch: `integration/panel-v1`

## Summary

GitHub Actions (`nightly-backup.yml`) runs nightly in environment `panel-production-backup`, dumps schema `lpa` via role `lpa_backup_dump`, copies `lpa-workshop-files` using the backup Auth user (Storage JWT with `app_metadata.lpa_backup = true`), encrypts with age to `ops/backup/backup-recipient.pub`, uploads to EU R2, verifies `head-object` size &gt; 0, then pings n8n with `nightly-backup` only. n8n export in `ops/n8n/lpa-watcher-workflow.json` watches `reminder-cron` and `nightly-backup` (2 h / 26 h stale, weekly alive).

## Architect approval deltas (binding)

| Change | Implementation |
| --- | --- |
| Storage principal | Policy on `app_metadata.lpa_backup = 'true'`, not email. Owner sets claim on backup Auth user. |
| Dump role | `lpa_backup_dump` LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT **BYPASSRLS**; SELECT on all `lpa` tables and sequences; no auth/storage USAGE; no writes. Password owner-only. |
| pg_dump client | Workflow installs **postgresql-client-17**; `BACKUP_DATABASE_URL` uses **direct/session** host (not pooler). |
| age public key | Committing `ops/backup/backup-recipient.pub` is allowed; coder does not add key bytes; private key never in repo; refuse when pubkey missing. |
| Disk / verify | Stage in `mktemp -d`, wiped on EXIT; upload then **head-object** before n8n ping. |
| Workflow hardening | `permissions: contents: read`; actions pinned by SHA; `timeout-minutes: 120`; schedule only from default branch after owner merges to `main`. |
| Tests | REQ-61 automated scan; REQ-82 dry-run asserts secrets not echoed; integration backup-only user has no panel home. |

## AD / INV mapping

| Decision | How E05.2 implements it |
| --- | --- |
| **AD-71** | age encrypt; pubkey path; refuse when absent; private key owner-only |
| **AD-73** | `nightly-backup` GHA; shared n8n export with `reminder-cron` |
| **V-04a** | `app_metadata.lpa_backup` Storage SELECT on `lpa-workshop-files` only; dump role separate from service role |
| **AD-6 / REQ-61** | No `SUPABASE_SERVICE_ROLE_KEY` in backup workflow/scripts |

## 1. GitHub Actions workflow

**File:** `.github/workflows/nightly-backup.yml`

- Triggers: `schedule` (`0 2 * * *` UTC) and `workflow_dispatch` only — no PR/push.
- **Schedule note:** GitHub runs scheduled workflows from the repository **default branch** only. Until the workflow is on `main`, no production backup runs (owner merges via `integration/panel-v1` then `main`).
- Environment **`panel-production-backup`**: owner configures secrets and a **deployment branch rule limited to `main`**.
- Installs `postgresql-client-17`, pinned `age` v1.2.0, `awscli`, `npm ci`, runs `scripts/nightly-backup/run-backup.sh`.
- Masks secrets; `set +x`; no artifacts.

## 2. Read-only database role

**Migration:** `supabase/migrations/20251215140200_e05_backup_dump_role.sql`

- Role `lpa_backup_dump` with **BYPASSRLS** (dump reads all `lpa` rows without widening panel RLS).
- **No password** in migration — owner sets role password in Postgres; GitHub env stores it as **`BACKUP_DATABASE_PASSWORD`** (passed to `pg_dump` **only** via `PGPASSWORD`). **`BACKUP_DATABASE_URL`** is the **direct/session** connection string **without** userinfo password (e.g. `postgresql://lpa_backup_dump@host:5432/postgres`, not pooler).

## 3. Storage backup user (REQ-62..65)

- Owner creates Auth user (e.g. `backup@example.com`) with `app_metadata: { "lpa_backup": true }` — **owner item**.
- Policy `lpa_workshop_files_select_backup`: `bucket_id = 'lpa-workshop-files' AND (auth.jwt() -> 'app_metadata' ->> 'lpa_backup') = 'true'`.
- Hosted Supabase already grants `authenticated` the Storage table privileges needed for RLS; prepush stubs mirror that for local pgTAP (not duplicated in this migration).
- pgTAP `009_e05_backup_role_and_storage.sql`: one SELECT policy, trainer isolation, backup read, no INSERT.
- Integration: user with claim only and no `lpa.user_roles` → `resolveRoleHomePath` is null.

## 4. age encryption

- Public key at `ops/backup/backup-recipient.pub` (owner may commit).
- `scripts/nightly-backup/require-backup-recipient.sh` fails closed when missing.

## 5. R2

Secrets: `R2_ENDPOINT`, `R2_BUCKET_NAME`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`. EU bucket + **30-day lifecycle** — owner dashboard.

## 6. n8n

`ops/n8n/lpa-watcher-workflow.json` — job names, 2 h / 26 h / weekly metadata, no webhook URLs.

## 7. Secrets (environment)

`BACKUP_DATABASE_URL` (no embedded password), `BACKUP_DATABASE_PASSWORD` (owner-only; workflow masks; scripts set `PGPASSWORD` for `pg_dump` only), `BACKUP_SUPABASE_URL`, `BACKUP_SUPABASE_ANON_KEY`, `BACKUP_AUTH_EMAIL`, `BACKUP_AUTH_PASSWORD`, `N8N_WATCHER_WEBHOOK_URL`, R2 quartet.

## 8. Restore drill

`docs/engineering/operations/backup-restore-drill-checklist.md`

## 9. REQ matrix (verification)

| REQ | Verification |
| --- | --- |
| 57 | `nightly-backup-workflow.test.ts` schedule + no PR trigger |
| 58 | `nightly-backup-dump-args.test.ts` |
| 59 | `fetch-workshop-files.mjs` bucket constant `lpa-workshop-files` |
| 60 | pgTAP `009` BYPASSRLS + SELECT on lpa |
| 61 | `nightly-backup-no-service-role.test.ts` |
| 62–65 | pgTAP `009` + `e05-backup-panel-access.test.ts` |
| 66–67 | `run-backup.sh` uses `age -r` |
| 68 | `nightly-backup-secrets.test.ts` missing pubkey |
| 69 | `nightly-backup-private-key.test.ts` |
| 70 | Manual / checklist |
| 71–72 | Workflow R2 env; lifecycle owner dashboard (manual) |
| 73 | workflow test no `upload-artifact` |
| 74–75 | `run-backup.sh` POST `nightly-backup` |
| 76–80 | `n8n-watcher-export.test.ts` |
| 81 | Design §7 + workflow env secrets |
| 82 | `nightly-backup-secrets.test.ts` dry-run |
| 83–88 | `backup-restore-drill-checklist.md` |

## 10. File list (implemented)

| Path | Purpose |
| --- | --- |
| `.github/workflows/nightly-backup.yml` | Scheduled backup |
| `scripts/nightly-backup/*` | Orchestration |
| `supabase/migrations/20251215140200_e05_backup_dump_role.sql` | Role + policy |
| `supabase/tests/009_e05_backup_role_and_storage.sql` | pgTAP |
| `ops/n8n/lpa-watcher-workflow.json` | Watcher export |
| `ops/backup/README.md` | Pubkey instructions |
| `docs/engineering/operations/backup-restore-drill-checklist.md` | Owner drill |
| `tests/unit/nightly-backup-*.test.ts` | Workflow, secrets, service-role boundary |
| `tests/integration/e05-backup-panel-access.test.ts` | Panel boundary |
| `lib/n8n/watcher-ping.ts` | `NIGHTLY_BACKUP_JOB_NAME` |

**STOP rule:** unchanged — report before push if further migration/grant changes needed.

## 11. Owner items

- GitHub environment `panel-production-backup` with secrets (§7) and **deployment branch rule: `main` only**.
- Set `app_metadata.lpa_backup = true` on the backup Auth user (not an email-based policy).
- Set `lpa_backup_dump` password as GitHub secret **`BACKUP_DATABASE_PASSWORD`**; set **`BACKUP_DATABASE_URL`** to the **direct** Postgres endpoint (not transaction pooler) **without** userinfo password.
- R2 EU bucket + 30-day lifecycle.
- Add `ops/backup/backup-recipient.pub` when ready.
- Import n8n workflow; configure alert email and webhook.
- Restore drill per checklist.

## 12. Out of scope

E05.1 cron logic, E03 bucket MIME/size rules, E06, project-wide PITR.