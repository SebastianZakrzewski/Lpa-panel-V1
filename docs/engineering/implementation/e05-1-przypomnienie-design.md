# E05.1 (SEL-208) — design note: Przypomnienie i spóźnienie

Status: Phase 1 design for architect review. Implementation (Phase 2) follows only after written approval in chat. This note does not claim sign-off.

Story: `_bmad-output/initiative-panel-lpa-v1/tickets/epic-powiadomienia/tickets/story-przypomnienie-i-spoznienie.md`  
Epic architecture: `_bmad-output/initiative-panel-lpa-v1/tickets/epic-powiadomienia/arch-epic-powiadomienia/arch-epic-powiadomienia.md`  
Base branch: `integration/panel-v1` @ `7dd040d`

## Summary

Production hourly cron at `app/api/cron/notices/` runs orphan storage sweep on every pass, sends MSG-01 on Warsaw day 1 and MSG-02 on Warsaw day 6 (previous obligation month / late class), records sends in G10 `lpa.notification_sends`, then pings n8n with the job name `reminder-cron` only. Mail rules call existing `classifyMonths` (AD-62). Login from mail links returns to `/months?month=YYYY-MM` via AD-72 / E01 `resolveSafeReturnPath`.

## AD / INV mapping

| Decision | How this story implements it |
| --- | --- |
| **AD-66** | One route, hourly; mail sends only at Warsaw civil time ≥ 08:00; orphan sweep every pass including before 08:00. |
| **AD-67** | Insert `notification_sends` with `sent_at` null before Resend; idempotency key `trainerId + kind + periodMonth`; set `sent_at` on accept; leave null on reject; retry any row with null `sent_at`; unique triple enforces one row under concurrency. No stored provider key lifetime (REQ-26). |
| **AD-68** | **New** MSG-02 *claims* only when Warsaw civil **day is 6** and class is `late`. Retries with existing null `sent_at` run on later hours/days. No new claim when the first production run sees day 6 already past for that month — narrows spine mail wording without editing AD-17 text. |
| **AD-69** | Recipients from Auth admin + `lpa.user_roles` + `lpa.trainers` read path (see below). |
| **AD-70** | n8n ping after pass completes; payload job name only; failed ping does not delete send rows; logs counts + target month, never recipient.email. |
| **AD-72** | `returnPath` on login; proxy preserves path; `signInAction` already uses `resolveSafeReturnPath`; SCR-01 without `returnPath` → role home (REQ-46). |
| **AD-74** | HTML in `lib/mail/` from epic EXPERIENCE + `msg-przypomnienie.html` shell. |
| **AD-17** (spine) | Inherited; AD-68 recorded in epic only. |
| **AD-6 / REQ-54** | Service client imported only under `app/api/cron/notices/**` (existing ESLint boundary). |
| **INV** | None on this story. INV-8 unchanged (E04). |

Binding FRs: FR-39, FR-40, FR-64, FR-65, FR-66 via story E05-REQ-01..56.

## Data / DB (G10 only — STOP rule)

**Single migration** (additive, timestamp after `20251215130000`, proposed `20251215130100_e05_notification_sends.sql`):

```sql
-- Columns: id uuid PK default gen_random_uuid(),
--   trainer_id uuid NOT NULL REFERENCES lpa.trainers(id) ON DELETE CASCADE,
--   kind text NOT NULL CHECK (kind IN ('month_reminder', 'late_notice')),
--   period_month date NOT NULL (first of month),
--   sent_at timestamptz NULL
-- UNIQUE (trainer_id, kind, period_month)
-- ENABLE ROW LEVEL SECURITY
-- No CREATE POLICY for authenticated
-- No GRANT to authenticated (schema USAGE alone does not expose the table)
```

Rollback: `DROP TABLE IF EXISTS lpa.notification_sends;`

Regenerate `lib/supabase/database.types.ts` after migration in Phase 2.

**Grants / RLS impact:** Authenticated panel users gain no access to send log rows (REQ-56). Cron uses service role (bypasses RLS). No changes to existing table grants, policies, triggers, or SQL functions beyond G10. If implementation discovers any extra DB change is required, **STOP** and report to Delivery (process STOP rule).

## Module layout (Phase 2)

| Area | Path | Role |
| --- | --- | --- |
| HTTP entry | `app/api/cron/notices/route.ts` | Auth `CRON_SECRET`, production gate, invoke pass, JSON response |
| Cron orchestration | `app/api/cron/notices/run-reminder-pass.ts` | Service client only here or in children of this folder |
| Repositories (service) | `app/api/cron/notices/repositories/` | `notification-sends`, orphan sweep, recipient load |
| Pure send rules | `features/notices/domain/` | When to open claims, Warsaw calendar, AD-68, morning gate; calls `classifyMonths` |
| Mail | `lib/mail/` | Render MSG-01/02, `MailSender` adapter |
| Warsaw | `lib/dates/warsaw.ts` | Existing helpers + `warsawInstant` for tests |
| Classifier | `features/report/domain/classify-months.ts` | Unchanged (REQ-09, 10) |
| Login seam | `proxy.ts`, `login-form.tsx`, `sign-in-action.ts` | returnPath wiring (E01) |

`features/notices/domain/` has no I/O. Cron repositories may use `auth.admin.listUsers` / per-user fetch for `email_confirmed_at` and exclude `backup@example.com` (or seed-defined technical email).

### AD-69 recipient source (service role, cron module only)

1. List candidate trainers: `lpa.user_roles` where `role = 'trainer'` (service client, schema `lpa`).
2. For each user id, **Auth Admin API** (`auth.admin.getUserById`): require `email_confirmed_at` (REQ-27); read email for sending only inside cron pass (not logged, REQ-51).
3. Exclude technical user: email equals configured constant `backup@example.com` in tests/seed (REQ-29).
4. Load reporting context via **new read-only repository** `app/api/cron/notices/repositories/cron-trainer-reporting-repository.ts` selecting `first_reporting_month`, `final_reporting_month` from `lpa.trainers` (REQ-30). Extend `tests/unit/e01-no-admin-trainer-write.test.ts` allowlist for this file only (read-only, no admin writes).
5. Build `ClassifyMonthsInput` from `lpa.app_config`, `lpa.monthly_reports` for that trainer, injected `now`.

No second classifier. Admin-only accounts without trainer role are excluded by step 1.

## Cron route behaviour

1. **Production gate (REQ-02, 52, 53):** see seam answer below.
2. **Secret (REQ-03):** `Authorization: Bearer ${CRON_SECRET}` (or project convention); 401 without.
3. **Every pass:** orphan storage sweep (REQ-06..08).
4. **If Warsaw time &lt; 08:00:** skip mail sends (REQ-04); sweep still runs (REQ-06).
5. **If ≥ 08:00:** for each eligible trainer, evaluate day 1 / day 6 rules, open claims, send due mail, update `sent_at`.
6. **End of pass:** n8n ping `reminder-cron` (REQ-47, 48); log summary (REQ-50, 51).

Orphan sweep: Storage API list/delete under bucket `lpa-workshop-files` only; object `created_at` &gt; 24h and no `lpa.workshop_documents` row referencing path/key. Uses same service client as E03 bucket policy (owner-folder layout); no migration change expected.

## Adapters and integrations backlog (Phase 2)

| Service | Adapter | Local / CI fake |
| --- | --- | --- |
| Resend | `lib/mail/resend-mail-sender.ts` | `lib/mail/fake-mail-sender.ts` records calls in memory |
| n8n watcher | `lib/n8n/watcher-ping.ts` | `lib/n8n/fake-watcher-ping.ts` |

Append rows to `docs/engineering/implementation/integrations-backlog.md` before Phase 2 PR merge. No real API keys or webhook URLs in repo.

## Seam decisions (explicit answers)

### REQ-43 / AD-72 — return path without open redirect

**Problem:** `proxy.ts` redirects unauthenticated `/months?month=…` to `/login` and drops the query (lines 56–64).

**Design:**

1. **Proxy:** redirect to `/login?returnPath=${encodeURIComponent(pathname + search)}` when blocking protected routes (only when `returnPath` itself passes `isSafeRelativeReturnPath` — reuse shared helper from `safe-return-path.ts` via a tiny `lib/auth/login-redirect.ts` to avoid importing server-only code in middleware if needed; or duplicate the minimal check in middleware).
2. **Login page / `LoginForm`:** read `returnPath` from `useSearchParams()`; pass to `signInAction({ email, password, returnPath })` (action already supports it; schema gets `.strict()` in Phase 2).
3. **Server:** existing `resolveSafeReturnPath` rejects absolute URLs, `//`, encoded tricks (REQ-44, 45).
4. **SCR-01 (REQ-46):** login without `returnPath` query → `resolveSafeReturnPath(undefined, …)` → role home; unchanged.
5. **Mail links (REQ-42):** absolute URL `https://{NEXT_PUBLIC_SITE_URL}/months?month=YYYY-MM` — first hit may redirect to login with preserved `returnPath`.

No change to AD-22 role-home rules beyond AD-72.

### REQ-52 / REQ-02 — production detection on Vercel

`NODE_ENV === 'production'` is **true on Vercel Preview** builds. Use:

```ts
function isReminderCronEnabled(): boolean {
  if (process.env.CI === "true") return false;
  if (process.env.VERCEL_ENV === "production") return true;
  return false; // preview, development, local, undefined VERCEL_ENV
}
```

Local `next dev` and CI route tests: 404/disabled (REQ-53). Unit/route tests inject/env-stub this guard.

### REQ-01 — hourly cron schedule

Add repo-root **`vercel.json`**:

```json
{
  "crons": [{ "path": "/api/cron/notices", "schedule": "0 * * * *" }]
}
```

Vercel Cron is UTC; Warsaw 08:00 send gate is enforced in application code (AD-66), not by schedule. **Owner/dashboard:** confirm Cron Jobs enabled on the Production Vercel project after deploy; Preview must not register this cron (disabled by `isReminderCronEnabled` even if invoked manually).

### Storage sweep

Service role `storage.from('lpa-workshop-files').list` + delete objects with no matching `workshop_documents.storage_path` (exact key matching per E03 conventions). Integration test seeds orphan object via Storage API in cron module.

## Test plan per acceptance (E05-REQ-01..56)

| REQ group | Planned tests |
| --- | --- |
| 04–06, 19 | Vitest: `warsawInstant(2026,3,29,7,59)` vs `8,0` and Oct DST dates; sweep called both times; send only ≥ 08:00 |
| 11–14, 19 | Vitest day 1: 2026-03-01 & 2026-11-01; obligation/backlog/submitted/absent |
| 15–18 | Vitest day 6: 2026-03-06 & 2026-11-06; no backfill when first run day &gt; 6; one MSG-02; retry null `sent_at` |
| 09–10 | Vitest spy: `classifyMonths` called; no duplicate classifier module |
| 27–30 | Vitest fixtures: unconfirmed, admin-only, backup, null `first_reporting_month` |
| 20–26 | Integration: concurrent claim → one row; reject → null `sent_at`; retry same idempotency key |
| 07–08, 55–56 | Integration orphan delete; pgTAP `008_e05_notification_sends.sql` unique triple, RLS on, authenticated SELECT denied |
| 31–42 | Vitest snapshot/strings on rendered HTML/text; no rate/PESEL/child/other trainer |
| 43–46 | Playwright mobile: mail link → login → month URL; evil `returnPath` ignored; SCR-01 → home |
| 01–03, 47–51, 52–54 | Route Vitest/integration: secret, non-prod 404, fake n8n, log shape; ESLint + existing service-import test |
| 55–56 | pgTAP + migration test |

Verification table dates (story): 2026-03-29, 2026-10-25 (07:59/08:00); day 1 on 2026-03-01, 2026-11-01; day 6 on 2026-03-06, 2026-11-06.

Cleanup order in tests: `notification_sends` → `report_revisions` → `workshop_documents` → `workshops` → `monthly_reports` → `facilities` → auth users.

## Phase 2 risks / open questions for architect

1. **Resend idempotency key TTL** — story open question; verify against Resend docs at implementation; do not store TTL in DB (REQ-26).
2. **Backup user email** — confirm seed/production constant for `backup` exclusion (AD-69).
3. **`vercel.json` crons** — acceptable in repo vs dashboard-only for owner ops?
4. **Middleware import** — share `isSafeRelativeReturnPath` with `proxy.ts` without pulling server-only Supabase (prefer small shared domain file).
5. **Service-role code location** — all under `app/api/cron/notices/**` per ESLint; keep pass logic shallow or split files in that folder only.

## Out of scope (unchanged)

E05.2 nightly backup, E06 admin matrix, E04 classifier edits, E03 submit gates, spine AD-17 text edits.