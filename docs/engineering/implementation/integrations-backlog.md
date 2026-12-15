# Integrations backlog

Status: empty. Autonomous mode from 2026-12-14. The owner wires every row after the twelve stories are on `integration/panel-v1`, as part of the one review of that branch. Delivery, coding agents, and review agents do not call a real external service and do not commit credentials.

Each story that introduces an external seam appends one row before its pull request merges. Dev and CI use the local or fake adapter in the row. The live Supabase project stays untouched. Migrations run only in the CI or local Supabase stack.

| Service | Adapter path | Local or fake behavior | Env vars the owner supplies | Story |
| --- | --- | --- | --- | --- |
| Cloudflare Turnstile (Auth captcha) | `lib/turnstile/config.ts`, `features/account/components/turnstile-field.tsx` | Test site key or `NEXT_PUBLIC_TURNSTILE_DISABLED=true` with `local-bypass` token; signup passes token to Auth only (no siteverify) | `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, Turnstile secret in Supabase Auth captcha dashboard | SEL-200 |
| Sentry EU | `lib/sentry/client.ts`, `lib/sentry/scrub.ts` | **Deferred to integrations phase (E01-REQ-53):** local/CI no-op via `captureExceptionNoop`; real adapter MUST use `createSentryBeforeSend()` in `beforeSend` (AD-37) when owner pins `@sentry/nextjs` after integration branch | `NEXT_PUBLIC_SENTRY_DSN`, Sentry org/project in EU | SEL-200 |
| Supabase Auth (captcha, 1h link, 8-char password, confirm email) | `supabase/config.toml` (local/CI); production via dashboard | Local matches production: `otp_expiry` 3600, `minimum_password_length` 8, `enable_confirmations` true | Supabase Auth settings in production and Preview | SEL-200 |
| Supabase Auth captcha on resend / sign-in | `features/account/actions/resend-confirmation-action.ts`, `features/account/actions/sign-in-action.ts` | Local/CI unchanged: no `captchaToken` on resend or `signInWithPassword` (AD-34 names signup only). Owner verifies after enabling Auth captcha in dashboard: if resend or sign-in are rejected without a token, wire Turnstile on those flows or accept non-disclosure resend UX. | Turnstile secret + Auth captcha provider | SEL-200 |
| Confirmation email HTML template | `docs/engineering/email/auth-confirmation-template.html` | Owner pastes into Supabase Auth template; local uses Inbucket | Auth template editor (production + Preview) | SEL-200 |
| Panel root `lang` attribute | `app/layout.tsx` | Pre-existing `lang="en"`; owner sets `lang="pl"` when panel language is taken as a whole (outside SEL-200) | n/a | Follow-up |
| Auth confirmation mail content (E01-REQ-55..57) | `docs/engineering/email/auth-confirmation-template.html` | Local/CI Auth does not send the pasted HTML file; owner pastes template in dashboard. Automated content tests deferred to integrations or manual verify. | Auth template editor | SEL-200 |

| Password recovery email HTML (MSG-03) | `docs/engineering/email/auth-recovery-template.html` | Owner pastes into Supabase Auth recovery template; local uses Mailpit | Auth template editor (production + Preview) | SEL-201 |
| Supabase Auth recovery redirect | `lib/site-url.ts` `buildAuthRecoveryRedirectUrl()`, `app/auth/confirm/route.ts` | Local `additional_redirect_urls` includes recovery confirm URL | Auth redirect allow list (production + Preview) | SEL-201 |
| Supabase Auth redirect (production + Preview) | `supabase/config.toml` (local/CI) | Local recovery confirm URL already allowed in `additional_redirect_urls` | Add `https://panel.<foundation-domain>/auth/confirm?flow=recovery` to Supabase Auth redirect URLs in production and Preview (placeholder hostname only in docs) | SEL-202 |
| Facilities digit-sequence CHECK on legacy rows | `features/facilities/domain/` (action rejects); no migration CHECK yet | Action rejects PESEL-shaped runs in notes, contact person, and phone | Owner runs violating-row count on prod (count only). If zero, follow-up migration adds the CHECK | SEL-202 |
| G7 violating-row count (`workshop_documents` duplicate `workshop_id`) | E03 migrations use advisory lock + trigger instead of unique index | Add unique when count is zero | Owner runs count only on live DB before enabling G7 | SEL-204 |
| `monthly_reports.kind` distribution on live DB | Panel writes `workshops` / `zero` only | Add CHECK when owner confirms domain | Owner count by kind (count only) | SEL-204 |
| Legacy `own_compensation` / `foundation_hours` vs G8 `own_pricing` / `teaching_periods` | Panel reads/writes G8 only | Dual-write to legacy columns | Owner confirms old app semantics before any backfill | SEL-204 |
| Old app updates submitted months (AD-53) | Panel actions refuse trainer writes when `status = submitted` | Phase-2 trainer lock trigger | Owner confirms whether legacy app mutates submitted rows | SEL-204 |
| Old app reads `agreement_rates` (G4) | Panel never selects `agreement_rates`; G12 definer only | REVOKE trainer SELECT | Owner security review: baseline grants trainers INSERT/UPDATE/DELETE on rates | SEL-204 |
| `lpa.app_config` row on production | Seeded in `supabase/seed/001-deterministic.sql` for local/CI only | Production must already hold the row | Owner verifies read-only in production; the panel never writes `app_config` | SEL-204 |
| E04.2 backlog month floor (`20251215130000_e04_backlog_month_floor.sql`) | `choose_zero_monthly_report` floor aligned with E04 classifier | Local/CI via `supabase db reset` | Apply migration to production as part of E04.2 / panel cutover | SEL-207 |
| Resend (MSG-01, MSG-02) | `lib/mail/resend-mail-sender.ts`, `lib/mail/fake-mail-sender.ts` | Local/CI use fake sender (no API key); production Resend requires `RESEND_API_KEY` and `EMAIL_FROM` (owner-supplied) | `RESEND_API_KEY`, `EMAIL_FROM` (owner-supplied), Resend domain/DNS per owner | SEL-208 |
| n8n watcher (`reminder-cron`, `nightly-backup` job names only) | `lib/n8n/watcher-ping.ts`, `lib/n8n/fake-watcher-ping.ts`, `ops/n8n/lpa-watcher-workflow.json` | Local/CI fake ping; production POST plain-text job name | `N8N_WATCHER_WEBHOOK_URL`, owner alert email in n8n UI | SEL-208, SEL-209 |
| Nightly backup (GitHub Actions) | `.github/workflows/nightly-backup.yml`, `scripts/nightly-backup/` | No runs on PR/CI; `BACKUP_DRY_RUN=1` for script tests | GitHub Environment `panel-production-backup` (branch rule: `main` only), secrets in design §7 | SEL-209 |
| Cloudflare R2 EU backup archive | `scripts/nightly-backup/run-backup.sh` | Dry-run skips upload | `R2_*` secrets, EU bucket + 30-day lifecycle in dashboard | SEL-209 |
| age backup recipient (public) | `ops/backup/backup-recipient.pub` | Missing pubkey refuses encrypt in CI/unit tests | Owner commits pubkey; private key offline only | SEL-209 |
| Backup Auth user Storage claim | `supabase/migrations/20251215140200_e05_backup_dump_role.sql` | Policy uses `app_metadata.lpa_backup` | Owner sets `app_metadata.lpa_backup=true` on backup user; `BACKUP_AUTH_*` + anon key in GHA env | SEL-209 |
| `lpa_backup_dump` Postgres role | same migration | Local/CI via migrations + pgTAP | Owner sets role password → `BACKUP_DATABASE_PASSWORD`; `BACKUP_DATABASE_URL` direct session host without URL password (not pooler) | SEL-209 |
| Vercel Cron schedule | `vercel.json` → `/api/cron/notices` hourly (`0 * * * *`) | Disabled outside `VERCEL_ENV=production` in route code | Enable Cron on Production project; `CRON_SECRET` in Production env | SEL-208 |
| Technical mail exclusion | `features/notices/domain/technical-emails.ts` | `LPA_TECHNICAL_EMAILS` comma list (tests: `backup@example.com`) | Owner confirms production technical inboxes | SEL-208 |

No other seams in this story.

Services the owner still wires at the end, once a story has added the adapter: Resend (email DNS), Cloudflare Turnstile, Sentry EU, n8n, Cloudflare R2 and the age backup key, GitHub environment secrets, and the live Supabase Auth settings. A service with no adapter in the tree has no row.

Local stand-ins the adapters use until that wiring: email to a console or local mailbox (Supabase Inbucket), Turnstile test keys or a verify-always fake, a Sentry no-op, and a backup job that writes to a local directory.

## Owner actions (pre go-live)

| Action | Notes |
| --- | --- |
| Upgrade zod past 4.6.6 and re-evaluate exceljs 4.4.0 transitive deps (unzipper, fstream, uuid, glob) before go-live | From E06.2 audit follow-up; guard test blocks read APIs in app code |
| E06.2 export overlap guard is per-instance only (no cross-instance lock) | Multiple concurrent exports on one instance serialize; other instances do not share the lock |
| Apply migration `20251215140300` at cutover | E06.2 admin export storage overlap / export support migration on production |

## Tech debt (not blocking)

| Item | Owner | Notes |
| --- | --- | --- |
| cloud-agent local Supabase start fails at Realtime migrate (CLI 3.6.0); local e2e unavailable for coders | engineering | CI remains the e2e gate; cloud agents run typecheck, lint, and unit only |
| After saving a new facility, Back from `/facilities/<id>` returns to `/facilities/new`; consider the new-facility page replacing its own history entry. Not a REQ; architect decision 2026-12-15. | product / UX | Low priority; does not block E02.1 merge |
| `tests/integration/e01-login-session.test.ts` still mints users inline | engineering | Tests dual-role admin metadata without the shared fixture wrapper; behaviour unchanged in E02.T |
| `e2e/facilities-trainer-mobile.spec.ts` and `e2e/login-recovery-role-switcher.spec.ts` use UI signup or bespoke admin-only users | engineering | E2E flows must exercise real signup/login paths; not replaced by service-role fixtures in E02.T |
| `tests/integration/e02-facilities.test.ts` missing guarded facility cleanup for rows created in tests | engineering | Adopt `tests/support/fixtures.ts` cleanup; PR #23 may adopt |
| `e2e/facilities-trainer-mobile.spec.ts` missing guarded facility cleanup for fixture-created rows | engineering | Adopt `tests/support/fixtures.ts` cleanup; PR #23 may adopt |
| E02.2 test cleanup debt: admin auth users from signInAsAdmin (tests/integration/e02-admin-facilities.test.ts) and createAdminSession (e2e/facilities-admin.spec.ts) are not deleted; insertIsolatedFacility (e2e/helpers/admin-facilities-data.ts) skips cleanup if setup throws (needs try/finally); the trainer-deny test leaves a fixed-name facility 'Własna placówka trenera'. Adopt cleanupTrainerAndFacilities with user ids. | engineering | Deferred from PR #23 locator-only push 2026-12-15 |
