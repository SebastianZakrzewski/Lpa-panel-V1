---
title: "Architecture spine — Panel LPA v1"
template: arch-spine
status: complete
workflow_status: complete
review_status: "Steps 02-08 accepted. Workflow complete on 2026-12-14, approved by the owner."
created: 2026-12-13
updated: 2026-12-14
completed: 2026-12-14
approved_by: owner
sources:
  - ../prd-panel-lpa-v1/prd-panel-lpa-v1.md
  - ../ux-system-panel-lpa-v1/ux-system-panel-lpa-v1.md
  - ../ux-system-panel-lpa-v1/EXPERIENCE.md
  - ../ux-system-panel-lpa-v1/DESIGN.md
  - ../../../docs/engineering/integrations/linear-policy.md
  - ../../../AGENTS.md
companions:
  - schema-map-panel-lpa-v1.md
  - architecture-panel-lpa-v2-delta.md
---

# Architecture spine — Panel LPA v1

Architecture spine for the initiative [Panel LPA v1](../initiative-panel-lpa-v1.md). The installed method retires `bmad-create-architecture`. This run uses the replacement template `arch-spine`. The column-level map lives in [schema-map-panel-lpa-v1.md](schema-map-panel-lpa-v1.md) because the owner asked for a requirement-to-table map of the existing `lpa` schema.

**Review status.** Steps 02 through 08 are accepted. Workflow status is complete. Completion date 2026-12-14. Approved by the owner.

**What this phase produced.** This spine and [schema-map-panel-lpa-v1.md](schema-map-panel-lpa-v1.md) are the architecture for Panel LPA v1. Together they record the stack, AD-1 through AD-20, decisions D1 through D15, validation fixes V-01 through V-08, the project tree and boundaries, the testing standard and quality gates, and the requirement-to-table map of schema `lpa`.

**v2 delta.** Owner-accepted schema, grants, and route changes for the PRD v2 delta live in [architecture-panel-lpa-v2-delta.md](architecture-panel-lpa-v2-delta.md) (AD-88 through AD-101, 2026-12-16). This spine stays the v1 record. Where they differ, the delta amends the named AD or INV.

**Next phase.** Epics and Stories (`bmad-create-epics-and-stories`). That phase starts only on the owner's explicit go-ahead. Implementation starts only after that phase is approved.

AD-1 through AD-5 were accepted on 2026-12-13 and stay accepted. Step 04 accepts the rules it reopened. OD-2, the daily-only cron, dashboard-only SQL, and "no extra APM vendor" are superseded 2026-12-14 (step 04). The owner applies each production migration. No agent or automation applies a migration to production. The repository stays public: no staff names, no trainer addresses, no bank data, no rates, and no secrets.

## Accepted decisions

Owner decisions of 2026-12-13. These are fixed. Linear can cite them as ADR-001 through ADR-005. This run does not open Linear issues.

### AD-1 — Next.js application

- **Status:** Accepted by owner 2026-12-13
- **Binds:** all
- **Prevents:** a second web framework, or the Pages Router
- **Rule:** The panel is one Next.js App Router application in React and TypeScript.
- **Why:** Owner decision 2026-12-13.
- [ADOPTED]

### AD-2 — Untitled UI FREE

- **Status:** Accepted by owner 2026-12-13
- **Binds:** all
- **Prevents:** Untitled UI PRO source in this public repository, and a second component kit
- **Rule:** The UI uses Tailwind CSS 4, React Aria Components, and Untitled UI FREE files copied into the repo.
- **Why:** Owner decision 2026-12-13 and D-UX-9. The PRO licence forbids PRO source in a public repository. Step 03 (accepted 2026-12-14) scaffolds this kit with the official Next.js starter. See [Stack](#stack).
- [ADOPTED]

### AD-3 — Existing Supabase schema

- **Status:** Accepted by owner 2026-12-13
- **Binds:** all
- **Prevents:** a new database, a rewrite of `lpa`, or a drop of an existing `lpa` table
- **Rule:** Supabase provides Postgres, Auth, and file storage. Schema `lpa` on the existing project is the baseline.
- **Why:** Owner decision 2026-12-13. The snapshot in the schema map is the only database evidence for this run.
- [ADOPTED]

### AD-4 — Vercel hosting

- **Status:** Accepted by owner 2026-12-13
- **Binds:** all
- **Prevents:** a second application host for the panel
- **Rule:** Vercel hosts the Next.js application for local, preview, and production.
- **Why:** Owner decision 2026-12-13. D15 (accepted 2026-12-14) places the panel on the owner's existing Vercel Pro team, with a hard spend limit and Preview deployment protection. Hobby is rejected.
- [ADOPTED]

### AD-5 — Resend for every panel email

- **Status:** Accepted by owner 2026-12-13
- **Binds:** E01, E05
- **Prevents:** GetResponse in v1, and a second mail provider
- **Rule:** Resend sends account confirmation, password reset, the 1st-of-month reminder, and the late notice.
- **Why:** Owner decision 2026-12-13. Confirmation and password reset use Resend as Supabase Auth SMTP. The monthly mails use the Resend API. Plan limits and price stay out of this document.
- [ADOPTED]

## Table of Contents

- [Accepted decisions](#accepted-decisions)
- [Context and inherited invariants](#context-and-inherited-invariants)
- [Coupling radar](#coupling-radar)
- [Design paradigm and boundaries](#design-paradigm-and-boundaries)
- [AI and probabilistic boundaries](#ai-and-probabilistic-boundaries)
- [Invariants and decisions](#invariants-and-decisions)
- [Consistency conventions](#consistency-conventions)
- [Implementation patterns and consistency rules](#implementation-patterns-and-consistency-rules)
- [Testing standard](#testing-standard)
- [Stack](#stack)
- [Starter (step 03)](#starter-step-03)
- [Project structure and boundaries](#project-structure-and-boundaries)
- [Structural seed and operations](#structural-seed-and-operations)
- [Cutover](#cutover)
- [Contract index](#contract-index)
- [Capability map](#capability-map)
- [Explicitly deferred decisions](#explicitly-deferred-decisions)
- [Conflicts](#conflicts)
- [Owner decisions (answers recorded 2026-12-14)](#owner-decisions-answers-recorded-2026-12-14)
- [Owner action items](#owner-action-items)
- [Open questions](#open-questions)
- [Assumptions](#assumptions)
- [Interactive review log](#interactive-review-log)

## Context and inherited invariants

There is no parent enterprise spine. The product contract is the accepted PRD [Panel LPA v1](../prd-panel-lpa-v1/prd-panel-lpa-v1.md). Behaviour and screens are the UX set [ux-system-panel-lpa-v1.md](../ux-system-panel-lpa-v1/ux-system-panel-lpa-v1.md), [EXPERIENCE.md](../ux-system-panel-lpa-v1/EXPERIENCE.md), and [DESIGN.md](../ux-system-panel-lpa-v1/DESIGN.md). The repo has no application code. Brownfield conventions come from the live `lpa` schema, not from a local `supabase/` directory.

OKR bounds are empty on purpose. OKR-1, OKR-2, and OKR-3 have no numeric Passable or Good threshold until the Foundation trainer list exists (BR-OD09, OQ-6). This spine adds no latency budget and no analytics product. The admin matrix is the OKR-1 surface. The absence of email-as-report-channel is OKR-2. The two `.xlsx` downloads are OKR-3 (NFR-06).

Invariants INV-1 through INV-11 bind every epic. Shared nouns in the PRD map onto `lpa` tables in the companion. The UX PRD delta is in scope: the admin command menu (Ctrl/Cmd+K, navigation and the two exports) is v1. It adds no business record.

OQ-8 (where the licence rate comes from) is answered by AD-12 and by D5 (step 04, accepted 2026-12-14). The rate value stays outside the repository. A draft amount is computed live. Submit freezes the amount. See C1.

### Operating constraints

The production Supabase project is shared with unrelated schemas `core` and `speakers`.

- The service-role key is project-wide. It bypasses RLS on every schema in the project, not only `lpa`.
- An Auth trigger on `auth.users` fires for every signup in the project, including signups that are not for this panel. Phase 1 leaves that trigger unchanged (V-05). Phase 2 ignores a signup that lacks `signup_source = 'lpa_panel'`, including the `backup` user and other Foundation products.
- A point-in-time restore rolls back every schema in the project. Paid PITR is rejected for that reason (D10).

Schema changes are versioned SQL migrations in the repo (D8, accepted 2026-12-14). The baseline is the owner's `supabase db pull`. The repo does not hold that baseline yet. CI, local Supabase, and the shared test project apply migrations automatically. Production is applied only by the owner, manually, after approval. That flow closes the drift question. Superseded 2026-12-14 (step 04): applying changes as dashboard SQL with no history, and leaving drift open.

Growth is a quality attribute. The owner states that the system must handle steadily increasing traffic over time. Later steps carry these implications forward, and this step adds no heavier architecture:

- Admin tables use server-side pagination and filtering.
- Reminder sends are batched inside Resend's sending limits.
- Exports are streamed, with a size guard.
- At higher load, the shared production project may need the panel split into its own Supabase project. That split is an early warning, not a decision in this step.

### Existing data

Verified 2026-12-14 by a read-only aggregate query. The query returned counts only.

All 18 existing `lpa.trainers` rows have an Auth user, a password set, a confirmed email, and a previous sign-in. Each row has `activation_status` `active` and role `trainer`. For every row, the trainer email equals the Auth email. Those trainers log in with the email and password they already have. They do not need an activation mail. D1 does not change them: their emails are already confirmed.

When signup uses an email that already has an account, the panel routes the person to login and to password reset. It does not show a raw Auth error.

One of these accounts also holds the `admin` role. D4 (accepted 2026-12-14) gives that person a switcher. The earlier "which home" question is superseded 2026-12-14 (step 04).

### Personal data and lifecycle

| Category | Who reads it in v1 |
| --- | --- |
| Trainer company name, NIP, and address | The trainer, and the admin after the profile exists |
| Facility contact name, phone, and email | The owning trainer. The admin reads facilities |
| Confirmation file, which may contain children's data | The owning trainer. The admin reads the file only when the related monthly report is submitted |

Processors are Supabase, Vercel, and Resend. A downloaded `.xlsx` file leaves the system with the administrator. D6 (accepted 2026-12-14) keeps deletion manual in v1, requires the data model to support erasing one person, and asks the Foundation for the retention period. This note is an engineering record, not a legal opinion.

## Coupling radar

Cross-epic signals from the PRD "Saved for this epic" notes. Single-screen fields stay in later epic designs.

| Signal | Epics | Spine rule |
| --- | --- | --- |
| One Supabase session. Roles are rows in `lpa.user_roles`, read on each query, not a JWT claim | E01–E06 | AD-6, AD-9, D4 |
| A user with both roles switches „Mój raport” / „Administracja” | E01, E06 | D4 |
| Three report axes: stage, kind, timing | E03, E04, E06 | AD-10 |
| Draft body hidden from the administrator | E03, E06 | AD-11 |
| Own-delivery file required to submit, optional on draft | E03, E06 | AD-13 |
| Month class (ordinary, late, backlog) | E04, E05, E06 | AD-10, AD-17 |
| Licence amount without a rate on screen or in git | E03, E06 | AD-12 |
| Two whole-month `.xlsx` files | E06, command menu | AD-7, AD-14 |
| Trainer panel is mobile-first (D-UX-1) | E01, E02, E03 | AD-2, AD-15 |
| Open public signup lets an uncertified person create an account (PRD risk) | E01, E06 | AD-9, FR-58 |
| Settlement, contracts, account block, rate screen | none in v1 | AD-3, deferred |

## Design paradigm and boundaries

One modular monolith. The browser talks to Next.js on Vercel. It does not run business rules against Postgres (D11, accepted 2026-12-14). Server components read. Server actions write, with Zod validation, using the signed-in user's JWT under RLS. Report submit is one database function in one transaction: it checks the files, freezes the licence amount and the rate-row reference, and sets the status. A partial submit is not possible.

Postgres RLS in schema `lpa` is one authorization boundary. Supabase Storage policies are a second boundary. The server issues a signed upload URL of about 60 seconds. The browser sends the file bytes to Storage. Superseded 2026-12-14 (step 07, V-08): "a short-lived signed upload URL" with no lifetime. The admin may read a confirmation file only when the related monthly report is submitted. The server then issues a signed download URL of about 60 seconds. Rejected: the browser talking to Supabase for those rules.

Superseded 2026-12-14 (step 04): "the browser uploads with the user JWT" and no signed URL.

The service-role key never reaches the browser. D3 (accepted 2026-12-14, step 04) resolves the earlier contradiction. The key is used only in the hourly production cron route. That route sends reminders on send days and deletes orphan uploads every run (V-03). Admin exports, admin reads, and the licence amount use the signed-in user's JWT. Superseded 2026-12-14 (step 07, V-07): "the daily reminder-mail cron route." The earlier sentence that also allowed the service role inside licence calculation is superseded 2026-12-14 (step 04).

The only asynchronous work is that cron route. There is no queue, no cache tier, and no separate API service. Superseded 2026-12-14 (step 07, V-07): "the daily mail route."

```mermaid
flowchart LR
  browser[Browser]
  vercel[Next.js on Vercel]
  auth[Supabase Auth]
  db[Postgres schema lpa]
  storage[Supabase Storage]
  resend[Resend]
  browser --> vercel
  vercel -->|user JWT| auth
  vercel -->|user JWT| db
  browser -->|file bytes| storage
  auth -->|SMTP confirmation and reset| resend
  vercel -->|cron reminder and late notice| resend
```

Core entity ownership:

| Entity | Owner in v1 | Readers |
| --- | --- | --- |
| Auth user | Supabase Auth | The signed-in user |
| `lpa.trainers`, `lpa.user_roles` | Signup trigger and the owner SQL for the first admin | Trainer: own row. Admin: trainer list |
| `lpa.facilities`, `lpa.workshops` | The trainer | Admin reads facilities always. Admin reads workshops only after submit, once AD-11 is accepted |
| `lpa.monthly_reports` | The trainer | Admin reads stage and timing. Admin reads the body only after submit |
| Confirmation file | The trainer, one object per workshop | Admin reads it only with a submitted report |
| `lpa.agreements` and settlement tables | Existing schema, unused by v1 | No v1 screen |
| Mail log | The cron route | The owner or an admin, who notices a missed or duplicated reminder. No trainer screen |

Telemetry for the OKRs is the matrix and the export routes. Logs count events. Logs omit email addresses, NIP, file bytes, and any rate.

## AI and probabilistic boundaries

<!-- settled out: Panel LPA v1 has no LLM, RAG, agent loop, or other probabilistic component. -->

## Invariants and decisions

AD-1 through AD-5 are recorded in [Accepted decisions](#accepted-decisions) and stay accepted. Step 04 (2026-12-14) accepts AD-6 through AD-9, AD-12, and AD-16 through AD-19. Step 07 (V-07) accepts AD-10, the AD-11 read rule, AD-13, AD-15, and AD-20. AD-14's library pin is superseded 2026-12-14 (step 04). Superseded 2026-12-14 (step 07, V-07): "AD-10, AD-13, AD-15, and AD-20 were not reopened." Each decision was checked against INV-1–INV-11 and against the empty OKR bands. None of them invents a numeric threshold the PRD refused.

### AD-6 — User JWT and RLS

- **Status:** Accepted 2026-12-14 (step 04, D3)
- **Binds:** all
- **Prevents:** a browser holding the service-role key, UI-only access control, and the service role inside forms or exports
- **Rule:** Reads and writes use the signed-in user's JWT under RLS. The service-role key is used only in the hourly production cron route.
- **Superseded 2026-12-14 (step 07, V-07):** "only in the daily reminder-mail cron route."
- **Why:** INV-3 and NFR-04 fail if a client can bypass the UI. The browser never receives the service-role key. A bug that used the service role in a form or an export would bypass RLS on every schema, including `core` and `speakers`.
- **Superseded 2026-12-14 (step 04):** "The service role runs only in cron and in licence calculation." Licence calculation now uses the user JWT. See G12.

### AD-7 — Actions, routes, and direct upload

- **Status:** Accepted 2026-12-14 (step 04, D11)
- **Binds:** all
- **Prevents:** the browser querying Postgres, posting a 10 MB file through a Vercel function, generating `.xlsx` in the browser, and a partial submit
- **Rule:** Server components read. Server actions write, with Zod, under the user JWT and RLS. The action orchestrates: validate, repository read, pure domain function, repository write (V-02). `lpa.submit_monthly_report` is one transaction and the only writer of `submitted`, `frozen_amount_grosz`, and `agreement_rate_id` (V-06). Exports and cron are route handlers. The server issues a signed upload URL of about 60 seconds. The browser sends the bytes to Storage.
- **Superseded 2026-12-14 (step 07, V-02 and V-08):** "the domain layer" implied as the caller of the repository, and "a short-lived signed upload URL" with no lifetime.
- **Why:** Vercel functions accept 4.5 MB bodies by default. A confirmation file may be 10 MB. Verified against Vercel function limits on 2026-12-13. Putting the business rules in the browser would enlarge the attack surface and the test surface.
- **Superseded 2026-12-14 (step 04):** "The browser uploads the file straight to Storage" with the user JWT and no signed URL.
- **Rejected:** the browser talks to Supabase directly and the rules live only in triggers.

### AD-8 — Baseline pull, then additive migrations

- **Status:** Accepted 2026-12-14 (step 04, D7 and D8)
- **Binds:** all
- **Prevents:** editing production from this repo, any `DROP TABLE` on `lpa`, removing an old-app policy before cutover, auto-deploy of migrations to production, and dashboard SQL with no file
- **Rule:** The owner pulls schema `lpa` into `supabase/migrations`. Each later change is a migration file reviewed in the same PR as the code. CI, local Supabase, and the shared test project apply those files automatically. Production is one command, run by the owner, after approval, with an explicit confirmation. Phase 1 stays backward compatible. Phase 2, after the old app is off, follows the schema map policy list (V-01).
- **Superseded 2026-12-14 (step 07, V-01):** "Phase 2 replaces the admin write policies (G1, G2)" as the whole list.
- **Why:** The schema is not in the repo yet. The old application still uses `lpa`. See [Cutover](#cutover).
- **Superseded 2026-12-14 (step 04):** "The owner applies schema changes by hand in the dashboard" as the only history.
- **Rejected:** auto-deploy to production on merge, and manual dashboard SQL.

### AD-9 — Two roles, public trainer signup

- **Status:** Accepted 2026-12-14 (step 04, D1 and D4)
- **Binds:** E01, E06
- **Prevents:** a public admin signup, a facility login, an accounting role, a login before email confirmation, and a JWT custom claim as the role source
- **Rule:** Public signup from this panel sends Auth metadata `signup_source = 'lpa_panel'`, leaves `certification_verified` false, and sets `activation_status` to `active`. Supabase Auth "Confirm email" is on, so the first login waits for that link. Phase 1 leaves `handle_new_lpa_user` unchanged. Phase 2 creates `lpa.trainers` and the trainer role only when that flag is present. Roles are never read from metadata. One user may hold both roles. The UI switches „Mój raport” and „Administracja”. RLS reads `lpa.user_roles` on every query.
- **Superseded 2026-12-14 (step 07, V-05):** "Public signup inserts `trainer`" with no phase and no flag. The trigger still inserts the trainer in phase 1, for every Auth signup, so the old app keeps working.
- **Why:** FR-01, FR-58, FR-71, FR-55, and D-UX-3. The trigger body is not in the snapshot. See OD-4. OD-2 is superseded 2026-12-14 (step 04).
- **Rejected:** a separate admin account, and "admin wins" (that would block the person's own report).

### AD-10 — Report lifecycle

- **Status:** Accepted 2026-12-14 (step 07, V-07)
- **Binds:** E03, E04, E06
- **Prevents:** a second report row per trainer per month, a workshop move, and a late-submit block
- **Rule:** One `monthly_reports` row per trainer per month moves from draft to submitted. Timing is computed in Europe/Warsaw. Late still submits. Only `lpa.submit_monthly_report` may set `submitted` (V-06). Amended 2026-12-16 by AD-94: submit also requires the truth declaration. See [architecture-panel-lpa-v2-delta.md](architecture-panel-lpa-v2-delta.md).
- **Why:** INV-8, INV-10, INV-11, and FR-31–FR-38.
- **Superseded 2026-12-14 (step 07, V-07):** status "Preliminary".

### AD-11 — Admin reads submitted bodies only

- **Status:** Accepted 2026-12-14 (step 07, V-07) for the read rule. Phase 2 sequencing is V-01
- **Binds:** E03, E06
- **Prevents:** an admin update, an accept action, a return action, and a draft body in the admin API
- **Rule:** The admin UI is read-only, including a report the admin wrote as a trainer. Phase 2, after the old app is off, closes G1, G2, G3, `item_reviews_insert_admin`, and admin DELETE on workshops, documents, and facilities. Until then the database still allows an admin write from the old app.
- **Superseded 2026-12-14 (step 07, V-01):** "G1 and G2 wait for cutover" as the whole phase-2 list. Status "Preliminary for the read rule" is superseded 2026-12-14 (step 07, V-07).
- **Why:** INV-6, INV-7, FR-12, FR-13, FR-43, and FR-45. Today `monthly_reports_all_admin` is `ALL`.
- **Superseded 2026-12-14 (step 04):** "A follow-up policy migration" with no phase. D7 puts G1 and G2 in phase 2.

### AD-12 — Licence amount without a published rate

- **Status:** Accepted 2026-12-14 (step 04, D5)
- **Binds:** E03, E06
- **Prevents:** a rate screen, a rate constant in git, a client `SELECT` on `agreement_rates`, and recomputing a submitted month from a later rate
- **Rule:** While the report is a draft, `lpa.licence_amount(workshop_id uuid)` computes the amount live and returns an integer or null. At submit, `lpa.submit_monthly_report` writes `workshops.frozen_amount_grosz` and `workshops.agreement_rate_id`. The screen shows that fee or „Kwota niedostępna”. It never shows the unit rate. The admin screen does not show the rate.
- **Superseded 2026-12-14 (step 07, V-08):** "frozen on the workshop with a reference to the rate row" with no column names.
- **Why:** FR-28, FR-30, UX A11, CAP-4, and OQ-8. The caller is `authenticated`, not the service role (D3). The function checks that the workshop belongs to the caller or that the caller is admin, and it does not return the rate. A trainer who sees the fee can divide it by the child count. That exposure is a requirement, not a gap. Hiding the fee on the trainer screen was rejected on 2026-12-14.
- **Rejected:** always computing from the current rate. That would change a past month's export.

### AD-13 — One confirmation file

- **Status:** Accepted 2026-12-14 (step 07, V-07)
- **Binds:** E03
- **Prevents:** a second stored file for one workshop, and an upload of another type
- **Rule:** Storage holds one private object per workshop: PDF, JPEG, or PNG, at most 10 MB. The bucket sets that MIME list and `file_size_limit`. A signed upload URL lasts about 60 seconds. Replace deletes the previous object.
- **Why:** D-UX-4, FR-22, FR-62, and FR-63. 10 MB means 10 × 1024 × 1024 bytes.
- **Superseded 2026-12-14 (step 07, V-07):** status "Preliminary".

### AD-14 — Workbook library on the server

- **Status:** Accepted 2026-12-14 (step 04) as a server stream. The package is chosen at implementation
- **Binds:** E06
- **Prevents:** a browser spreadsheet library and a SheetJS Pro dependency
- **Rule:** A route handler builds `.xlsx` on the server and streams it. Cells that start with `=`, `+`, `-`, `@`, a tab, or a carriage return are escaped. The package is chosen at implementation from libraries that are still maintained. ExcelJS 4.4.0 is the recorded candidate. Its last stable release is 2023-10-19, so maintenance is a concern. Verify the pin then.
- **Why:** One server dependency and a stream. OD-14 is superseded 2026-12-14 (step 04) where it locked ExcelJS before that check.
- **Superseded 2026-12-14 (step 04):** "The export route handlers build `.xlsx` with ExcelJS 4.4.0" as a final pin.

### AD-15 — Command menu from FREE parts

- **Status:** Accepted 2026-12-14 (step 07, V-07)
- **Binds:** E06
- **Prevents:** the PRO `command-menu` package and any create or block command
- **Superseded 2026-12-14 (step 07, V-07):** status "Preliminary".
- **Rule:** From 1024 px the admin shell opens a FREE modal and input on Ctrl/Cmd+K. Items navigate or start the two exports.
- **Why:** D-UX-10 and the UX PRD delta.

### AD-16 — Subdomain embed

- **Status:** Accepted 2026-12-14 (step 04, D12). Reconfirms OD-1
- **Binds:** all
- **Prevents:** an iframe shell, a path on the public site, and a session cookie on the parent domain
- **Rule:** The panel is a subdomain of the Foundation site, uses the Foundation tokens, and is linked from the site menu. The session cookie is scoped to the panel host only. Until cutover the panel uses a test hostname. At cutover the domain switches if the old app uses it.
- **Why:** The public site is WordPress. The UX spec also cites an Elementor stylesheet. A path would change that hosting and would share the cookie domain. An iframe is blocked as a third-party cookie, weakens clickjacking protection, and is a poor mobile shell.
- **Rejected:** an iframe, and a reverse-proxy path on the main domain.

### AD-17 — Reminder cron

- **Status:** Accepted 2026-12-14 (step 04, D11 and D15)
- **Binds:** E05
- **Prevents:** a mail send from the database, a second notice for the same month, and the cron running outside production
- **Rule:** On the Vercel Pro plan the cron route runs hourly every day, and only in production. The reminder module sends MSG-01 on Warsaw day 1 and MSG-02 once after the 5th, batches inside Resend limits, and retries a missing send on the next run. `notification_sends` is the idempotency record. The same route deletes orphan uploads (V-03). A successful run calls the n8n webhook with the job name only (V-04b).
- **Superseded 2026-12-14 (step 07, V-03):** "runs hourly during send days." Superseded 2026-12-14 (step 07, V-04b): "a successful run writes a heartbeat" into a table.
- **Why:** FR-64, FR-65, FR-66, and UX A19. Backlog months are skipped. The cron secret stays in Vercel. Hobby is rejected because its terms are non-commercial and its cron is daily only.
- **Superseded 2026-12-14 (step 04):** a single daily run at `0 6 * * *` UTC. OD-9's "daily" is superseded the same day.

### AD-18 — Environments and secrets

- **Status:** Accepted 2026-12-14 (step 04, D9)
- **Binds:** all
- **Prevents:** a secret in git, a preview deployment pointed at production data, CI holding a production key, and a seed run against production
- **Rule:** Vercel Production, Preview, and Development each have their own keys. Production keys exist only in the Production scope. Local and CI use the keys from `supabase start`. Preview and manual acceptance use one shared free Supabase project. The app refuses to start when the environment does not match the Supabase project ref. Seed and test scripts refuse the production ref.
- **Why:** The git ignore already blocks `.env` and `.env.*`. The production project also holds `core` and `speakers`. The free test project can pause after inactivity. Supabase Branching is a later option, when parallel work justifies it.
- **Superseded 2026-12-14 (step 04):** "Preview and local use a separate Supabase project" as one shared database for both.

### AD-19 — Schema isolation

- **Status:** Accepted 2026-12-14 (step 04)
- **Binds:** all
- **Prevents:** the panel client selecting `core` or `speakers`, and a pull that dumps those schemas
- **Rule:** Only schema `lpa` is exposed to the panel's keys. `core` and `speakers` are not reachable. The Supabase client sets schema `lpa`. The CLI pull names schema `lpa` only.
- **Why:** One project anon key can call every exposed schema. This category records that the other schemas are not exposed. No further owner question.

### AD-20 — Calendar and identifiers

- **Status:** Accepted 2026-12-14 (step 07, V-07)
- **Binds:** all
- **Prevents:** a UTC calendar date for the 5th, and a second id style for `lpa` rows
- **Rule:** A reporting month is a `date` on day 1. Deadline math uses Europe/Warsaw. New `lpa` keys are UUIDs.
- **Why:** The deadline is the 5th in Poland. The snapshot already uses `uuid` and `date`.
- **Superseded 2026-12-14 (step 07, V-07):** status "Preliminary".

## Consistency conventions

| Concern | Convention |
| --- | --- |
| UI copy | Polish, from EXPERIENCE.md. Quoted strings stay Polish |
| Repo documents | New and later documents are English. Existing Polish documents are not translated. Superseded 2026-12-14 (step 05): "docs in this folder are English" as if that were the whole rule |
| Routes | `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/months`, `/facilities`, `/company`, `/admin`, `/admin/matrix`, `/admin/trainers`, `/admin/facilities` |
| Visible labels | „Miesiące”, „Placówki”, „Profil firmy”, „Przegląd”, „Macierz”, „Trenerzy” |
| Month query | `month=YYYY-MM` maps to `date` `YYYY-MM-01` |
| Report stage | App constants `draft` and `submitted` if the pull shows the columns unconstrained. UI: „szkic”, „złożony”, missing month: „brak” |
| Report kind | `with_workshops` or `zero` under the same condition |
| Workshop model | `organizer = foundation` is „zlecenie KF”. `organizer = own` plus `own_pricing` is the two own models |
| Hours | `teaching_periods` counts 45-minute lessons |
| Errors | Server Actions return a Polish field message. Exports that fail show „Nie udało się pobrać pliku.” |
| Logs | Event name, actor UUID, month, result. No address, phone, NIP, file body, or rate |
| Config | `lpa.app_config.reporting_deadline_day` is 5. The app reads the row |
| IDs in git | `AD-n` here. Product ids stay `FR`, `NFR`, `INV`, `E0n` |

The accepted patterns are in [Implementation patterns and consistency rules](#implementation-patterns-and-consistency-rules). Where this table disagrees, that section wins.

## Implementation patterns and consistency rules

Accepted by the owner on 2026-12-14 (step 05), including the testing standard below. `AGENTS.md` points every agent at this section.

### Naming

Database names are `snake_case`. Tables are plural, for example `monthly_reports`. TypeScript values are `camelCase`. Components are `PascalCase`. Files are `kebab-case`. Database types are generated from the migrations with `supabase gen types`. They are never hand-written. A drift check fails the pull request when the committed types do not match the migrations.

### Structure

Code is grouped by feature under `features/account`, `features/facilities`, `features/report`, and `features/admin`. A Server Action orchestrates: Zod validation, then a repository read, then a pure domain function, then a repository write. The domain layer does no I/O and does not call a repository. Repositories are the only code that talks to Supabase. Superseded 2026-12-14 (step 07, V-02): "Server Action, then the domain layer, then a repository" as if the domain called the repository. Superseded 2026-12-14 (step 06): those four names as root folders, and `lib/domain` as the only home for rules. The tree is [Project structure and boundaries](#project-structure-and-boundaries).

Auth gate screens (SCR-01, SCR-02, SCR-11) use client UI in `lib/ui/components/ui/` mounted from `app/(auth-full)/`. Gate page files mirror route segments (`login-page.tsx` for `/login`, and so on); see [decision-auth-full-bleed-ui-placement-2026-12-16.md](../tickets/epic-konto-i-profil-trenera/decision-auth-full-bleed-ui-placement-2026-12-16.md) § Naming. They call Server Actions in `features/account/actions/` only. Shared auth widgets (Turnstile, check-mail) may stay in `features/account/components/` until a gate-skinned variant is UX-approved. SCR-12 and SCR-13 stay on `app/(auth)/reset-password` with the default design-system inputs. Visual rules are in [DESIGN.md](../ux-system-panel-lpa-v1/DESIGN.md#auth-gate--full-bleed-scr-01-scr-02-scr-11). Decision record: [decision-auth-full-bleed-ui-placement-2026-12-16.md](../tickets/epic-konto-i-profil-trenera/decision-auth-full-bleed-ui-placement-2026-12-16.md).

One Supabase access module exposes two clients. The user client sends the signed-in JWT and is subject to RLS. The service client is importable only from the reminder-cron module. A lint rule enforces that import restriction. Superseded 2026-12-14 (step 05): a directory seed that places features only under route folders, with no domain layer and no repository boundary.

### Formats

A Server Action returns one shape: success, field errors, or a form error. User-facing messages are Polish. Dates are stored in UTC. A business day is computed in Europe/Warsaw. Money is an integer count of grosz. The repository stores no rate value and no currency amount.

### Process

Every RLS or policy change ships with pgTAP tests. Every business rule ships with a unit test. A flaky test is fixed, or it is quarantined with an issue. It is never skipped in silence.

## Testing standard

Accepted by the owner on 2026-12-14 as an extension of step 05. Each level below states its purpose, scope, tool, environment, data, when it runs, and whether it is mandatory.

| Level | Purpose | Scope | Tool | Environment | Data | When it runs | Mandatory |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Unit | Prove business rules with no I/O | Deadlines and timing (`on_time`, `late`, `backlog`); month obligation from the registration month; report stage transitions; licence applicability and the frozen amount; submit gates, including the missing-file block; a zero report | Vitest | No database | Injected clock. Addresses use `@example.com`. No rate value | Every pull request, and locally before push | Yes. Coverage of 90% lines and 90% branches applies to the domain layer only. There is no global coverage target |
| Integration | Prove the server boundary, including RLS-backed behaviour | Server Actions, the domain layer, and repositories. Examples: a trainer cannot read another trainer's data; an admin cannot read a draft body; submit is one atomic transaction; a signed upload URL is limited to the caller's prefix | Vitest | Isolated local or CI Supabase | Real JWTs for a trainer, an admin, and a dual-role user. Deterministic seed | Every pull request | Yes |
| Database | Prove policies and SQL | RLS policies, Storage policies, the submit function, the licence security-definer (ownership or admin check, and it never returns the rate), triggers, constraints, and unique keys | pgTAP, `supabase test db` | Ephemeral Supabase | Migrations applied from scratch, then the seed | Every pull request | Yes |
| Migration | Prove the migration chain | (a) Apply every migration on an empty database. (b) Apply new migrations on a database preloaded with deterministic fake rows in the current production shape, including rows the old app can still read (D7 phase 1) | Supabase CLI | Ephemeral Supabase, one fresh instance per case | Empty for (a). Fixed ids and dates, fake only, for (b). Never a production copy | Every pull request | Yes. Any error fails the run. Generated-types drift fails the run |
| End to end | Prove critical journeys in a built app | Signup with email confirmation; login of an existing trainer; password reset; a draft with a workshop and a file upload; submit blocked when the required file is missing; a successful submit that cannot be edited afterwards; a zero report; the admin matrix shows stage and timing and hides draft content; the admin opens a submitted report and downloads both `.xlsx` files; the dual-role switcher | Playwright | `next build` plus local Supabase. Mail uses the Supabase CLI mail catcher | Deterministic seed. Addresses use `@example.com` | Every pull request. Trainer journeys use a mobile viewport. Admin journeys use a desktop viewport | Yes for those journeys. A smoke run against Vercel Preview is optional and is not a gate |

### Environment isolation and data

Every CI run starts a clean ephemeral Supabase with `supabase start`, applies the migrations from scratch, and loads the deterministic seed. The seed uses fixed ids and dates and fake data only. Tests never use the shared test project and never use production. The D9 guards apply: seed and test scripts refuse the production project ref.

### Quality gates

These checks are required on every pull request before merge to `main`. They are GitHub Actions required status checks.

1. Typecheck.
2. Lint, including the service-client import restriction.
3. Unit tests.
4. Integration tests.
5. pgTAP.
6. Migration tests, empty and seeded.
7. End-to-end tests of the critical journeys.
8. Production build.
9. Secret scan.
10. Generated-types drift check.

The owner enables branch protection on `main` so these checks are required. A flaky test is fixed, or it is quarantined with an issue. It is never skipped in silence.

Superseded 2026-12-14 (step 05): a CI list that stopped at typecheck, lint, domain unit tests, and pgTAP, and a Playwright start limited to E01 and E03.

## Stack

### Starter (step 03)

Accepted by the owner on 2026-12-14.

The scaffold command is `npx untitledui@latest init --nextjs`. The starter is MIT. The panel copies FREE components only and uses no licence key. Untitled UI PRO stays forbidden (AD-2).

Cookie auth uses `@supabase/ssr`, so a server component, a server action, and `proxy.ts` can read the session.

Rejected: the Supabase `with-supabase` template. It is built on shadcn/ui and conflicts with Untitled UI and React Aria. Rejected: a plain `create-next-app`. It adds setup and no gain.

Versions in the table were checked on 2026-12-13. Verify every pin again at implementation time. The workbook row is a candidate, not a pin. Choosing that library at implementation does not need a new AD (AD-14). Every other row stays a pin until that re-check. Superseded 2026-12-14 (step 07, V-07): "Do not add a package this table omits without a new AD" applied to the workbook library. Turnstile and Cloudflare R2 stay inside their free tiers. Zod is the server-side schema validator (D11). Pin it at implementation.

| Name | Version | Checked |
| --- | --- | --- |
| Node.js | 22 | Next.js 16.5.1 requires Node `>=20.9.0`. This repo already requires Node 22 for BMad |
| next | 16.5.1 | npm `next`, release 2026-12-10 |
| react, react-dom | 19.3.0 | Untitled UI lockfile and install docs |
| typescript | 6.0.3 | Untitled UI docs say 6.0. Resend 6.44.0 dev-depends on 6.0.3 |
| tailwindcss | 4.3.3 | Untitled UI lockfile |
| react-aria-components | 1.21.1 | FREE components target 1.21. npm `latest` on this date is 1.23.0. Stay on 1.21.1 with the copied files |
| @internationalized/date | 3.12.x | Required by the FREE date picker. Use it for Warsaw dates. Add no second date library |
| @supabase/ssr | 0.12.7 | npm, updated 2026-09-08 |
| @supabase/supabase-js | 2.114.x | Peer of `@supabase/ssr` 0.12.7 |
| resend | 6.44.0 | npm, updated 2026-12-11 |
| Workbook library | Candidate, not a pin. Last known ExcelJS 4.4.0 (2023-10-19). Chosen at implementation (AD-14) | Superseded 2026-12-14 (step 07, V-07): the row `exceljs` `4.4.0` as a required pin |
| @untitledui/icons, tailwind-merge, tailwindcss-animate, tailwindcss-react-aria-components | current FREE install set | [Untitled UI installation](https://www.untitledui.com/react/docs/installation) |

Copy only the FREE components named in the UX inventory: `button`, `input`, `textarea`, `form`, `select`, `checkbox`, `date-picker`, `file-upload-base`, `table`, `badges`, `sidebar-navigation-base`, `slideout-menu`, `modal`, `dropdown-context-menu-simple`, `empty-state`, `loading-indicator`. Tokens come from `DESIGN.md` (Poppins, `#FFD803`, `#081A33`). The default Untitled yellow-on-white pair fails the UX contrast target. Epics follow `DESIGN.md`.

Next.js 16 renames `middleware.ts` to `proxy.ts`. The panel uses `proxy.ts` for the optimistic cookie redirect only. Each Server Action and route handler checks the session again.

The workbook library is server-only. At implementation, choose among actively maintained libraries. ExcelJS 4.4.0 remains the recorded candidate, and its age is a maintenance concern (AD-14). Do not add SheetJS Pro. Superseded 2026-12-14 (step 04): switching only to SheetJS CE if ExcelJS fails to load, as if that were the whole choice.

## Project structure and boundaries

Accepted by the owner on 2026-12-14 (step 06).

One Next.js application. There is no application monorepo and no `packages/` workspace. A second package would be unused complexity. Planning folders such as `_bmad/` and `_bmad-output/` stay in this repository. They are not application packages. There is no `src/` directory.

Superseded 2026-12-14 (step 06): the directory seed that put screens, `lib/domain`, `lib/validation`, `lib/email`, and `components/ui` in place of the tree below. Also superseded: `supabase/seed.sql` as a single file. The seed is now `supabase/seed/`.

### Directory tree

```text
app/                         Routes only. No business logic
  (trainer)/                 Trainer routes: months, facilities, company
  (admin)/                   Admin routes: overview, matrix, trainers, facilities
  (auth-full)/               Public gate: login, signup, forgot-password (split shell; SCR-01, SCR-02, SCR-11)
  (auth)/                    Password reset after recovery link (SCR-12, SCR-13)
  auth/                      Auth confirm and sign-out route handlers
  api/exports/               Streamed .xlsx route handlers, one file each
  api/cron/notices/          Hourly production cron. Reminder on send days. Orphan cleanup every run. The only service-client importer
proxy.ts                     Optimistic cookie redirect. No business rules
features/account/            Signup, session, company profile, role switcher
  actions/                   Server Actions for this feature
  domain/                    Pure rules. No I/O. Unit tests sit beside them
  repositories/              The only Supabase access for this feature
  components/                Feature UI, including client parts
features/facilities/        Trainer places. Same four folders as account
features/report/             Month report, workshops, submit, timing. Same four folders
features/admin/              Matrix, read-only report, command menu. Same four folders
lib/supabase/                User client (JWT, RLS). Service client, lint-restricted to the cron module
lib/env/                     Startup check that the environment matches the Supabase project ref
lib/mail/                    Resend adapter for MSG-01 and MSG-02
lib/sentry/                  Sentry setup. Scrub before send
lib/dates/                   Europe/Warsaw business days. Storage stays UTC
lib/ui/                      Foundation visual tokens applied over Untitled UI FREE; auth gate pages under components/ui/
supabase/migrations/         Versioned SQL. Baseline pull, then additive files
supabase/tests/              pgTAP: RLS, Storage, functions, triggers, constraints
supabase/seed/               Deterministic fake-data generator. Fixed ids and dates
supabase/config.toml         CLI config. schemas = ["lpa"]
tests/integration/           Vitest against a local ephemeral Supabase
e2e/                         Playwright critical journeys
scripts/                     Nightly backup and tooling. Refuses the production ref, except the owner's explicit prod-migration command
.github/workflows/           Quality-gates workflow and nightly backup workflow
ops/n8n/                     Exported n8n workflow JSON. No secrets
```

Each feature folder's unit tests are co-located with `domain/`. Zod schemas sit with `actions/`.

### Boundaries

A route calls a Server Action. The action validates with Zod, reads through a repository, calls a pure domain function, then writes through a repository. The domain function does no I/O and does not call a repository. Superseded 2026-12-14 (step 07, V-02): "The domain layer calls a repository." Transactional rules stay in SQL (D11): `lpa.submit_monthly_report` is the only writer of `submitted`, `frozen_amount_grosz`, and `agreement_rate_id` (V-06). Storage is reached only through a signed URL of about 60 seconds. The service-role client is imported only by `app/api/cron/notices/`. The old application is not in this repository. It keeps running against schema `lpa` until cutover, and this repo does not contain its code.

### Requirements to structure

| Epic | Routes | Feature code | Migrations and tests |
| --- | --- | --- | --- |
| E01 Account | `app/(auth-full)/` login, signup, forgot-password; `app/(auth)/` reset-password; `app/(trainer)/` company; `app/auth/confirm` | `features/account/` actions and domain; gate UI in `lib/ui/components/ui/` | Trainer columns, signup metadata `signup_source = 'lpa_panel'`, role policies. pgTAP includes a signup with no flag (V-05). `tests/integration/`, e2e signup, existing-trainer login, password reset, dual-role switcher |
| E02 Facilities | `app/(trainer)/` facilities | `features/facilities/` | `postal_code` and facility policies. pgTAP and integration. Completeness rules are unit tests in `domain/` |
| E03 Report | `app/(trainer)/` months | `features/report/` | Workshop columns, file metadata, the submit function. pgTAP, integration (atomic submit, own-prefix upload URL), e2e draft, upload, blocked submit, successful submit, zero report |
| E04 Timing | Month screens read the result | `features/report/domain/` | No new package. Unit tests for `on_time`, `late`, `backlog`, and the obligation window |
| E05 Mail | `app/api/cron/notices/` | Send rules in `features/report/domain/`. Delivery in `lib/mail/`. Orphan cleanup in the cron module | `notification_sends`. pgTAP for that table. Cron imports `lib/supabase/` service client |
| E06 Admin | `app/(admin)/`, `app/api/exports/` | `features/admin/` | Phase 2 admin policies (V-01). pgTAP, integration (no draft body), e2e matrix, submitted report, both `.xlsx` downloads |
| Cutover | Test hostname until the switch | No old-app code | Phase 1 stays backward compatible. Phase 2 closes the list in the schema map. pgTAP for that phase-2 state before launch. `scripts/` production command is the owner's explicit apply |

## Structural seed and operations

### Directory seed

Superseded 2026-12-14 (step 06). The current tree is [Project structure and boundaries](#project-structure-and-boundaries). The earlier seed put business code under `app/`, `lib/domain`, `lib/email`, and `components/`.

No `src/` directory. Server components fetch data. Client components are the workshop form, the file picker, the admin command menu, and controls React Aria must hydrate. There is no global state library and no offline mode. Admin filters, sort, and pagination live in the URL and are computed on the server. A draft save is explicit, and a dirty form warns before navigation. Zod validates server inputs. Typed errors are shown as Polish messages. `features/report/domain/` returns those messages. UI copy is Polish. Superseded 2026-12-14 (step 06): "`lib/domain` returns those messages."

### Frontend

D12 was accepted on 2026-12-14 and reconfirms OD-1 and AD-16. The panel is a subdomain of the Foundation site, with the Foundation tokens, and a link in the site menu. The session cookie is limited to the panel host. It is not visible to the WordPress site. Until cutover the new panel lives on a test hostname. At cutover the domain switches if the old app uses that name.

Rejected: an iframe, and a reverse-proxy path on the main domain.

### Auth

D1 through D4 were accepted on 2026-12-14 (step 04).

| Flow | Behaviour |
| --- | --- |
| Trainer signup | Email and password, plus Cloudflare Turnstile, plus Supabase Auth rate limits. The trigger creates `lpa.trainers` and `user_roles.trainer` with `activation_status = active` and `certification_verified` false. Signup does not check an LPA certificate (FR-58). The next screen is company profile, after the person confirms the email |
| Confirmation mail | Supabase Auth "Confirm email" is on. The first login waits for the link. Mail goes through Resend SMTP. The existing 18 trainers are already confirmed and are not affected. OD-2 is superseded 2026-12-14 (step 04) |
| Login | Same gate for both roles. A user with one role opens that role's home. A user with both roles uses the switcher |
| Password reset | „Nie pamiętam hasła” calls Supabase recovery. Mail is MSG-03: a one-time link, no password in the body. A bad or expired link keeps the old password. The link lifetime is OD-3. The recommended value is 1 hour |
| Confirmation template | The owner writes the Polish Auth templates in the Supabase dashboard. The reset template matches MSG-03. The confirmation template contains a link and no report data |
| Admin account | No screen. The owner creates the Auth user in the Supabase dashboard and inserts `lpa.user_roles (user_id, 'admin')` in the SQL editor. The first insert runs as the database owner because no admin exists yet to pass the insert policy. v1 admin sign-in is password only (D2) |
| Admin MFA | No second factor in v1. Residual risk, accepted by the owner: a compromised admin password exposes every trainer's submitted data and files. The design must allow TOTP and an `aal2` check later without a restructure. Rejected: mandatory TOTP in RLS, and mandatory TOTP in the app |
| Roles | One account may hold `trainer` and `admin`. The switcher labels are „Mój raport” and „Administracja”. As trainer, the person submits their own report. As admin, they cannot edit or accept any report, including their own. Policies call a helper that reads `lpa.user_roles` on every query. The role is not a cached JWT custom claim, so removing a role takes effect immediately. Existing data includes one such account. Rejected: a separate admin account, and "admin wins" |

Signup must not set `certification_verified`. The column stays false. FR-58. Settled in this category. No owner question.

### Report lifecycle

```mermaid
stateDiagram-v2
  [*] --> Missing
  Missing --> Draft: trainer saves
  Draft --> Draft: trainer saves again
  Draft --> Submitted: gates pass
```

Stage is `missing`, `draft`, or `submitted`. Kind is `zero` or `with_workshops`. Timing is `on_time`, `late`, or `backlog`. Timing does not change the stage and does not block submit.

| Gate on submit | Result |
| --- | --- |
| Own-delivery workshop without a file | Stay draft. FR-63 |
| Workshop whose facility is incomplete | Stay draft. INV-4 |
| File upload still in progress | Stay draft |
| Zero workshops and kind `zero` | Submit is allowed |
| After 23:59:59 on the 5th, Europe/Warsaw | Submit is allowed and timing is late |

A workshop date outside `report_month` is rejected on draft save too (UX A17). The trainer cannot change `report_month` after insert. Incomplete company profile does not block submit (UX A18). The month list shows the reminder.

The administrator sees the stage and the timing for a draft, and the Polish line „Szkic. Treść jest niewidoczna.” The body, the workshops, and the file open only when the stage is submitted. The admin cannot edit, accept, return, block, or set a rate. That includes an admin who is also the trainer on the report (D4). The database forbids the admin write only after cutover (D7, V-01).

Backlog months are January 2026 through the month before `first_reporting_month`, and only when registration falls in 2026. The registration month is ordinary. A 2027 registration has no 2026 months. `final_reporting_month` is ignored while it is null. If the pull shows non-null values, the owner decides before launch (OD-11).

### Files

Bucket name proposal: `lpa-workshop-files`, private. Object key: `{trainer_id}/{workshop_id}/{uuid}`. The original file name is display text only.

The server issues a signed upload URL that lasts about 60 seconds (D11, V-08). The browser sends the bytes to Storage. Superseded 2026-12-14 (step 07, V-08): "a short-lived signed upload URL" with no lifetime. A Server Action then reads the object size and the first bytes, checks PDF, JPEG, or PNG, checks the 10 MB cap, and inserts `workshop_documents`. Superseded 2026-12-14 (step 04): uploading with the user JWT and no signed URL. An admin view uses a signed download URL of about 60 seconds, issued only after the permission check. A failed check deletes the object. Replace uploads the new object, swaps the row, then deletes the old object. The trigger `sync_workshop_confirmation_on_documents` owns `confirmation_status`. The app does not write that column. An upload that is never attached to a workshop is deleted after 24 hours (D6, V-03). The cron route calls a cleanup module on every hourly production run. The module uses the Storage API and the same service-role client. It deletes objects in `lpa-workshop-files` older than 24 hours that have no `workshop_documents` row. There is no second privileged client. Superseded 2026-12-14 (step 07, V-03): cleanup with no named caller. That cleanup is not a retention policy for attached files.

Foundation workshops show no file field (FR-23).

### Mail

SMTP for Supabase Auth, from Resend's documented settings: host `smtp.resend.com`, port `465`, username `resend`, password set to an API key stored in the Supabase dashboard. Sender name and address are OD-6.

| Cron | Warsaw civil date | Action |
| --- | --- | --- |
| Hourly, production only | Day 1 | MSG-01 for the previous month when that month is an obligation and is not backlog |
| same route | After the 5th | MSG-02 once per trainer per month when that month is late and is not backlog |

The schedule `0 6 * * *` UTC is superseded 2026-12-14 (step 04). The route now runs hourly during send days and computes the civil date in Europe/Warsaw. It does not run in Preview or local. MSG-01 copy: „Raport za {poprzedni miesiąc}. Termin: 5 {bieżący miesiąc}.” MSG-02 copy: „Raport za {miesiąc} jest spóźniony. Złożenie jest nadal możliwe.” Both include a link to that trainer's month. Neither includes a rate, a PESEL, a child identity, or another trainer's data.

MSG-01 follows the UX condition and still goes out when the report is already submitted. OD-7 can narrow that.

Idempotency uses the approved `lpa.notification_sends` table. The cron uses the service role, writes one row per send, batches inside Resend limits, and retries a missing send on the next hourly run. The owner or an admin is the named reader of that log and is responsible for noticing a missed or duplicated reminder. A successful run calls the n8n webhook with the job name `reminder-cron` and no other payload (V-04b). Superseded 2026-12-14 (step 07, V-04b): "a successful run records a heartbeat" in a table, and an in-app mail when the run is missing. Vercel Cron runs in UTC. The route runs every hour. The reminder module sends only on send days. The deadline and the "day 1" / "after the 5th" tests follow the Polish calendar day (Europe/Warsaw). Local mail uses the Supabase CLI mail catcher. Preview uses a separate Resend key and a recipient allow-list.

### Exports and the command menu

Both files cover the selected month, including zero reports and trainers with no report. The screen filter does not narrow the file. Each button and each menu item downloads one file in one click.

Workshop columns: company name, facility, dates, model, children, hours, fee. Trainer columns: KF hours, paid-model children, licence amount, unpaid children, plus a zero row or a missing row. The fee cell is the definer result or „Kwota niedostępna”. The file has no rate column. A cell whose text starts with `=`, `+`, `-`, `@`, a tab, or a carriage return is escaped before it is written, so the workbook cannot treat trainer text as a formula.

The command menu is a client dialog, `role="dialog"`, `aria-modal="true"`, mounted from 1024 px. A sidebar button and Ctrl/Cmd+K open it. Focus moves to the input and stays inside. Arrows move options. Enter runs the option. Esc closes and restores focus. An empty filter shows „Nic nie pasuje.” `prefers-reduced-motion` drops the animation. Items are Przegląd, Macierz, Trenerzy, Placówki, and the two exports for the `month` query already on the admin URL. The trainer shell does not mount the menu.

### Migrations without touching live data

This run does not connect to Supabase.

1. The owner installs the Supabase CLI locally and logs in. The access token stays on that machine.
2. The owner runs a schema pull limited to `lpa` and commits the SQL as the baseline migration. `supabase/config.toml` lists `schemas = ["lpa"]`.
3. The pull is a read. Later files are reviewed in the PR with the code. CI, local `supabase start`, and the shared test project apply them automatically. Production is one command, by the owner, after approval, with an explicit confirmation. No agent or automation applies it. Superseded 2026-12-14 (step 04): applying production SQL from the dashboard with no migration file.
4. Review the SQL before commit. It must contain `lpa` types, functions, triggers, policies, and grants. It must not contain `core` or `speakers`.
5. Storage buckets live in the `storage` schema. The bucket migration is a separate file the owner applies after accepting AD-13. It is not part of the `lpa` pull.
6. Seeds are a deterministic fake-data generator for trainers, facilities, and reports. They contain no real people, no rates, and no copies of production rows. A seed or test script refuses to run when the project ref is production.
7. Function bodies in the baseline become the source of truth for guards. Epics read them before hard-coding `state` or `status` strings.

`supabase db pull` is the intended command. The owner passes the schema flag the installed CLI provides for a single schema. If that flag is missing, the owner dumps schema `lpa` only, with `pg_dump --schema-only --schema=lpa`, from a machine that already has database access. This repo never stores the database URL.

### Cutover

The old application still uses schema `lpa` and will be replaced by this panel (D7, accepted 2026-12-14). Rejected: one phase that removes old policies immediately, and leaving the old policies in place forever.

Phase 1, while the old app is live, allows only backward-compatible changes: new tables, new columns that are nullable or have a default, and new policies beside the old ones. Before a unique key is added, the owner checks that existing rows do not violate it. The check records a count, not personal data.

Phase 2 is a separate migration, and only after the old app is switched off. It closes every row marked phase 2 in the schema map's policy list (V-01): G1, G2, G3, `item_reviews_insert_admin`, and admin DELETE on `workshops`, `workshop_documents`, and `facilities`. The same migration changes `handle_new_lpa_user` so a trainer row is created only when `signup_source = 'lpa_panel'` (V-05). Phase 1 changes nothing the old app relies on. It is no worse than today. Superseded 2026-12-14 (step 07, V-01): "It applies G1 and G2" as the whole phase-2 list. C2 and C3 stay launch-blocking. The RLS tests verify the phase-2 policies before launch. They do not apply phase 2 to production early. On-request erasure (D6) is a documented SQL procedure the owner runs. It is not an in-app admin permission.

Until cutover, the database still allows an admin edit through the old app. "No change after submit" is fully enforced by the database only after cutover.

Checklist:

1. Agree the cutover date with the owner of the old app.
2. Apply phase 1. Confirm the old app still reads and writes.
3. Before each unique key, count violating rows. Add the key only when that count is zero.
4. Switch the old app off.
5. Apply the phase 2 migration: G1, G2, G3, `item_reviews_insert_admin`, admin DELETE on `workshops`, `workshop_documents`, and `facilities`, and the `signup_source` check in `handle_new_lpa_user`.
6. Confirm the C2 and C3 pgTAP tests, already green against that phase-2 state, still match production.
7. Confirm an admin, including one who is also a trainer, cannot edit or accept a report.
8. If the old app uses the panel hostname, switch that hostname to this panel (D12). Until then the new panel stays on a test hostname.

### Environments

| Environment | App | Database | Mail |
| --- | --- | --- | --- |
| Local and CI | Developer machine, or `supabase start` in GitHub Actions | Ephemeral Supabase. Migrations apply from scratch on every run. Keys come from that start. No production rows | Supabase CLI mail catcher. Reminder cron off |
| Preview and manual acceptance | Vercel Preview, protection on | One shared free Supabase project. It can pause after inactivity. Preview keys only | A separate Resend key and a recipient allow-list. Reminder cron off |
| Production | Vercel Production, on the owner's Pro team, with a hard spend limit | The existing project, schema `lpa` only. Production keys exist only in this scope | Resend production key. Reminder cron on |

Superseded 2026-12-14 (step 04): local and Preview sharing one database. The app checks at startup that the environment matches the Supabase project ref and refuses to run on a mismatch.

Env var names: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `EMAIL_FROM`, `CRON_SECRET`, `NEXT_PUBLIC_SITE_URL`, plus the Turnstile site key and secret. Verify those Turnstile names at implementation time. The anon key is public by Supabase design and still stays out of git because this repository is public and the project is shared. The service-role key, the Resend key, `CRON_SECRET`, and the Turnstile secret are server-only. `SUPABASE_SERVICE_ROLE_KEY` is read only by the cron route (D3).

### CI, tests, observability, backups

The required pull-request checks are the [Quality gates](#quality-gates). Superseded 2026-12-14 (step 05): a shorter CI list, and Playwright limited to E01 and E03. CI uses keys from `supabase start`. It does not hold a production key and does not reach the production project. Tests do not use the shared test project. That project still receives migrations for Preview. Production does not. The seed is deterministic and is never a copy of production. Addresses in fixtures use `@example.com`.

Production logs are Vercel runtime logs and the Supabase logs for this project. Sentry, on the free plan and in the EU data region, is the extra error reporter (D14). Events are scrubbed before send: no email address, no street address, no phone, no NIP, no form body, and no rate. Superseded 2026-12-14 (step 07, V-08): a scrub list of email, NIP, and form body only. Superseded 2026-12-14 (step 04): "There is no extra APM vendor in v1." The cron log line is counts and a month, not a recipient list.

The owner's self-hosted n8n (Hetzner, EU) is the external watcher (V-04b). The cron route and the backup job each call a secret n8n webhook on success and send only the job name. An n8n workflow stores the last ping. On an hourly schedule it emails the owner when a ping is stale: about 2 hours for the cron, about 26 hours for the backup. n8n also sends a weekly "alive" email so an outage of n8n itself is noticed. n8n holds no database credential and no Storage credential. The workflow export is JSON with no secrets, at `ops/n8n/`. Superseded 2026-12-14 (step 07, V-04b): the cron and the backup "record a successful run" in a table, and the app emails the owner when a run is missing.

Backups have two layers (D10 and D13). Supabase keeps its daily project backup. That backup does not include Storage objects, and a restore of the project also rolls back `core` and `speakers`. A separate nightly GitHub Actions job dumps schema `lpa` and the panel's Storage files. The dump uses a dedicated read-only database role limited to `lpa`, not the service role. The files use a technical Supabase Auth user named `backup` (V-04a). That user has no panel role. A Storage policy allows it `SELECT` only on bucket `lpa-workshop-files`. It cannot write, delete, or read another bucket. The signup trigger ignores this user (V-05). If the account needs an email, it is `backup@example.com`. The job encrypts the archive before upload. Only the owner holds the decryption key. The destination is Cloudflare R2 with EU jurisdiction, kept for 30 days. The archive is not stored in GitHub. The database role, the backup user's key, and the n8n webhook URL live in protected GitHub environment secrets. On success the job calls the n8n webhook with the job name `nightly-backup` only.

Restore procedure (V-04). Do not use a project-wide point-in-time restore for a panel-only incident. That would roll back `core` and `speakers`.

1. Decrypt a copy of the archive. Restore schema `lpa` only.
2. Restore the panel Storage objects into `lpa-workshop-files`.
3. Read-only check: table counts and object counts. No personal data in the notes.

Restore drill. Once before production launch, then once each quarter. Run the two steps on an ephemeral project that contains only `lpa`. Record the counts. Discard the drill project. Do not point the drill at production.

Superseded 2026-12-14 (step 07, V-04a): "the job connects with a read-only database role" for both the dump and the files. Superseded 2026-12-14 (step 07, V-04): "a periodic restore drill is documented" with no steps.

Rejected: paid point-in-time recovery, because it is still project-wide. Rejected: daily Supabase backups with no Storage copy. Rejected: AWS S3 in the EU, on cost and complexity. Rejected: a second Supabase project, because it is the same vendor and account.

Superseded 2026-12-14 (step 04): "The app has no backup job and commits no dump," and OD-12's open confirmation that Storage is covered. The job is GitHub Actions, not the Next.js app, and the dump is encrypted in R2, not committed.

### Data protection

| Topic | v1 rule |
| --- | --- |
| Controller | Kamiński Foundation. SellGenius builds the panel |
| Processors | Supabase, Vercel, Resend, Cloudflare (Turnstile and R2). Sentry receives scrubbed events only |
| Trainer account | Email, password hash inside Supabase Auth |
| Company profile | Company name, NIP, one address line. No PESEL |
| Facility | Name, kind, city, postal code, street, one contact name, one phone, one email, notes |
| Workshop | Counts, dates, model. Child count only |
| File | May contain personal data the app cannot redact. The upload hint says the file must not contain a child's identity. See OD-13 |
| Transport | HTTPS on Vercel and Supabase |
| Access | RLS plus the admin draft rule in AD-11 |
| Erasure | D6, accepted 2026-12-14. No automatic deletion of personal data in v1. Files stay in the private bucket. The owner erases one person with a documented SQL procedure (V-01). That procedure is not an in-app admin permission. The retention period is a question for the Foundation. Automatic deletion is added after that answer. Unattached uploads are deleted after 24 hours by the cron cleanup (V-03). Rejected: automatic deletion after a fixed period from launch |

This is an engineering baseline, not a legal opinion.

### Core entity relationships

Names match the live schema. The lower group is outside the v1 write path.

```mermaid
erDiagram
  AUTH_USER ||--o| trainers : id
  AUTH_USER ||--o{ user_roles : role
  trainers ||--o{ facilities : owns
  trainers ||--o{ workshops : delivers
  trainers ||--o{ monthly_reports : files
  facilities ||--o{ workshops : hosts
  workshops ||--o{ workshop_documents : file
  monthly_reports ||--o{ report_revisions : snapshot
  monthly_reports ||--o{ settlement_items : beyond_v1
  workshops ||--o{ settlement_items : beyond_v1
  agreements ||--o{ agreement_rates : beyond_v1
  settlement_items ||--o{ settlement_item_versions : beyond_v1
  settlement_items ||--o{ item_reviews : beyond_v1
  settlement_items ||--o{ corrections : beyond_v1
  export_batches ||--o{ export_batch_items : beyond_v1
```

## Contract index

Epic designs will cite this spine and the schema map. They do not copy a second payload catalogue.

| Contract | Status | Owning epic | Canonical path |
| --- | --- | --- | --- |
| Requirement-to-table map | Draft, with this spine | E01–E06 | [schema-map-panel-lpa-v1.md](schema-map-panel-lpa-v1.md) |
| PRD v2 schema, grants, routes | Owner accepted 2026-12-16 | E08 | [architecture-panel-lpa-v2-delta.md](architecture-panel-lpa-v2-delta.md) |
| Month class and submit gates | Accepted in AD-10 | E03, E04 | `features/report/domain/` when the app exists. Superseded 2026-12-14 (step 06): `lib/domain` |
| Export columns | Accepted in AD-14 | E06 | export route handlers when the app exists |
| Mail copy | Accepted UX strings | E05 | [EXPERIENCE.md](../ux-system-panel-lpa-v1/EXPERIENCE.md) Messages |
| Visual tokens | Accepted UX | all | [DESIGN.md](../ux-system-panel-lpa-v1/DESIGN.md) |

## Capability map

| Epic | Capability | Module | Governing ADs |
| --- | --- | --- | --- |
| E01 | Account and company profile | `features/account/`, `app/(auth-full)/`, `app/(auth)/` reset-password, `lib/ui/components/ui/` gate, `app/(trainer)/` company | AD-5, AD-6, AD-9, AD-18 |
| E02 | Facilities | `features/facilities/`, `app/(trainer)/` facilities | AD-6, AD-8, AD-10 |
| E03 | Month report and workshops | `features/report/`, `app/(trainer)/` months, Storage | AD-7, AD-10, AD-12, AD-13 |
| E04 | Timing and backlog | `features/report/domain/` | AD-10, AD-20 |
| E05 | Reminder and late notice | `app/api/cron/notices/`, `lib/mail/` | AD-5, AD-17 |
| E06 | Admin matrix, read-only report, exports, command menu | `features/admin/`, `app/(admin)/`, `app/api/exports/` | AD-11, AD-14, AD-15, AD-16 |

Superseded 2026-12-14 (step 06): module paths that named only `app/signup`, `app/months`, and `lib/domain`. The file scope for each story is the [Requirements to structure](#requirements-to-structure) table.

## Explicitly deferred decisions

| Item | Owner | Revisit when |
| --- | --- | --- |
| Literal `status` and `state` strings, if the baseline already constrains them | E03 | The baseline SQL is in the repo |
| Playwright journeys | Superseded 2026-12-14 (step 07, V-07) | The testing standard lists the critical journeys. The limit to E01 and E03 is retired |
| RLS test suite | E01 | pgTAP via `supabase test db` on ephemeral Supabase (D9). Starts when the baseline SQL is in the repo |
| Indexes | E06 | The trainer-list size is known, or a query is slow |
| In-app erasure and retention period | Owner, with legal advice | A privacy process is requested |
| Settlement, contracts, corrections, account block, rate screen | Later product decision | The matching BR-OD returns to scope |
| GetResponse | Out of v1 | A later mail decision |
| Extra APM vendor | Superseded 2026-12-14 (step 04, D14) | Sentry free plan, EU region, with PII scrubbing. The earlier rationale "Vercel and Supabase logs are not enough" is replaced by that decision |
| Supabase Branching | Later, if parallel work justifies it | D9. Not in v1 |

## Conflicts

These are disagreements among the PRD, the UX spec, and the live schema. The schema map holds the row-level detail.

| # | Conflict | Recommendation |
| --- | --- | --- |
| C1 | FR-28 says the panel calculates children × rate. UX A11 shows „Kwota niedostępna” and does not block submit. OQ-8 leaves the rate source to architecture. `agreement_rates.rate_grosz` already exists, and `agreement_rates_select_authenticated` lets every signed-in user read it | D5, accepted 2026-12-14. Draft amounts are live. Submit freezes the amount and the rate-row reference. Dated rows (`valid_from`) keep history, so a past export matches. The client never selects `agreement_rates`. Dividing the amount by the child count still reveals the rate. That is a requirement (CAP-4), not a gap. The rate stays out of the repo and off the admin screen |
| C2 | FR-12, FR-13, and FR-45 forbid accept, return, and edit. `monthly_reports_all_admin` is `ALL`. `workshops_update_admin` and `facilities_update_admin` allow admin writes. `item_reviews_insert_admin` allows an accept-style row | Launch-blocking. Phase 2 (V-01) closes G1, G2, `item_reviews_insert_admin`, and admin DELETE. pgTAP verifies that phase-2 state before launch. Until cutover the old app can still write |
| C3 | INV-7 hides draft content. Admin `SELECT` policies on `workshops` and `workshop_documents` are not limited to submitted reports | Launch-blocking. G3 is phase 2 (V-01). pgTAP verifies that phase-2 state before launch |
| C4 | BR-OD08 and BR-OD03 keep contracts and the rate screen out of v1. `agreements`, `agreement_rates`, `settlement_items`, `settlement_item_versions`, `item_reviews`, `corrections`, `export_batches`, and `export_batch_items` are already in `lpa` | v1 neither reads nor writes them, except the definer in AD-12. No `DROP TABLE` |
| C5 | The PRD exports are two generated workbooks. `export_batches` stores settlement totals and a stored file key | v1 streams workbooks and does not insert `export_batches` |
| C6 | FR-01 activates the account at signup. The enum includes `pending` and `inactive`. A confirmation link can block the session if Supabase "Confirm email" is on | D1, accepted 2026-12-14. Confirm email is on, and it blocks the first login. OD-2 is superseded 2026-12-14 (step 04). OD-4 still covers the trainer row: if the trigger leaves it `pending`, a follow-up migration sets `active` on insert |
| C7 | FR-03 limits the profile to company name, NIP, and address. `trainers` has `first_name`, `last_name`, `phone`, and `billing`, and lacks company columns | Add three company columns. Do not collect the personal columns. Do not read or write `billing` in v1 |
| C8 | FR-68 requires a postal code. `facilities` has no postal-code column | Add `facilities.postal_code` |
| C9 | The three workshop models need a paid/unpaid flag. `workshop_organizer` has `own` and `foundation` only. `own_compensation` is unconstrained text | Add `workshops.own_pricing`. Leave `own_compensation` unread |
| C10 | D-UX-4 allows one file. The snapshot shows no unique key on `workshop_documents.workshop_id` | Add that unique index if the pull confirms it is absent |
| C11 | The command menu is in the UX delta and was not in the merged PRD | It is in v1 by owner decision 2026-12-13. It adds no table |
| C12 | Project persistent facts ask for Polish planning docs. This task asks for English | Resolved 2026-12-14 (step 05). New and later repo documents are English. Existing Polish documents are not translated. Panel UI copy stays Polish. The rule is `lpa-language` in `_bmad/custom/rules.toml` |

## Owner decisions (answers recorded 2026-12-14)

**Status:** Step 04 re-review is complete. The answers stay as the record. A row that says superseded keeps the earlier answer and names the replacement. OD-5 includes OD-10 and the AD-12 definer. OD-2 is superseded 2026-12-14 (step 04, D1).

| ID | Decision | Accepted |
| --- | --- | --- |
| OD-1 | How the panel is embedded. AD-16 | Reconfirmed 2026-12-14 (step 04, D12). Subdomain of the Foundation site, Foundation tokens, link in the site menu. The session cookie is host-only. Until cutover the panel uses a test hostname |
| OD-2 | Does the confirmation email block login? C6 | Superseded 2026-12-14 (step 04, D1). Recorded answer: the session starts immediately, and Resend still sends the Auth confirmation mail. Replacement: "Confirm email" is on, and the first login waits for the link |
| OD-3 | Recovery-link lifetime | 1 hour, set in Supabase Auth, not in git |
| OD-4 | Signup trigger outcome. AD-9 | The owner reads `handle_new_lpa_user` in the pull. If it leaves the trainer `pending`, a follow-up migration sets `active` on insert. Phase 1 also sends `signup_source = 'lpa_panel'` and leaves the trigger body unchanged (V-05). Phase 2 creates a trainer only when that flag is present |
| OD-5 | Additive database changes. AD-8, AD-11, AD-12, AD-13 | The gap list in the schema map: company columns, postal code, `own_pricing`, unique keys, `notification_sends`, private bucket, draft-hide and admin-read policies, rate `SELECT` removed from trainers, licence definer |
| OD-6 | Sender domain and DNS | A sending subdomain of the Foundation site in Resend. A role address on that subdomain, on the pattern `panel@updates.example.com`. The MX and TXT records Resend displays. The Auth site URL is the panel origin |
| OD-7 | MSG-01 when the report is already submitted | Send it. The UX condition is "not backlog", and the sentence is a deadline reminder |
| OD-8 | Shared production project. AD-18, AD-19 | Keep `lpa` on the current project. Exposure is settled: panel keys reach `lpa` only (AD-19). Superseded 2026-12-14 (step 04, D9): one empty project for both local and Preview. Local and CI are ephemeral. Preview and manual acceptance use one shared free project |
| OD-9 | Scheduler. AD-17 | Superseded 2026-12-14 (step 04). Recorded answer: Vercel Cron, daily, `CRON_SECRET` on the route. Superseded again 2026-12-14 (step 07, V-03): the production route runs hourly every day. The reminder module sends only on send days |
| OD-10 | Admin write policies. C2 | Replace admin `ALL` / update policies on reports, workshops, and facilities with select policies, and stop client inserts into `item_reviews`. Timing is superseded 2026-12-14 (step 07, V-01): phase 2, after the old app is off, closes G1, G2, G3, `item_reviews_insert_admin`, and admin DELETE on workshops, documents, and facilities. Superseded 2026-12-14 (step 07, V-01): "G1 and G2" as the whole list |
| OD-11 | `final_reporting_month` | Ignore nulls. If any row is non-null, the owner says whether that month ends the obligation |
| OD-12 | Backups | Superseded 2026-12-14 (step 04, D10 and D13). Recorded answer: the owner confirms database and Storage backups on the existing project. Replacement: Supabase daily backups, plus a nightly encrypted copy of schema `lpa` and the panel files in Cloudflare R2 (EU) |
| OD-13 | Files and erasure | Upload hint forbids a child's identity in the file. D6 (accepted 2026-12-14) keeps erasure manual, requires a data model that can erase one person, documents that procedure, and deletes unattached uploads after 24 hours. The retention period is still a Foundation question |
| OD-14 | ExcelJS age. AD-14 | Superseded 2026-12-14 (step 04). Recorded answer: ExcelJS 4.4.0 on the server if it loads on Node 22. Replacement: choose an actively maintained workbook library at implementation. ExcelJS stays the candidate, and its age is the concern |

## Owner action items

- Run `supabase db pull` for schema `lpa` and commit it as the baseline migration (D8). From that file, record the guard values for `workshops.state` and `monthly_reports.status`.
- From that pull, record whether `billing` already holds company fields, without pasting values into git. The default remains: do not touch `billing`.
- From that pull, read `handle_new_lpa_user`. If it leaves the trainer `pending`, a follow-up migration sets `active` on insert (OD-4).
- Create the Resend sending subdomain and publish the DNS records Resend shows (OD-6).
- Point `panel.<foundation-domain>` at Vercel (OD-1). Superseded 2026-12-14 (step 07, V-08): a real hostname in this list.
- Create the n8n workflow, export it with no secrets to `ops/n8n/`, and store the webhook secrets (V-04b).
- Create the technical Auth user `backup` and the Storage `SELECT` policy on `lpa-workshop-files` (V-04a). No write, no delete, no other bucket, and no panel role.
- Configure bucket `lpa-workshop-files` with allowed MIME types PDF, JPEG, and PNG, and `file_size_limit` of 10 MB (V-06, AD-13).
- Create one shared free Supabase project for Vercel Preview and manual acceptance (D9). Local and CI use `supabase start`, not that project. Superseded 2026-12-14 (step 04): one project for both local and Preview.
- Create a Cloudflare R2 bucket with EU jurisdiction, and hold the backup decryption key (D13). Only the owner holds that key.
- Create a Sentry project in the EU data region (D14).
- Set a hard Vercel spend limit and turn Preview deployment protection on (D15). The panel joins the existing Pro team.
- Create a Preview Resend key and a recipient allow-list (D9).
- Set the recovery link lifetime to 1 hour in Supabase Auth (OD-3).
- Turn Supabase Auth "Confirm email" on (D1).
- Set up Cloudflare Turnstile on signup (D1).
- Ask the Foundation for the retention period (D6). Automatic deletion waits for that answer.
- Agree a cutover date with the old app (D7). Phase 2 runs only after that app is off. The list is G1, G2, G3, `item_reviews_insert_admin`, admin DELETE, and the signup-flag trigger (V-01, V-05). Superseded 2026-12-14 (step 07, V-01): "Phase 2 (G1, G2)".
- Enable branch protection on `main` so these [Quality gates](#quality-gates) are required status checks before merge (step 05): typecheck; lint, including the service-client import restriction; unit tests; integration tests; pgTAP; migration tests, empty and seeded; end-to-end tests of the critical journeys; production build; secret scan; generated-types drift check.

## Open questions

| Question | Who answers | Needed by | Status |
| --- | --- | --- | --- |
| Foundation trainer list for OKR-1 | Owner, outside the repo | Measurement only. BR-OD09 | Open |
| Where server code may use the service-role key | Step 04 | AD-6, G12 | Answered 2026-12-14 (step 04, D3). Cron route only |
| Which home a user with both `trainer` and `admin` sees | Step 04 | E01, E06 | Answered 2026-12-14 (step 04, D4). A role switcher |
| Retention, deletion, and data-subject requests | Owner and the Foundation | Personal data and lifecycle | v1 process answered by D6. The retention period is still open, for the Foundation |
| Who maintains the rate over time, what a mid-year change does, and how a past month's export is reproduced | Step 04 | C1, AD-12 | Answered 2026-12-14 (step 04, D5). Dated rows and a frozen amount |
| How production, preview, and the repo stay in step | Step 04 | AD-8, OD-8 | Answered 2026-12-14 (step 04, D8). Versioned migrations. Production applied only by the owner |

## Assumptions

- A-1. The owner snapshot lists columns, enums, function names, triggers, and policies. It does not list function bodies, check constraints, unique indexes, or buckets.
- A-2. `trainers.billing` is out of the v1 profile. The app does not read or write it.
- A-3. `handle_new_lpa_user` runs when an Auth user is created. Its body is unverified. Phase 1 does not change it (V-05).
- A-4. A month `date` is the first civil day of that month.
- A-5. `archived_at is null` means a facility is visible. Superseded 2026-12-17 by AD-109 in [architecture-panel-lpa-v3-delta.md](architecture-panel-lpa-v3-delta.md): the signed-in trainer may set `archived_at` on a facility they own. Active lists still show only rows where `archived_at` is null. v1 did not set the column. This line is not an epic sign-off.
- A-6. The Elementor stylesheet cited in the UX spec identifies the public site as a separate application.
- A-7. The production anon key can call every schema the project exposes.
- A-8. A confirmation file may contain personal data. v1 does not parse the file beyond type and size.
- A-9. `activated_at` may be set equal to `created_at` when the trigger marks the trainer active. `activated_by` stays null on self-signup.
- A-10. `app_config` is a single row. `reporting_deadline_day` is 5 and `reporting_start_month` is 2026-01-01. `launch_at` is unused in v1.

## Interactive review log

| Date | Step | Result |
| --- | --- | --- |
| 2026-12-14 | 02 Context | Advanced elicitation used the stakeholder lens, an assumption audit, and a pre-mortem. The owner accepted changes 1–10 of this step. Steps 03–07 were pending at that time |
| 2026-12-14 | 03 Starter | Accepted: `npx untitledui@latest init --nextjs` (MIT, FREE only, no licence key) plus `@supabase/ssr`. Rejected: Supabase `with-supabase` (shadcn/ui), and plain `create-next-app`. Version pins are verified again at implementation time |
| 2026-12-14 | 04 Authentication and Security | Accepted D1–D7. D1: Confirm email required, Turnstile, Auth rate limits (OD-2 superseded). D2: no admin MFA in v1; residual risk accepted; TOTP and `aal2` stay possible later. Rejected mandatory TOTP in RLS and in the app. D3: service role only in the reminder cron; licence amount is a security-definer for `authenticated`. Rejected service role in forms and exports. D4: both roles on one account, switcher „Mój raport” / „Administracja”, roles read from the table on each query. Rejected a separate admin account and "admin wins". D5: live amount on draft, frozen at submit with a `valid_from` rate row. Rejected always using the current rate. D6: no automatic personal-data deletion; model supports erasure; manual procedure; 24 h cleanup of unattached uploads. Rejected a fixed deletion period from launch. D7: phase 1 backward compatible; phase 2 (G1, G2) after the old app is off. Rejected one immediate phase, and never removing the old policies. Also settled: signup does not check certification; panel keys reach `lpa` only. C2 and C3 stay launch-blocking |
| 2026-12-14 | 04 Data, API, Frontend, Infrastructure | Accepted D8–D15. D8: versioned SQL; baseline `supabase db pull`; auto-apply on CI, local, and the shared test project; production only by the owner, one command, after approval. Rejected auto-deploy to production and dashboard SQL. D9: ephemeral Supabase for tests (`supabase start`, pgTAP); one free project for Preview and manual acceptance; keys split by Vercel scope; fake seed; mail catcher locally, allow-listed Resend on Preview, cron off outside production; startup ref check. Branching is later. D10: Supabase daily backups plus a nightly copy of `lpa` and Storage files. Rejected paid PITR and database-only backups. D11: server components read, Zod server actions write, one submit transaction, signed upload URL, streamed exports. Rejected the browser talking to Supabase for business rules. Also settled: formula escaping, a download URL of about 60 seconds, hourly production cron, batched idempotent reminders, Polish typed errors. D12: Foundation subdomain, host-only cookie, test hostname until cutover. Rejected iframe and a reverse-proxy path. Also settled: server components first, no global state, URL filters, explicit draft save, no offline mode, React Aria, Polish copy. D13: Cloudflare R2, EU, nightly GitHub Actions, read-only `lpa` role, encrypt, owner holds the key, 30 days, not in git. Rejected AWS S3 and a second Supabase project. D14: heartbeats plus Sentry free, EU, PII scrubbed. Supersedes "no extra APM vendor". D15: existing Vercel Pro team, spend limit, Preview protection, hourly cron. Rejected Hobby. Library pins, including the workbook library, are verified at implementation. Turnstile and R2 stay on free tiers |
| 2026-12-14 | 05 Implementation patterns and consistency rules | Accepted. Naming: `snake_case` plural tables, `camelCase`, `PascalCase`, `kebab-case`, types from `supabase gen types`. Structure: feature folders, Server Action then domain then repository, service client importable only from the reminder cron. Formats: one action result shape, Polish messages, UTC storage, Europe/Warsaw business days, integer grosz. Process: pgTAP with every policy change, unit tests with every business rule. The owner extended the step with the Testing Standard: Vitest unit (90% lines and branches on the domain layer only), Vitest integration on ephemeral Supabase, pgTAP, empty and seeded migration tests, and Playwright critical journeys. Quality gates are required checks before merge to `main`. C12 is resolved: new documents are English, existing Polish documents stay, UI copy stays Polish |
| 2026-12-14 | 06 Project structure and boundaries | Accepted. One Next.js application, no package workspace. `app/` is routes only. Features live under `features/{account,facilities,report,admin}/` with actions, domain, repositories, components, and co-located unit tests. `lib/` holds the two Supabase clients, the production guard, Resend, Sentry, Warsaw dates, and Foundation tokens. `supabase/` holds migrations, pgTAP, and the seed generator. `tests/integration/`, `e2e/`, `scripts/`, and `.github/workflows/` hold the gates and the backup. The older directory seed is superseded. The old app stays out of this repo |
| 2026-12-14 | V-01 Policy phasing | Accepted. Phase 1 stays fully backward compatible. Phase 2, after the old app is off, closes G1, G2, G3, `item_reviews_insert_admin`, and admin DELETE on `workshops`, `workshop_documents`, and `facilities`. On-request erasure is owner SQL, not an in-app admin permission. C2 and C3 pgTAP verify the phase-2 state before launch. Supersedes a phase-2 list of G1 and G2 only |
| 2026-12-16 | Auth full-bleed gate | Accepted. SCR-01, SCR-02, SCR-11 UI in `lib/ui/components/ui/` and `app/(auth-full)/`; SCR-12/13 on `app/(auth)/reset-password`; account actions unchanged in `features/account/`. See [decision-auth-full-bleed-ui-placement-2026-12-16.md](../tickets/epic-konto-i-profil-trenera/decision-auth-full-bleed-ui-placement-2026-12-16.md) |
| 2026-12-14 | V-02 Domain contract | Accepted. The domain layer is pure and does no I/O. A Server Action validates with Zod, reads through a repository, calls the domain function, then writes through a repository. Supersedes "the domain layer calls a repository." Transactional gates stay in SQL (D11) |
| 2026-12-14 | V-03 Orphan cleanup | Accepted. The existing cron route, the only service-role caller, deletes Storage objects in the panel bucket older than 24 hours with no `workshop_documents` row. The route runs hourly every day in production. The reminder module sends only on send days. No new privileged client |
| 2026-12-14 | V-04a Storage backup | Accepted. A technical Auth user `backup` may `SELECT` only on bucket `lpa-workshop-files`. The nightly job uses the read-only `lpa` role for the dump and this account for files. Credentials stay in GitHub secrets. The account is excluded from the trainer trigger (V-05) |
| 2026-12-14 | V-04 Restore | Accepted. Restore schema `lpa` only, then Storage files. Never roll back `core` or `speakers`. Drill once before launch, then each quarter, on an ephemeral project |
| 2026-12-14 | V-04b Dead-man watcher | Accepted. Self-hosted n8n (Hetzner, EU) stores the last success ping. The cron and the backup each send only the job name. Stale mail at about 2 hours (cron) and about 26 hours (backup). A weekly alive mail covers n8n itself. n8n holds no database or Storage credentials. The export, with no secrets, lives at `ops/n8n/`. Supersedes a heartbeat table. Sentry stays for errors |
| 2026-12-14 | V-05 Signup trigger | Accepted. From phase 1 the panel sends `signup_source = 'lpa_panel'`. The trigger body stays unchanged in phase 1. In phase 2 it creates a trainer only when that flag is present. Other Auth users and `backup` are ignored. Roles are never taken from metadata (D4). pgTAP: a signup without the flag creates no trainer |
| 2026-12-14 | V-06 Database invariants | Accepted. The database is the final boundary. Only `lpa.submit_monthly_report` may set `submitted`, `frozen_amount_grosz`, and `agreement_rate_id`. Column privileges and a trigger block a direct update. The function checks documents, facility, and a zero report. The bucket allows the MIME list and a 10 MB `file_size_limit`. An insert trigger on `workshop_documents` checks that the object exists, belongs to the caller, and has an allowed type and size. Server Actions still validate so the Polish messages stay. Each invariant has a pgTAP test |
| 2026-12-14 | V-07 Documentation | Accepted with no new product decision. AD-10, the AD-11 read rule, AD-13, AD-15, and AD-20 are accepted. The cron wording is the hourly production route. FR-09 points at `features/report/domain/`. ExcelJS is a candidate, not a pin. The deferred row that limited Playwright to E01 and E03 is superseded by the testing standard |
| 2026-12-14 | V-08 Names and scrubbing | Accepted as documentation. `workshops.frozen_amount_grosz` and `workshops.agreement_rate_id` name the freeze. `lpa.licence_amount(workshop_id uuid)` is the argument list. A signed upload URL lasts about 60 seconds. Sentry scrubbing matches the log rule and adds address, phone, and rate. The owner-action hostname is the placeholder `panel.<foundation-domain>` |
| 2026-12-14 | 08 Completion | Accepted by the owner. The architecture workflow is complete. This spine and the schema map are the record. Next phase is Epics and Stories (`bmad-create-epics-and-stories`), and it starts only on the owner's explicit go-ahead. Implementation starts only after that phase is approved |
