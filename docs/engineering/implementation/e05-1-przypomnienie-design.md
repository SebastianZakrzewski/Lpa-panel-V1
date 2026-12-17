# E05.1 (SEL-208) — design note: Przypomnienie i spóźnienie

Status: Phase 2 implemented on branch `cursor/story-przypomnienie-i-spoznienie` (PR #30). Architect design approved with changes 2026-12-15 (Winston under owner autonomy). This note does not claim merge or production sign-off.

Story: `_bmad-output/initiative-panel-lpa-v1/tickets/epic-powiadomienia/tickets/story-przypomnienie-i-spoznienie.md`  
Epic architecture: `_bmad-output/initiative-panel-lpa-v1/tickets/epic-powiadomienia/arch-epic-powiadomienia/arch-epic-powiadomienia.md`  
Base branch: `integration/panel-v1`

## Summary

Production hourly cron at `app/api/cron/notices/` runs a bounded orphan storage sweep on every pass, sends MSG-01 on Warsaw day 1 and MSG-02 on Warsaw day 6 (previous obligation month / late class), records sends in G10 `lpa.notification_sends`, then pings n8n with the job name `reminder-cron` only. Mail rules call existing `classifyMonths` (AD-62). Login from mail links returns to `/months?month=YYYY-MM` via AD-72 / shared `isSafeRelativeReturnPath` + E01 `resolveSafeReturnPath`.

## Architect approval deltas (2026-12-15)

| Change | Implementation |
| --- | --- |
| G10 `REVOKE ALL` + month CHECK | `supabase/migrations/20251215130100_e05_notification_sends.sql`; pgTAP `008_e05_notification_sends.sql` (plan 12, service_role least privilege) |
| Shared `isSafeRelativeReturnPath` | `lib/auth/is-safe-relative-return-path.ts`; `proxy.ts` + `features/account/domain/safe-return-path.ts`; proxy skips `/api/**` |
| Cron enabled only in production | `VERCEL_ENV === 'production' && CI !== 'true'` in `cron-auth.ts`; 404 otherwise |
| `CRON_SECRET` | `crypto.timingSafeEqual` on equal-length UTF-8 buffers; length mismatch → reject; 401 |
| `vercel.json` crons in repo | Hourly `0 * * * *` → `/api/cron/notices` |
| Orphan sweep bounds | Bucket `lpa-workshop-files` only; owner-folder layout via explicit prefix recursion; exact key match to `lpa.workshop_documents.object_key`; `created_at` &gt; 24h; max 200 deletes per pass; counts in log only |
| AD-67 claim + Resend key | Insert claim row (unique triple); on `23505` load existing row; send only when `sent_at` null; idempotency key ``${trainerId}:${kind}:${periodMonth}`` |
| Resend idempotency TTL | Documented per [Resend idempotency keys](https://resend.com/docs/dashboard/emails/idempotency-keys) (keys expire after **24 hours**). **Residual risk (accepted):** a retry more than 24h after an unrecorded provider accept may send a duplicate. No TTL stored in DB (REQ-26). |
| Technical recipients | `LPA_TECHNICAL_EMAILS` comma-separated env; lowercase compare; tests/seed use `backup@example.com` only |
| Service role boundary | Imports only under `app/api/cron/notices/**`; recipients via `auth.admin.getUserById` per trainer; emails only in memory during pass |

## AD / INV mapping

| Decision | How this story implements it |
| --- | --- |
| **AD-66** | One route, hourly; mail sends only at Warsaw civil time ≥ 08:00; orphan sweep every pass including before 08:00. |
| **AD-67** | Claim row in `notification_sends` with `sent_at` null before Resend; idempotency key as above; set `sent_at` on accept; leave null on reject; retry any row with null `sent_at`; unique triple enforces one row under concurrency. |
| **AD-68** | MSG-02 *claims* only when Warsaw civil **day is 6** and class is `late`. Retries with existing null `sent_at` run on later hours/days. |
| **AD-69** | `listTrainerRoleUserIds` → `auth.admin.getUserById` (confirmed email) → exclude technical set; reporting window from `cron-trainer-reporting-repository.ts` (read-only). |
| **AD-70** | n8n ping after pass; payload job name only; failed ping does not delete send rows; logs counts + target month, never addresses (`formatCronPassLog` tested without `@`). |
| **AD-72** | `returnPath` on login; proxy for protected **pages** only; `signInAction` strict schema + `resolveSafeReturnPath`; SCR-01 without `returnPath` → role home. |
| **AD-74** | HTML in `lib/mail/` from epic EXPERIENCE + shell patterns. |
| **AD-6 / REQ-54** | Service client imported only under `app/api/cron/notices/**` (`e05-service-import.test.ts` + ESLint). |

## Data / DB (G10 only — STOP rule)

**Migration:** `supabase/migrations/20251215130100_e05_notification_sends.sql` (timestamp after `20251215130000`).

- Table `lpa.notification_sends`: `trainer_id`, `kind` (`month_reminder` | `late_notice`), `period_month`, `sent_at`.
- `CHECK (period_month = date_trunc('month', period_month))`.
- `UNIQUE (trainer_id, kind, period_month)`.
- `ENABLE ROW LEVEL SECURITY` with **no** authenticated policy.
- `REVOKE ALL ON lpa.notification_sends FROM PUBLIC, anon, authenticated`.
- `GRANT` to `service_role` only (comment: consumed solely by `app/api/cron/notices/`): `SELECT`/`INSERT`/`UPDATE` on `notification_sends`; `SELECT` on `workshop_documents`, `monthly_reports`, and `app_config` (trainers / `user_roles` already in baseline). pgTAP asserts no `DELETE`/`TRUNCATE` on `notification_sends` and read-only on the three lookup tables.
- Mail **from** address: owner-supplied `EMAIL_FROM` env only (Resend adapter errors in production when missing; fake sender does not require it). No literal sender mailbox in source.

Rollback: `DROP TABLE IF EXISTS lpa.notification_sends;`

Types: `lib/supabase/database.types.ts` updated for `notification_sends` (regenerate via `supabase gen types` in normal workflow).

Baseline pgTAP table count: 17 (`000_lpa_baseline.sql`).

## Module layout

| Area | Path |
| --- | --- |
| HTTP entry | `app/api/cron/notices/route.ts` |
| Auth gate | `app/api/cron/notices/cron-auth.ts` |
| Pass | `app/api/cron/notices/run-reminder-pass.ts` |
| Orphan sweep | `app/api/cron/notices/orphan-storage-sweep.ts` |
| Repositories | `notification-sends-repository.ts`, `cron-trainer-reporting-repository.ts` |
| Domain | `features/notices/domain/` (`reminder-send-rules.ts`, `technical-emails.ts`, …) |
| Mail | `lib/mail/*` |
| Return path | `lib/auth/is-safe-relative-return-path.ts`, `proxy.ts`, `lib/ui/components/ui/login-page.tsx`, `sign-in-action.ts` |
| Schedule | `vercel.json` |

## REQ-43 / AD-72 — return path

1. **Shared helper:** `lib/auth/is-safe-relative-return-path.ts` (framework-free; no server-only / Supabase).
2. **Proxy:** protected prefixes `/company`, `/months`, `/facilities`, `/admin`; **not** `/api/**`; safe paths → `/login?returnPath=…`.
3. **Playwright:** `e2e/reminder-mail-login-mobile.spec.ts` — mail link → login → month URL; evil `returnPath` variants → role home; SCR-01 without `returnPath` → home; isolated pages + `waitForURL` after each navigation.

## Cron route behaviour

1. **Production gate:** `isReminderCronEnabled()` → 404 if false.
2. **Secret:** Bearer `CRON_SECRET`; `verifyCronSecret` → 401 if wrong.
3. **Every pass:** `sweepOrphanWorkshopFiles`.
4. **Warsaw &lt; 08:00:** skip mail; sweep still runs.
5. **Warsaw ≥ 08:00:** eligible trainers → claim → send → `markNotificationSent` on accept.
6. **End:** n8n `reminder-cron`; JSON log without `@`.

## Integrations

See `docs/engineering/implementation/integrations-backlog.md` (Resend, n8n, Vercel Cron, `LPA_TECHNICAL_EMAILS`).

## Test mapping (AC)

| Area | Tests |
| --- | --- |
| G10 RLS / REVOKE / constraints | `supabase/tests/008_e05_notification_sends.sql`, baseline count |
| Send rules / Warsaw / AD-68 | `tests/unit/reminder-send-rules.test.ts` |
| Cron auth | `tests/unit/cron-auth.test.ts`, `tests/unit/notices-cron-route.test.ts` |
| Log shape (no email) | `tests/unit/cron-pass-log.test.ts` |
| Mail copy | `tests/unit/render-reminder-mail.test.ts` |
| Service import boundary | `tests/unit/e05-service-import.test.ts` |
| Claim + orphan sweep | `tests/integration/e05-reminder-cron.test.ts` |
| returnPath | `tests/unit/safe-return-path.test.ts`, `e2e/reminder-mail-login-mobile.spec.ts` |
| Safe return / sign-in | existing E01 unit tests + strict sign-in schema |

## Out of scope (unchanged)

E05.2 nightly backup, E06 admin matrix, E04 classifier edits, E03 submit gates, spine AD-17 text edits.