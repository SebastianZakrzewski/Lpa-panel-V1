---
title: "E05 notices, backup, and watcher"
template: arch-epic
status: draft
created: 2026-12-14
updated: 2026-12-14
sources:
  - ../epic-powiadomienia.md
  - ../../../initiative-panel-lpa-v1.md
  - ../../../prd-panel-lpa-v1/prd-panel-lpa-v1.md
  - ../../../architecture-panel-lpa-v1/architecture-panel-lpa-v1.md
  - ../../../architecture-panel-lpa-v1/schema-map-panel-lpa-v1.md
  - ../../../ux-system-panel-lpa-v1/EXPERIENCE.md
  - ../../../ux-system-panel-lpa-v1/DESIGN.md
  - ../ux-epic-powiadomienia/EXPERIENCE.md
companions: []
---

# E05 notices, backup, and watcher

Epic technical design for [Powiadomienia](../epic-powiadomienia.md). Parent spine: [Architecture spine — Panel LPA v1](../../../architecture-panel-lpa-v1/architecture-panel-lpa-v1.md) and [Schema map — Panel LPA v1](../../../architecture-panel-lpa-v1/schema-map-panel-lpa-v1.md). Local decisions are AD-66 through AD-74. AD-75 through AD-79 stay reserved. Parent AD-1 through AD-20 stay in the spine. E01 holds AD-21 through AD-37. E02 holds AD-38 through AD-42 and reserved AD-43 through AD-49. E03 may use AD-50 through AD-61. E04 holds AD-62 through AD-65. This file does not reuse those numbers.

The owner accepted this pack on 2026-12-14 05:40 Europe/Warsaw and chose this short note instead of a separate full review. This file stays draft until the owner commits the `lpa` baseline pull. G10 is additive. The pull is still required before implementation.

## Table of Contents

- [Context and inherited spine](#context-and-inherited-spine)
- [Codebase grounding](#codebase-grounding)
- [Story seam contracts](#story-seam-contracts)
- [Data schema and migrations](#data-schema-and-migrations)
- [Component and state flows](#component-and-state-flows)
- [AI and probabilistic boundaries](#ai-and-probabilistic-boundaries)
- [Invariants and decisions](#invariants-and-decisions)
- [Stack](#stack)
- [Spine impact and deferred](#spine-impact-and-deferred)
- [Open questions](#open-questions)

## Context and inherited spine

The epic ticket is [Powiadomienia](../epic-powiadomienia.md). The product contract is the PRD [Panel LPA v1](../../../prd-panel-lpa-v1/prd-panel-lpa-v1.md). Mail copy is the epic [EXPERIENCE.md](../ux-epic-powiadomienia/EXPERIENCE.md). Tokens stay in the parent [DESIGN.md](../../../ux-system-panel-lpa-v1/DESIGN.md).

This epic owns trainer mail (CAP-6) plus the nightly copy and the watcher that the owner folded in on 2026-12-14. It moves OKR-1. OKR-1 has no numeric Passable band and no numeric Good band. E06 is the measuring instrument. This epic adds no latency budget.

Driving requirements: send the report reminder (FR-39), notify when a report is late and not backlog (FR-40), send that reminder by email on day 1 (FR-64), skip the reminder for a backlog month (FR-65), and skip the late notice for a backlog month (FR-66). INV-8 stays on E04. This epic does not submit a report.

Binding parent decisions, read-only:

| ID | Short title | What E05 inherits |
| --- | --- | --- |
| AD-5 | Resend | MSG-01 and MSG-02 use the Resend API. Auth mail stays on E01 |
| AD-6 | Service role | The service-role client is importable only from the cron module |
| AD-17 | Reminder cron | Production only. Hourly every day. `notification_sends` is the idempotency record. The route deletes orphans and calls n8n with the job name only |
| AD-18 | Environments | Preview cron off. Separate Resend key and a recipient allow-list. Local mail uses the catcher |
| AD-20 | Calendar | A month is a `date` on day 1. Deadline math uses Europe/Warsaw |
| AD-52 | Orphan object | E03 leaves the object. This epic's cron deletes it |
| AD-62 | Pure classifier | `classifyMonths` is the only month classifier. This epic calls it and does not add a second one |
| AD-64 | Backlog wins | A backlog month stays backlog after day 5. This epic sends no mail for it |
| D10, D13 | Backup layers | Nightly encrypted copy of schema `lpa` and panel files to EU R2, kept 30 days |
| V-03 | Orphan sweep | Every hourly production run. Objects older than 24 hours with no `workshop_documents` row |
| V-04, V-04a, V-04b | Restore, backup user, watcher | Drill on an ephemeral project. `backup` has `SELECT` only. Job names `reminder-cron` and `nightly-backup` |

The spine Mail section still contains the phrase "hourly during send days". AD-17 superseded that phrase on 2026-12-14 (V-03). This note follows AD-17. It does not edit the spine.

`lpa.app_config.reporting_deadline_day` is 5. Warsaw dates use `@internationalized/date`. Storage stays UTC.

## Codebase grounding

No application code exists yet. The spine assigns the route to `app/api/cron/notices/`, send rules to `features/report/domain/`, and delivery to `lib/mail/`. The service client lives in `lib/supabase/` and is lint-restricted to the cron module. The backup job lives in `.github/workflows/`. The n8n export lives in `ops/n8n/` with no secrets.

The domain tests use an injected clock and no database. Addresses in fixtures use `@example.com`. Tests contain no rate and no currency amount. Cron logs contain counts and a month, not a recipient list.

## Story seam contracts

No `contract.yaml`. The cron module calls `classifyMonths` from E04. It does not reimplement the window.

| Contract | Caller | Result |
| --- | --- | --- |
| `classifyMonths` | Mail module | `on_time`, `late`, or `backlog`. No I/O inside the function |
| Send claim | Cron route | One `notification_sends` row per trainer, kind, and month. `sent_at` null means claimed |
| Resend send | Cron route | Idempotency key is trainer, kind, and month. The provider lifetime is checked at implementation and is not stored here |
| Mail URL | MSG-01 and MSG-02 | `/months?month=YYYY-MM` for that trainer |
| `signIn` return path | E01 login action | A same-origin relative path from that URL. A SCR-01 login still opens the role home (W2, AD-22) |
| Orphan delete | Cron route, every run | Storage objects in `lpa-workshop-files` older than 24 hours with no `workshop_documents` row |
| n8n ping | Cron route and backup workflow | Job name only, after the pass finishes |
| `age` encrypt | Backup workflow | Public key file `ops/backup/backup-recipient.pub`, added by the owner. The private key stays with the owner |

## Data schema and migrations

Story 1 adds G10. No other column.

`lpa.notification_sends (id uuid, trainer_id uuid, kind text, period_month date, sent_at timestamptz)`. Unique on `(trainer_id, kind, period_month)`. `kind` is `month_reminder` or `late_notice`. RLS is enabled. There is no `authenticated` policy. The cron uses the service role.

`sent_at` null means the row is claimed and the provider has not accepted the send. A later hour retries that row. This note adds no status column.

Rollback drops `notification_sends`. It does not drop `monthly_reports` or the Storage bucket.

The backup user policy is the E03 bucket migration (V-04a). This epic does not add a second service-role client. The dump role is read-only on schema `lpa`.

## Component and state flows

Two jobs. One watcher.

```mermaid
sequenceDiagram
  participant Cron as Vercel cron
  participant Mail as Mail module
  participant DB as notification_sends
  participant N8n as n8n
  Cron->>Mail: hourly, production only
  Mail->>DB: insert row, sent_at null
  Mail->>Mail: send at or after 08:00 Warsaw
  Mail->>DB: set sent_at after accept
  Cron->>N8n: reminder-cron
```

The orphan delete runs on every hourly pass, including before 08:00. A failed provider call leaves `sent_at` null. The n8n call runs when the pass finishes. A failed ping does not delete the send rows.

The backup workflow is nightly GitHub Actions. It dumps schema `lpa`, copies panel Storage files, encrypts with `age`, uploads to EU R2, and pings `nightly-backup`. It does not run inside the Next.js route.

MSG-01 goes to the previous month on Warsaw day 1 when that month is an obligation and is not backlog, including when the report is already submitted (OD-7). MSG-02 goes on Warsaw day 6 of the following month when the class is `late`. A month whose day 6 is already past on the first production run is not mailed (AD-68). That narrows the spine mail table. AD-17's rule text stays as written.

## AI and probabilistic boundaries

<!-- settled out: E05 adds no LLM, RAG, agent loop, or other probabilistic component. The spine records the same limit for Panel LPA v1. -->

## Invariants and decisions

OKR-1 has no numeric band. None of these rules invents one. Each rule was checked against late submit (INV-8), which this epic does not change. A conflict with a parent decision is listed under spine impact. There is no new latency number.

### AD-66 — Morning send gate

- **Status:** Accepted by the owner 2026-12-14 05:40 Europe/Warsaw
- **Binds:** E05
- **Prevents:** a second cron schedule, and a mail send between midnight and 08:00
- **Rule:** The production route stays hourly every day. The mail module sends only when the Warsaw civil time is 08:00 or later. Later hours retry a row whose `sent_at` is null. The orphan sweep runs on every pass.
- **Why:** AD-17 and V-03 keep one route. The 08:00 gate is the send window.

### AD-67 — Claim before send

- **Status:** Accepted by the owner 2026-12-14 05:40 Europe/Warsaw
- **Binds:** E05
- **Prevents:** two hourly runs sending the same mail, and a status column on G10
- **Rule:** The cron inserts `notification_sends` with `sent_at` null, calls Resend with an idempotency key of trainer, kind, and month, then sets `sent_at`. The provider key lifetime is verified at implementation. The repository stores no lifetime number until that check.
- **Why:** The unique triple is the lock. `sent_at` null is the retry mark.

### AD-68 — No late-notice backfill

- **Status:** Accepted by the owner 2026-12-14 05:40 Europe/Warsaw
- **Binds:** E05
- **Prevents:** one launch hour mailing every month that is already late
- **Rule:** MSG-02 sends when the Warsaw civil date is day 6 of the following month and the class is `late`. Later hours retry while `sent_at` is null. A month whose day 6 is already past on the first production run gets no MSG-02.
- **Why:** UX A19 says the notice goes out when the month becomes late. This narrows the spine mail table. AD-17's text is not edited.

### AD-69 — Confirmed trainer recipients

- **Status:** Accepted by the owner 2026-12-14 05:40 Europe/Warsaw
- **Binds:** E05
- **Prevents:** mail to an unconfirmed account, an admin-only account, or the technical user `backup`
- **Rule:** The mail module selects confirmed Auth users who hold the trainer role. It excludes the technical user `backup`. A null `first_reporting_month` yields no month and no mail (AD-65).
- **Why:** D1. Phase 1 can still insert a trainer for `backup` (V-05). The count of that row is an owner question.

### AD-70 — Ping when the pass finishes

- **Status:** Accepted by the owner 2026-12-14 05:40 Europe/Warsaw
- **Binds:** E05
- **Prevents:** a second webhook payload, and a stuck recipient suppressing the dead-man
- **Rule:** When the cron pass finishes, the route calls n8n with the job name `reminder-cron` only. A failed send leaves `sent_at` null and retries next hour. The log records counts and a month.
- **Why:** V-04b. The owner reads `notification_sends` for a missed mail.

### AD-71 — age archive

- **Status:** Accepted by the owner 2026-12-14 05:40 Europe/Warsaw
- **Binds:** E05
- **Prevents:** a private key in git, and an unencrypted archive in R2
- **Rule:** The nightly job encrypts with `age` to `ops/backup/backup-recipient.pub`. The owner adds that public key. The private key stays with the owner. The job refuses to encrypt when the public key file is absent.
- **Why:** D13. This pass commits no key bytes.

### AD-72 — Mail return path

- **Status:** Accepted by the owner 2026-12-14 05:40 Europe/Warsaw
- **Binds:** E05, E01
- **Prevents:** an open redirect, and a SCR-01 login that skips the role home
- **Rule:** The E01 login action accepts a return path only when it is a same-origin relative path. A login that started from the mail URL returns to that path. A login that started on SCR-01 opens the role home (W2).
- **Why:** UJ-6 opens that month. AD-22 still covers a login that started on SCR-01.

### AD-73 — Two jobs, one watcher

- **Status:** Accepted by the owner 2026-12-14 05:40 Europe/Warsaw
- **Binds:** E05
- **Prevents:** a database dump inside the Next.js cron route
- **Rule:** `reminder-cron` is the Vercel production route. `nightly-backup` is the GitHub Actions job. Both call n8n with the job name only. n8n emails the owner when the cron ping is about 2 hours stale or the backup ping is about 26 hours stale, and sends a weekly alive mail.
- **Why:** D10 and V-04b. The epic no longer says the copy shares the cron route.

### AD-74 — Transactional HTML

- **Status:** Accepted by the owner 2026-12-14 05:40 Europe/Warsaw
- **Binds:** E05
- **Prevents:** an image logo, a second button, and an opt-out control in v1
- **Rule:** MSG-01 and MSG-02 use short HTML, the E01 text wordmark, one sentence, and one pill button. The sender pattern is `panel@updates.example.com`. The duty line is a product reading, not a legal opinion.
- **Why:** E01 S3. Copy and the button label live in the epic EXPERIENCE.md.

## Stack

Inherited pins stay in the spine table. Re-check them at implementation. This epic adds `age` for the backup archive. Pin the version at implementation. Resend stays the spine mail pin. `@internationalized/date` stays the Warsaw calendar. No second date library.

## Spine impact and deferred

The parent spine needs no amendment. Contract index: no new row. AD-17's rule text stays. AD-68 records the MSG-02 narrowing beside it. The stale "hourly during send days" sentence stays in the spine Mail section and is not the rule.

| Deferred | Owner | When |
| --- | --- | --- |
| Provider idempotency-key lifetime | Implementation check | Record the number only after that check. Not in this note |
| `ops/backup/backup-recipient.pub` | Owner | Before the first backup run. No private key in git |
| Route files and workflow files | `bmad-build` | At implementation |
| Opt-out | Owner and the Foundation | The duty line stays until that answer |

## Open questions

| Question | Who answers | Needed by |
| --- | --- | --- |
| Resend subdomain, DNS, and `EMAIL_FROM` | Owner | Production send. Pattern `panel@updates.example.com` |
| Preview and production Resend keys, allow-list, and `CRON_SECRET` | Owner | Preview stays off the cron. Production keys stay in the Production scope |
| n8n workflow, webhook secrets, and the alert address | Owner | `ops/n8n/` export with no secrets |
| R2 EU bucket and the `age` private key | Owner | The private key is not in git |
| GitHub environment secrets for the dump role, the backup user, the webhook, and R2 | Owner | The nightly job |
| Trainer-row count for the `backup` Auth user | Owner, count only | AD-69 excludes that user either way |
| Whether the duty mail needs an opt-out | Owner and the Foundation | Product reading is no opt-out until that answer |
| Baseline pull of schema `lpa` | Owner | This note stays draft until that SQL is in the repo |
