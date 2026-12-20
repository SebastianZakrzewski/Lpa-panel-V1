# Email automation — production rollout runbook

Owner-gated checklist for turning on Life Plan Academy (LPA) trainer email automation in production **after** merging `integration/panel-v1` into `main`. Repository artifacts are the source of truth; this document uses placeholders only (no real hostnames, emails, person names, or secrets).

**Related files**

- M1 (confirm signup): `auth-confirmation-template.html`
- M2 (reset password): `auth-recovery-template.html`
- Hero assets (deployed with the app): `/email/m1-hero.jpg` … `/email/m9-hero.jpg` under `public/email/`
- Hourly cron: `vercel.json` → `GET /api/cron/notices` (production only)

---

## M1–M9 overview

| ID | Purpose | Trigger | Sender mechanism | Dedupe / once-guard | Hero asset |
| --- | --- | --- | --- | --- | --- |
| **M1** | Email signup confirmation | Trainer registers with email/password; Supabase Auth sends before first login | Supabase Auth **Confirm signup** template (dashboard HTML paste) | Supabase Auth one-time confirmation link (OTP expiry, see Step 3) | `/email/m1-hero.jpg` |
| **M2** | Password recovery | Trainer requests password reset | Supabase Auth **Reset password** template | Supabase Auth recovery link (same OTP expiry) | `/email/m2-hero.jpg` |
| **M3** | Welcome after activation | Successful email confirm (`/auth/confirm`) or Google OAuth callback (`/auth/callback`) for an active trainer | Resend via `sendOnboardingEmailsOnce` + `claim_notification_send` | `welcome:{trainerId}`; skip if `welcome_email_sent_at` is set; stamp via service role after M3+M9 succeed | `/email/m3-hero.jpg` |
| **M4** | Month-start reminder | Vercel Cron hourly; send on obligation month **day 1** from 08:00 Europe/Warsaw | Resend via `/api/cron/notices` | `month_reminder:{trainerId}:{YYYY-MM}` | `/email/m4-hero.jpg` |
| **M5** | Deadline-day reminder | Cron; reporting **deadline day** from 08:00 Warsaw | Resend via cron | `deadline_day:{trainerId}:{YYYY-MM}` | `/email/m5-hero.jpg` |
| **M6** | Late notice | Cron; **day after** deadline (same-day retry only) from 08:00 Warsaw | Resend via cron | `late_notice:{trainerId}:{YYYY-MM}` | `/email/m6-hero.jpg` |
| **M7** | Report submitted ack | Trainer submits a monthly report (server action) | Resend via `sendReportSubmittedMail` | `report_submitted:{reportId}:{version}` | `/email/m7-hero.jpg` |
| **M8** | Admin overdue summary | Cron; **day after** deadline from **09:00** Warsaw to each active admin | Resend via cron | `admin_overdue_summary:{adminUserId}:{YYYY-MM}` | `/email/m8-hero.jpg` |
| **M9** | New trainer admin alert | Same onboarding pass as M3 (after welcome claim succeeds) | Resend via `sendOnboardingEmailsOnce` | `admin_new_trainer:{adminUserId}:{trainerId}` per admin recipient | `/email/m9-hero.jpg` |

Cron kinds and claim RPCs live in migration `20251220120000_email_notification_sends_claim.sql`. M3/M9 onboarding and `welcome_email_sent_at` guarding live in `20251220140000_welcome_email_guard_backfill.sql`.

---

## Step 1 — Production Supabase migrations (owner-gated)

1. **Reconcile migration history** on the production Supabase project (dashboard or CLI) so applied versions match what `main` expects before adding new SQL.
2. **Apply both email-automation migrations in order** (do not deploy application code that calls the new RPCs or relies on the backfill until both are applied):
   1. `supabase/migrations/20251220120000_email_notification_sends_claim.sql` — extends `lpa.notification_sends` (`dedupe_key`, claim/mark/failure RPCs, expanded `kind` check for welcome/report/admin mail).
   2. `supabase/migrations/20251220140000_welcome_email_guard_backfill.sql` — **must run before code deploy** because it:
      - Backfills `welcome_email_sent_at` on all existing trainers where it was `NULL`, using `created_at` (or `now()`), so the next Google OAuth login does **not** fan out M3 welcome and M9 admin alerts to historical trainers.
      - Replaces `lpa.trainers_guard_profile_only()` so only JWTs with `role = service_role` may change `welcome_email_sent_at` (trainers and other roles cannot self-stamp or clear the column).
3. Confirm pgTAP / migration tests passed in CI on `main`; spot-check production: `lpa.claim_notification_send` exists and is `GRANT EXECUTE` to `service_role` only.

---

## Step 2 — Vercel production environment variables and deploy

Set or verify **Production** environment variables (names match `app/api/cron/notices/route.ts`, `lib/supabase/service.ts`, and `lib/mail/`):

| Variable | Required in production | Role |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | App + service Supabase client |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Cron route and onboarding/report mail (server only) |
| `NEXT_PUBLIC_SITE_URL` | Yes | Absolute links in mail and hero URLs (no trailing slash — templates use `{{ .SiteURL }}/email/...`) |
| `RESEND_API_KEY` | Yes | Real sends; route returns 500 if missing when `VERCEL_ENV=production` |
| `EMAIL_FROM` | Yes | Resend `from`; enforced when `VERCEL_ENV=production` |
| `EMAIL_REPLY_TO` | Optional | Resend reply-to when set |
| `CRON_SECRET` | Yes | Bearer token for `/api/cron/notices`; use at least 32 random characters; compared with `timingSafeEqual` (length must match) |
| `LPA_TECHNICAL_EMAILS` | Optional (recommended) | Comma-separated inboxes excluded from trainer-facing automation and used for dry-run targeting (see Step 4) |
| `N8N_WATCHER_WEBHOOK_URL` | Optional | When set, cron posts watcher ping after a pass; otherwise no-op fake watcher |

Also ensure standard app auth env vars (`NEXT_PUBLIC_SUPABASE_ANON_KEY`, Turnstile keys, etc.) are already configured for production.

**Deploy**

1. Merge `integration/panel-v1` → `main` (**owner-only**).
2. Wait for the Vercel production deployment status **Ready**.
3. **Hero assets:** For `n = 1..9`, request `GET <PRODUCTION_SITE_URL>/email/m{n}-hero.jpg` without authentication. Expect HTTP **200**, no redirect to login, and `Cache-Control` including long-lived public caching (`public, max-age=604800, stale-while-revalidate=86400` per `lib/security/http-headers.mjs`).

---

## Step 3 — Supabase Auth dashboard (M1 and M2)

Perform **after Step 2** so hero images resolve at `<PRODUCTION_SITE_URL>/email/m1-hero.jpg` and `m2-hero.jpg`.

1. **Authentication → URL configuration**
   - **Site URL:** `<PRODUCTION_SITE_URL>` with **no trailing slash**.
   - **Redirect URLs:** allow `/auth/confirm` and `/auth/confirm?flow=recovery` (and other approved app URLs already in use).
2. **Authentication → Email → SMTP:** Resend (or owner-approved custom SMTP) active for production.
3. **Authentication → Email → OTP / link expiry:** `3600` seconds (1 hour), matching M1/M2 copy.
4. **Authentication → Email Templates**
   - **Confirm signup**
     - Subject: `Potwierdź swój adres e-mail – Panel Trenera LPA`
     - Body: full HTML from `docs/engineering/email/auth-confirmation-template.html` (Go variables `{{ .SiteURL }}`, `{{ .ConfirmationURL }}` unchanged).
   - **Reset password**
     - Subject: `Ustaw nowe hasło – Panel Trenera LPA`
     - Body: full HTML from `docs/engineering/email/auth-recovery-template.html`.
5. Send a test message from the dashboard or complete Step 4 signup/reset flows and confirm images and buttons render.

---

## Step 4 — Post-deploy verification and cron dry-run

### Functional checks

| Mail | How to verify |
| --- | --- |
| **M1** | Register a **non-admin** test trainer with email/password; inbox receives confirmation with hero and CTA. |
| **M2** | Trigger password reset for that account; inbox receives recovery template. |
| **M3** | Complete M1 confirm (or OAuth signup); trainer receives welcome mail once. |
| **M9** | Same onboarding pass; each intended admin receives new-trainer alert (excluding technical/excluded addresses and self). |
| **M7** | Submit a test monthly report; trainer receives acknowledgement. |
| **M4–M6, M8** | Rely on cron timing, or temporarily align test data and clock windows; optional manual trigger of `/api/cron/notices` during dry-run (below). |

Use test inboxes only (`@example.com` addresses are excluded from automation by `isExcludedAutomatedEmail`).

### Cron dry-run (`/api/cron/notices`)

Production cron is enabled only when `VERCEL_ENV=production` (see `isReminderCronEnabled`).

1. Temporarily set `LPA_TECHNICAL_EMAILS` so it lists **admin/QA/test** inboxes **plus one dedicated test trainer inbox** you control—real trainer inboxes should remain deliverable for the dry-run except that single test address, **or** conversely: set technical list to cover all trainer emails you must not mail except one test inbox (team policy).
2. Call:

   ```bash
   curl -sS -H "Authorization: Bearer $CRON_SECRET" \
     "<PRODUCTION_SITE_URL>/api/cron/notices"
   ```

3. Inspect JSON `summary` (`mailAttempted`, `mailAccepted`, `adminSummary*` fields) and deployment runtime logs (`formatCronPassLog` JSON lines).
4. **Restore** `LPA_TECHNICAL_EMAILS` to admin/QA/test accounts only before leaving production in normal operation.

### Sign-off

- No unexpected mail to historical trainers after deploy (backfill + guard).
- M1/M2 links land on `/auth/confirm` (and recovery flow on `/reset-password` after exchange).
- Resend dashboards show expected messages; no 401 on cron with correct secret.

---

## Rollback notes (owner decision)

- Revert Auth templates to prior content in the dashboard if M1/M2 regress.
- Disabling cron: remove or pause the Vercel cron job in `vercel.json` deployment (requires code change) or block the route via deployment rollback—coordinate with owner.
- Database rollback of notification migrations is manual and not automated here; prefer forward fixes.