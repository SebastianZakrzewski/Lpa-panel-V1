---
title: "Architecture spine — Panel LPA v1"
template: arch-spine
status: draft
review_status: "Interactive re-review in progress since 2026-12-14. Step 02 accepted. Step 03 accepted. Step 04 Authentication and Security accepted. Remaining step 04 categories (data, API, frontend, infrastructure) and steps 05-08 pending."
created: 2026-12-13
updated: 2026-12-14
sources:
  - ../prd-panel-lpa-v1/prd-panel-lpa-v1.md
  - ../ux-system-panel-lpa-v1/ux-system-panel-lpa-v1.md
  - ../ux-system-panel-lpa-v1/EXPERIENCE.md
  - ../ux-system-panel-lpa-v1/DESIGN.md
  - ../../../docs/engineering/integrations/linear-policy.md
  - ../../../AGENTS.md
companions:
  - schema-map-panel-lpa-v1.md
---

# Architecture spine — Panel LPA v1

Architecture spine for the initiative [Panel LPA v1](../initiative-panel-lpa-v1.md). The installed method retires `bmad-create-architecture`. This run uses the replacement template `arch-spine`. The column-level map lives in [schema-map-panel-lpa-v1.md](schema-map-panel-lpa-v1.md) because the owner asked for a requirement-to-table map of the existing `lpa` schema.

**Review status.** Interactive re-review in progress since 2026-12-14. Step 02 (context) is accepted. Step 03 (starter) is accepted. Step 04 category Authentication and Security is accepted (D1–D7). The remaining step 04 categories are data, API, frontend, and infrastructure. Steps 05–08 are pending. This file is still a draft.

AD-1 through AD-5 were accepted on 2026-12-13 and stay accepted. Step 04 accepts AD-6, AD-9, AD-12, and AD-19 for this category, and the cutover sequencing on AD-8 and AD-11. OD-2 is superseded 2026-12-14 (step 04). The other AD and OD answers stay on record and stay under re-review. The owner applies each migration. An agent does not apply a migration to the live database. The repository stays public: no staff names, no trainer addresses, no bank data, no rates, and no secrets.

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
- **Why:** Owner decision 2026-12-13.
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
- [Stack](#stack)
- [Starter (step 03)](#starter-step-03)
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
- An Auth trigger on `auth.users` fires for every signup in the project, including signups that are not for this panel.
- A point-in-time restore rolls back every schema in the project.

Schema changes are applied manually by the owner. The repo does not yet hold a versioned copy of the schema. A separate empty Supabase project is planned for local and preview (OD-8). Drift among production, preview, and the repo stays open for the infrastructure category of step 04.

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

One modular monolith. The browser talks to Next.js on Vercel. Next.js talks to Supabase with the signed-in user JWT. Postgres RLS in schema `lpa` is one authorization boundary. Supabase Storage policies are a second boundary, because the browser uploads a confirmation file directly to Storage. The admin may read that file only when the related monthly report is submitted.

The service-role key never reaches the browser. D3 (accepted 2026-12-14, step 04) resolves the earlier contradiction. The key is used only in the daily reminder-mail cron route. Admin exports, admin reads, and the licence amount use the signed-in user's JWT. The earlier sentence that also allowed the service role inside licence calculation is superseded 2026-12-14 (step 04).

The only asynchronous work is the daily mail route. There is no queue, no cache tier, and no separate API service.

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

AD-1 through AD-5 are recorded in [Accepted decisions](#accepted-decisions) and stay accepted. AD-6, AD-9, AD-12, and AD-19 are accepted for Authentication and Security (step 04, 2026-12-14). The other decisions in this section stay preliminary until the remaining step 04 categories. Each one was checked against INV-1–INV-11 and against the empty OKR bands. None of them invents a numeric threshold the PRD refused.

### AD-6 — User JWT and RLS

- **Status:** Accepted 2026-12-14 (step 04, D3)
- **Binds:** all
- **Prevents:** a browser holding the service-role key, UI-only access control, and the service role inside forms or exports
- **Rule:** Reads and writes use the signed-in user's JWT under RLS. The service-role key is used only in the daily reminder-mail cron route.
- **Why:** INV-3 and NFR-04 fail if a client can bypass the UI. The browser never receives the service-role key. A bug that used the service role in a form or an export would bypass RLS on every schema, including `core` and `speakers`.
- **Superseded 2026-12-14 (step 04):** "The service role runs only in cron and in licence calculation." Licence calculation now uses the user JWT. See G12.

### AD-7 — Actions, routes, and direct upload

- **Status:** Preliminary — owner answers recorded 2026-12-14, under re-review in step 04
- **Binds:** all
- **Prevents:** posting a 10 MB file through a Vercel function, and generating `.xlsx` in the browser
- **Rule:** Forms use Server Actions. Auth callback, both exports, and cron use route handlers. The browser uploads the file straight to Storage.
- **Why:** Vercel functions accept 4.5 MB bodies by default. A confirmation file may be 10 MB. Verified against Vercel function limits on 2026-12-13.

### AD-8 — Baseline pull, then additive migrations

- **Status:** Preliminary for the pull itself. The two-phase sequence is accepted 2026-12-14 (step 04, D7)
- **Binds:** all
- **Prevents:** editing the live database from this repo before a pull, any `DROP TABLE` on `lpa`, and removing an old-app policy before cutover
- **Rule:** The owner pulls schema `lpa` into `supabase/migrations`. Phase 1 adds only backward-compatible objects. Phase 2, after the old app is off, replaces the admin write policies (G1, G2).
- **Why:** The schema is not in the repo. The old application still uses `lpa`. See [Cutover](#cutover).

### AD-9 — Two roles, public trainer signup

- **Status:** Accepted 2026-12-14 (step 04, D1 and D4)
- **Binds:** E01, E06
- **Prevents:** a public admin signup, a facility login, an accounting role, a login before email confirmation, and a JWT custom claim as the role source
- **Rule:** Public signup inserts `trainer`, leaves `certification_verified` false, and sets `activation_status` to `active`. Supabase Auth "Confirm email" is on, so the first login waits for that link. One user may hold both roles. The UI switches „Mój raport” and „Administracja”. RLS reads `lpa.user_roles` on every query.
- **Why:** FR-01, FR-58, FR-71, FR-55, and D-UX-3. The trigger body is not in the snapshot. See OD-4. OD-2 is superseded 2026-12-14 (step 04).
- **Rejected:** a separate admin account, and "admin wins" (that would block the person's own report).

### AD-10 — Report lifecycle

- **Status:** Preliminary — owner answers recorded 2026-12-14, under re-review in step 04
- **Binds:** E03, E04, E06
- **Prevents:** a second report row per trainer per month, a workshop move, and a late-submit block
- **Rule:** One `monthly_reports` row per trainer per month moves from draft to submitted. Timing is computed in Europe/Warsaw. Late still submits.
- **Why:** INV-8, INV-10, INV-11, and FR-31–FR-38.

### AD-11 — Admin reads submitted bodies only

- **Status:** Preliminary for the read rule. Sequencing of G1 and G2 is accepted 2026-12-14 (step 04, D7)
- **Binds:** E03, E06
- **Prevents:** an admin update, an accept action, a return action, and a draft body in the admin API
- **Rule:** The admin UI is read-only, including a report the admin wrote as a trainer. G1 and G2 wait for cutover (D7). Until then the database still allows an admin write from the old app.
- **Why:** INV-6, INV-7, FR-12, FR-13, FR-43, and FR-45. Today `monthly_reports_all_admin` is `ALL`.
- **Superseded 2026-12-14 (step 04):** "A follow-up policy migration" with no phase. D7 puts G1 and G2 in phase 2.

### AD-12 — Licence amount without a published rate

- **Status:** Accepted 2026-12-14 (step 04, D5)
- **Binds:** E03, E06
- **Prevents:** a rate screen, a rate constant in git, a client `SELECT` on `agreement_rates`, and recomputing a submitted month from a later rate
- **Rule:** While the report is a draft, the amount is computed live from the current dated rate. At submit the amount is frozen on the workshop with a reference to the rate row that applied (`valid_from`). The screen shows that fee or „Kwota niedostępna”. It never shows the unit rate. The admin screen does not show the rate.
- **Why:** FR-28, FR-30, UX A11, CAP-4, and OQ-8. The caller is `authenticated`, not the service role (D3). The function checks that the workshop belongs to the caller or that the caller is admin, and it does not return the rate. A trainer who sees the fee can divide it by the child count. That exposure is a requirement, not a gap. Hiding the fee on the trainer screen was rejected on 2026-12-14.
- **Rejected:** always computing from the current rate. That would change a past month's export.

### AD-13 — One confirmation file

- **Status:** Preliminary — owner answers recorded 2026-12-14, under re-review in step 04
- **Binds:** E03
- **Prevents:** a second stored file for one workshop, and an upload of another type
- **Rule:** Storage holds one private object per workshop: PDF, JPEG, or PNG, at most 10 MB. Replace deletes the previous object.
- **Why:** D-UX-4, FR-22, FR-62, and FR-63. 10 MB means 10 × 1024 × 1024 bytes.

### AD-14 — ExcelJS on the server

- **Status:** Preliminary — owner answers recorded 2026-12-14, under re-review in step 04
- **Binds:** E06
- **Prevents:** a browser spreadsheet library and a SheetJS Pro dependency
- **Rule:** The export route handlers build `.xlsx` with ExcelJS 4.4.0 on the server and stream the response.
- **Why:** MIT licence, one dependency, `write` to a stream. The last stable release is 4.4.0 (2023-10-19). The alternative is SheetJS Community Edition `xlsx` 0.18.5, Apache-2.0.

### AD-15 — Command menu from FREE parts

- **Status:** Preliminary — owner answers recorded 2026-12-14, under re-review in step 04
- **Binds:** E06
- **Prevents:** the PRO `command-menu` package and any create or block command
- **Rule:** From 1024 px the admin shell opens a FREE modal and input on Ctrl/Cmd+K. Items navigate or start the two exports.
- **Why:** D-UX-10 and the UX PRD delta.

### AD-16 — Subdomain embed

- **Status:** Preliminary — owner answers recorded 2026-12-14, under re-review in step 04
- **Binds:** all
- **Prevents:** an iframe shell and a path mounted on the current public site
- **Rule:** The panel is served at `panel.kaminskifoundation.life`. The public site keeps its own host.
- **Why:** The public site is an Elementor site. A path needs a reverse proxy. An iframe breaks the Auth cookie and the command-menu focus trap. See OD-1.

### AD-17 — Daily Vercel cron

- **Status:** Preliminary — owner answers recorded 2026-12-14, under re-review in step 04
- **Binds:** E05
- **Prevents:** a mail send from the database, and a second notice for the same month
- **Rule:** The daily notice route sends MSG-01 on Warsaw day 1 and MSG-02 once after the 5th.
- **Why:** FR-64, FR-65, FR-66, and UX A19. Backlog months are skipped. The cron secret stays in Vercel.

### AD-18 — Environments and secrets

- **Status:** Preliminary — owner answers recorded 2026-12-14, under re-review in step 04
- **Binds:** all
- **Prevents:** a secret in git, and a preview deployment pointed at production data
- **Rule:** Local, preview, and production use env vars only. Preview and local use a separate Supabase project that contains only `lpa`.
- **Why:** The git ignore already blocks `.env` and `.env.*`. The production project also holds `core` and `speakers`.

### AD-19 — Schema isolation

- **Status:** Accepted 2026-12-14 (step 04)
- **Binds:** all
- **Prevents:** the panel client selecting `core` or `speakers`, and a pull that dumps those schemas
- **Rule:** Only schema `lpa` is exposed to the panel's keys. `core` and `speakers` are not reachable. The Supabase client sets schema `lpa`. The CLI pull names schema `lpa` only.
- **Why:** One project anon key can call every exposed schema. This category records that the other schemas are not exposed. No further owner question.

### AD-20 — Calendar and identifiers

- **Status:** Preliminary — owner answers recorded 2026-12-14, under re-review in step 04
- **Binds:** all
- **Prevents:** a UTC calendar date for the 5th, and a second id style for `lpa` rows
- **Rule:** A reporting month is a `date` on day 1. Deadline math uses Europe/Warsaw. New `lpa` keys are UUIDs.
- **Why:** The deadline is the 5th in Poland. The snapshot already uses `uuid` and `date`.

## Consistency conventions

| Concern | Convention |
| --- | --- |
| UI copy | Polish, from EXPERIENCE.md. Quoted strings stay Polish |
| Code, URLs, docs in this folder | English |
| Routes | `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/months`, `/facilities`, `/company`, `/admin`, `/admin/matrix`, `/admin/trainers`, `/admin/facilities` |
| Visible labels | „Miesiące”, „Placówki”, „Profil firmy”, „Przegląd”, „Macierz”, „Trenerzy” |
| Month query | `month=YYYY-MM` maps to `date` `YYYY-MM-01` |
| Report stage | App constants `draft` and `submitted` if the pull shows the columns unconstrained. UI: „szkic”, „złożony”, missing month: „brak” |
| Report kind | `with_workshops` or `zero` under the same condition |
| Workshop model | `organizer = foundation` is „zlecenie KF”. `organizer = own` plus `own_pricing` is the two own models |
| Hours | `teaching_periods` counts 45-minute lessons |
| Errors | Server Actions return a Polish field message. Exports that fail show „Nie udało się pobrać pliku.” |
| Logs | Event name, actor UUID, month, result. No address, NIP, file body, or rate |
| Config | `lpa.app_config.reporting_deadline_day` is 5. The app reads the row |
| IDs in git | `AD-n` here. Product ids stay `FR`, `NFR`, `INV`, `E0n` |

## Stack

### Starter (step 03)

Accepted by the owner on 2026-12-14.

The scaffold command is `npx untitledui@latest init --nextjs`. The starter is MIT. The panel copies FREE components only and uses no licence key. Untitled UI PRO stays forbidden (AD-2).

Cookie auth uses `@supabase/ssr`, so a server component, a server action, and `proxy.ts` can read the session.

Rejected: the Supabase `with-supabase` template. It is built on shadcn/ui and conflicts with Untitled UI and React Aria. Rejected: a plain `create-next-app`. It adds setup and no gain.

Versions in the table were checked on 2026-12-13. Verify every pin again at implementation time. Do not add a package this table omits without a new AD.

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
| exceljs | 4.4.0 | npm, MIT, published 2023-10-19 |
| @untitledui/icons, tailwind-merge, tailwindcss-animate, tailwindcss-react-aria-components | current FREE install set | [Untitled UI installation](https://www.untitledui.com/react/docs/installation) |

Copy only the FREE components named in the UX inventory: `button`, `input`, `textarea`, `form`, `select`, `checkbox`, `date-picker`, `file-upload-base`, `table`, `badges`, `sidebar-simple`, `slideout-menu`, `modal`, `dropdown-context-menu-simple`, `empty-state`, `loading-indicator`. Tokens come from `DESIGN.md` (Poppins, `#FFD803`, `#081A33`). The default Untitled yellow-on-white pair fails the UX contrast target. Epics follow `DESIGN.md`.

Next.js 16 renames `middleware.ts` to `proxy.ts`. The panel uses `proxy.ts` for the optimistic cookie redirect only. Each Server Action and route handler checks the session again.

ExcelJS is server-only. The E06 epic confirms `exceljs@4.4.0` loads on Node 22 before the export route depends on it. If it does not load, switch to SheetJS CE `xlsx@0.18.5` and record that in the epic. Do not add SheetJS Pro.

## Structural seed and operations

### Directory seed

```text
app/
  login/  signup/  forgot-password/  reset-password/
  months/  facilities/  company/
  admin/  admin/matrix/  admin/trainers/  admin/facilities/
  auth/callback/route.ts
  api/exports/workshops/route.ts
  api/exports/trainers/route.ts
  api/cron/notices/route.ts
proxy.ts
components/ui/          copied FREE files
components/admin/command-menu.tsx
lib/supabase/           browser, server, proxy helpers
lib/domain/             month class, completeness, submit gates
lib/email/              MSG-01 and MSG-02
supabase/config.toml    schemas = ["lpa"] after the owner links the CLI
supabase/migrations/    owner pull, then additive files
```

No `src/` directory. Server Components fetch data. Client Components are the command menu, the file picker, and controls React Aria must hydrate. There is no client data cache and no form library. `lib/domain` validates inputs and returns Polish errors.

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

The administrator sees the stage and the timing for a draft, and the Polish line „Szkic. Treść jest niewidoczna.” The body, the workshops, and the file open only when the stage is submitted. The admin cannot edit, accept, return, block, or set a rate. That includes an admin who is also the trainer on the report (D4). The database forbids the admin write only after cutover (D7).

Backlog months are January 2026 through the month before `first_reporting_month`, and only when registration falls in 2026. The registration month is ordinary. A 2027 registration has no 2026 months. `final_reporting_month` is ignored while it is null. If the pull shows non-null values, the owner decides before launch (OD-11).

### Files

Bucket name proposal: `lpa-workshop-files`, private. Object key: `{trainer_id}/{workshop_id}/{uuid}`. The original file name is display text only.

The browser uploads with the user JWT. A Server Action then reads the object size and the first bytes, checks PDF, JPEG, or PNG, checks the 10 MB cap, and inserts `workshop_documents`. A failed check deletes the object. Replace uploads the new object, swaps the row, then deletes the old object. The trigger `sync_workshop_confirmation_on_documents` owns `confirmation_status`. The app does not write that column. An upload that is never attached to a workshop is deleted after 24 hours (D6). That cleanup is technical and is in v1. It is not a retention policy for attached files.

Foundation workshops show no file field (FR-23).

### Mail

SMTP for Supabase Auth, from Resend's documented settings: host `smtp.resend.com`, port `465`, username `resend`, password set to an API key stored in the Supabase dashboard. Sender name and address are OD-6.

| Cron | Warsaw civil date | Action |
| --- | --- | --- |
| `0 6 * * *` UTC | Day 1 | MSG-01 for the previous month when that month is an obligation and is not backlog |
| same route | After the 5th | MSG-02 once per trainer per month when that month is late and is not backlog |

06:00 UTC is 07:00 CET and 08:00 CEST. The route computes the civil date in Europe/Warsaw, so the calendar day matches. MSG-01 copy: „Raport za {poprzedni miesiąc}. Termin: 5 {bieżący miesiąc}.” MSG-02 copy: „Raport za {miesiąc} jest spóźniony. Złożenie jest nadal możliwe.” Both include a link to that trainer's month. Neither includes a rate, a PESEL, a child identity, or another trainer's data.

MSG-01 follows the UX condition and still goes out when the report is already submitted. OD-7 can narrow that.

Idempotency uses the approved `lpa.notification_sends` table. The cron uses the service role, writes one row per send, and retries a missing late notice on later days. The owner or an admin is the named reader of that log and is responsible for noticing a missed or duplicated reminder. Vercel Cron runs in UTC. The deadline and the "day 1" / "after the 5th" tests follow the Polish calendar day (Europe/Warsaw).

### Exports and the command menu

Both files cover the selected month, including zero reports and trainers with no report. The screen filter does not narrow the file. Each button and each menu item downloads one file in one click.

Workshop columns: company name, facility, dates, model, children, hours, fee. Trainer columns: KF hours, paid-model children, licence amount, unpaid children, plus a zero row or a missing row. The fee cell is the definer result or „Kwota niedostępna”. The file has no rate column.

The command menu is a client dialog, `role="dialog"`, `aria-modal="true"`, mounted from 1024 px. A sidebar button and Ctrl/Cmd+K open it. Focus moves to the input and stays inside. Arrows move options. Enter runs the option. Esc closes and restores focus. An empty filter shows „Nic nie pasuje.” `prefers-reduced-motion` drops the animation. Items are Przegląd, Macierz, Trenerzy, Placówki, and the two exports for the `month` query already on the admin URL. The trainer shell does not mount the menu.

### Migrations without touching live data

This run does not connect to Supabase.

1. The owner installs the Supabase CLI locally and logs in. The access token stays on that machine.
2. The owner runs a schema pull limited to `lpa` and commits the SQL as the baseline migration. `supabase/config.toml` lists `schemas = ["lpa"]`.
3. The pull is a read. The owner applies an approved migration to production later. An agent does not.
4. Review the SQL before commit. It must contain `lpa` types, functions, triggers, policies, and grants. It must not contain `core` or `speakers`.
5. Storage buckets live in the `storage` schema. The bucket migration is a separate file the owner applies after accepting AD-13. It is not part of the `lpa` pull.
6. Seeds contain no people, no rates, and no copies of production rows.
7. Function bodies in the baseline become the source of truth for guards. Epics read them before hard-coding `state` or `status` strings.

`supabase db pull` is the intended command. The owner passes the schema flag the installed CLI provides for a single schema. If that flag is missing, the owner dumps schema `lpa` only, with `pg_dump --schema-only --schema=lpa`, from a machine that already has database access. This repo never stores the database URL.

### Cutover

The old application still uses schema `lpa` and will be replaced by this panel (D7, accepted 2026-12-14). Rejected: one phase that removes old policies immediately, and leaving the old policies in place forever.

Phase 1, while the old app is live, allows only backward-compatible changes: new tables, new columns that are nullable or have a default, and new policies beside the old ones. Before a unique key is added, the owner checks that existing rows do not violate it. The check records a count, not personal data.

Phase 2 is a separate migration, and only after the old app is switched off. It applies G1 and G2: remove or replace the admin write policies. C2 and C3 stay launch-blocking. Automated RLS tests must pass before production.

Until cutover, the database still allows an admin edit through the old app. "No change after submit" is fully enforced by the database only after cutover.

Checklist:

1. Agree the cutover date with the owner of the old app.
2. Apply phase 1. Confirm the old app still reads and writes.
3. Before each unique key, count violating rows. Add the key only when that count is zero.
4. Switch the old app off.
5. Apply the phase 2 migration (G1, G2).
6. Run the automated RLS tests for C2 and C3.
7. Confirm an admin, including one who is also a trainer, cannot edit or accept a report.

### Environments

| Environment | App | Database |
| --- | --- | --- |
| Local | Developer machine | A new Supabase project, or local Supabase, containing only the pulled `lpa` baseline. No production rows |
| Preview | Vercel preview | The same non-production project. Preview env vars |
| Production | Vercel production | The existing project, schema `lpa` only |

Env var names: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `EMAIL_FROM`, `CRON_SECRET`, `NEXT_PUBLIC_SITE_URL`, plus the Turnstile site key and secret. Verify those Turnstile names at implementation time. The anon key is public by Supabase design and still stays out of git because this repository is public and the project is shared. The service-role key, the Resend key, `CRON_SECRET`, and the Turnstile secret are server-only. `SUPABASE_SERVICE_ROLE_KEY` is read only by the cron route (D3).

### CI, tests, observability, backups

CI on pull requests runs typecheck, lint, and unit tests of `lib/domain`. CI has no Supabase key and does not reach the live project.

Unit tests cover month class, the one-report key, facility completeness, the three workshop models, and the submit gates. The clock is injected. Fixtures use `@example.com`. Playwright starts with E01 and E03, after a UI exists. RLS tests start after the baseline SQL is in the repo, and they run on local Supabase.

Production logs are Vercel runtime logs and the Supabase logs for this project. There is no extra APM vendor in v1. The cron log line is counts and a month, not a recipient list.

Backups stay with the existing Supabase project. The owner confirms that database backups and Storage objects are both covered (OD-12). A restore of that project restores `core` and `speakers` too. The app has no backup job and commits no dump.

### Data protection

| Topic | v1 rule |
| --- | --- |
| Controller | Kamiński Foundation. SellGenius builds the panel |
| Processors | Supabase, Vercel, Resend |
| Trainer account | Email, password hash inside Supabase Auth |
| Company profile | Company name, NIP, one address line. No PESEL |
| Facility | Name, kind, city, postal code, street, one contact name, one phone, one email, notes |
| Workshop | Counts, dates, model. Child count only |
| File | May contain personal data the app cannot redact. The upload hint says the file must not contain a child's identity. See OD-13 |
| Transport | HTTPS on Vercel and Supabase |
| Access | RLS plus the admin draft rule in AD-11 |
| Erasure | D6, accepted 2026-12-14. No automatic deletion of personal data in v1. Files stay in the private bucket. The data model must support erasing one person. The repo documents a manual on-request procedure. The retention period is a question for the Foundation. Automatic deletion is added after that answer. Unattached uploads are deleted after 24 hours. Rejected: automatic deletion after a fixed period from launch |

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
| Month class and submit gates | Accepted in AD-10 | E03, E04 | `lib/domain` when the app exists |
| Export columns | Accepted in AD-14 | E06 | export route handlers when the app exists |
| Mail copy | Accepted UX strings | E05 | [EXPERIENCE.md](../ux-system-panel-lpa-v1/EXPERIENCE.md) Messages |
| Visual tokens | Accepted UX | all | [DESIGN.md](../ux-system-panel-lpa-v1/DESIGN.md) |

## Capability map

| Epic | Capability | Module | Governing ADs |
| --- | --- | --- | --- |
| E01 | Account and company profile | `app/signup`, `app/company`, Auth SMTP | AD-5, AD-6, AD-9, AD-18 |
| E02 | Facilities | `app/facilities` | AD-6, AD-8, AD-10 |
| E03 | Month report and workshops | `app/months`, Storage | AD-7, AD-10, AD-12, AD-13 |
| E04 | Timing and backlog | `lib/domain` | AD-10, AD-20 |
| E05 | Reminder and late notice | `app/api/cron/notices` | AD-5, AD-17 |
| E06 | Admin matrix, read-only report, exports, command menu | `app/admin`, export routes | AD-11, AD-14, AD-15, AD-16 |

## Explicitly deferred decisions

| Item | Owner | Revisit when |
| --- | --- | --- |
| Literal `status` and `state` strings, if the baseline already constrains them | E03 | The baseline SQL is in the repo |
| Playwright journeys | E01, E03 | Those screens exist |
| RLS test suite on local Supabase | E01 | The baseline SQL is in the repo |
| Indexes | E06 | The trainer-list size is known, or a query is slow |
| In-app erasure and retention period | Owner, with legal advice | A privacy process is requested |
| Settlement, contracts, corrections, account block, rate screen | Later product decision | The matching BR-OD returns to scope |
| GetResponse | Out of v1 | A later mail decision |
| Extra APM vendor | Out of v1 | Vercel and Supabase logs are not enough |

## Conflicts

These are disagreements among the PRD, the UX spec, and the live schema. The schema map holds the row-level detail.

| # | Conflict | Recommendation |
| --- | --- | --- |
| C1 | FR-28 says the panel calculates children × rate. UX A11 shows „Kwota niedostępna” and does not block submit. OQ-8 leaves the rate source to architecture. `agreement_rates.rate_grosz` already exists, and `agreement_rates_select_authenticated` lets every signed-in user read it | D5, accepted 2026-12-14. Draft amounts are live. Submit freezes the amount and the rate-row reference. Dated rows (`valid_from`) keep history, so a past export matches. The client never selects `agreement_rates`. Dividing the amount by the child count still reveals the rate. That is a requirement (CAP-4), not a gap. The rate stays out of the repo and off the admin screen |
| C2 | FR-12, FR-13, and FR-45 forbid accept, return, and edit. `monthly_reports_all_admin` is `ALL`. `workshops_update_admin` and `facilities_update_admin` allow admin writes. `item_reviews_insert_admin` allows an accept-style row | Launch-blocking. G1 and G2 are phase 2, after cutover (D7). Automated RLS tests must pass before production. Until cutover the old app can still write |
| C3 | INV-7 hides draft content. Admin `SELECT` policies on `workshops` and `workshop_documents` are not limited to submitted reports | Launch-blocking. The policy change that hides draft workshop rows and files must have automated RLS tests before production |
| C4 | BR-OD08 and BR-OD03 keep contracts and the rate screen out of v1. `agreements`, `agreement_rates`, `settlement_items`, `settlement_item_versions`, `item_reviews`, `corrections`, `export_batches`, and `export_batch_items` are already in `lpa` | v1 neither reads nor writes them, except the definer in AD-12. No `DROP TABLE` |
| C5 | The PRD exports are two generated workbooks. `export_batches` stores settlement totals and a stored file key | v1 streams workbooks and does not insert `export_batches` |
| C6 | FR-01 activates the account at signup. The enum includes `pending` and `inactive`. A confirmation link can block the session if Supabase "Confirm email" is on | D1, accepted 2026-12-14. Confirm email is on, and it blocks the first login. OD-2 is superseded 2026-12-14 (step 04). OD-4 still covers the trainer row: if the trigger leaves it `pending`, a follow-up migration sets `active` on insert |
| C7 | FR-03 limits the profile to company name, NIP, and address. `trainers` has `first_name`, `last_name`, `phone`, and `billing`, and lacks company columns | Add three company columns. Do not collect the personal columns. Do not read or write `billing` in v1 |
| C8 | FR-68 requires a postal code. `facilities` has no postal-code column | Add `facilities.postal_code` |
| C9 | The three workshop models need a paid/unpaid flag. `workshop_organizer` has `own` and `foundation` only. `own_compensation` is unconstrained text | Add `workshops.own_pricing`. Leave `own_compensation` unread |
| C10 | D-UX-4 allows one file. The snapshot shows no unique key on `workshop_documents.workshop_id` | Add that unique index if the pull confirms it is absent |
| C11 | The command menu is in the UX delta and was not in the merged PRD | It is in v1 by owner decision 2026-12-13. It adds no table |
| C12 | Project persistent facts ask for Polish planning docs. This task asks for English | This folder is English. Polish UI quotes stay Polish |

## Owner decisions (answers recorded 2026-12-14)

**Status:** Preliminary — owner answers recorded 2026-12-14, under re-review in step 04, except where a row below says superseded. The answers stay as inputs. OD-5 includes OD-10 and the AD-12 definer. OD-2 is superseded 2026-12-14 (step 04, D1).

| ID | Decision | Accepted |
| --- | --- | --- |
| OD-1 | How the panel is embedded. AD-16 | Subdomain `panel.kaminskifoundation.life` |
| OD-2 | Does the confirmation email block login? C6 | Superseded 2026-12-14 (step 04, D1). Recorded answer: the session starts immediately, and Resend still sends the Auth confirmation mail. Replacement: "Confirm email" is on, and the first login waits for the link |
| OD-3 | Recovery-link lifetime | 1 hour, set in Supabase Auth, not in git |
| OD-4 | Signup trigger outcome. AD-9 | The owner reads `handle_new_lpa_user` in the pull. If it leaves the trainer `pending`, a follow-up migration sets `active` on insert |
| OD-5 | Additive database changes. AD-8, AD-11, AD-12, AD-13 | The gap list in the schema map: company columns, postal code, `own_pricing`, unique keys, `notification_sends`, private bucket, draft-hide and admin-read policies, rate `SELECT` removed from trainers, licence definer |
| OD-6 | Sender domain and DNS | A sending subdomain of the Foundation site in Resend. A role address on that subdomain, on the pattern `panel@updates.example.com`. The MX and TXT records Resend displays. The Auth site URL is the panel origin |
| OD-7 | MSG-01 when the report is already submitted | Send it. The UX condition is "not backlog", and the sentence is a deadline reminder |
| OD-8 | Shared production project. AD-18, AD-19 | Keep `lpa` on the current project. Point local and preview at a separate empty project. Exposure is settled: panel keys reach `lpa` only (AD-19, step 04). The "confirm exposure" question is superseded 2026-12-14 (step 04) |
| OD-9 | Scheduler. AD-17 | Vercel Cron, daily, `CRON_SECRET` on the route |
| OD-10 | Admin write policies. C2 | Replace admin `ALL` / update policies on reports, workshops, and facilities with select policies, and stop client inserts into `item_reviews`. Timing is superseded 2026-12-14 (step 04, D7): G1 and G2 run in phase 2, after the old app is off |
| OD-11 | `final_reporting_month` | Ignore nulls. If any row is non-null, the owner says whether that month ends the obligation |
| OD-12 | Backups | The owner confirms database and Storage backups on the existing project before production |
| OD-13 | Files and erasure | Upload hint forbids a child's identity in the file. D6 (accepted 2026-12-14) keeps erasure manual, requires a data model that can erase one person, documents that procedure, and deletes unattached uploads after 24 hours. The retention period is still a Foundation question |
| OD-14 | ExcelJS age. AD-14 | ExcelJS 4.4.0 on the server if it loads on Node 22 |

## Owner action items

- Pull schema `lpa` and record the guard values for `workshops.state` and `monthly_reports.status`.
- From that pull, record whether `billing` already holds company fields, without pasting values into git. The default remains: do not touch `billing`.
- From that pull, read `handle_new_lpa_user`. If it leaves the trainer `pending`, a follow-up migration sets `active` on insert (OD-4).
- Create the Resend sending subdomain and publish the DNS records Resend shows (OD-6).
- Point `panel.kaminskifoundation.life` at Vercel (OD-1).
- Create a separate empty Supabase project for local and preview (OD-8).
- Confirm database and Storage backups on the existing project (OD-12).
- Set the recovery link lifetime to 1 hour in Supabase Auth (OD-3).
- Turn Supabase Auth "Confirm email" on (D1).
- Set up Cloudflare Turnstile on signup (D1).
- Ask the Foundation for the retention period (D6). Automatic deletion waits for that answer.
- Agree a cutover date with the old app (D7). Phase 2 (G1, G2) runs only after that app is off.

## Open questions

| Question | Who answers | Needed by | Status |
| --- | --- | --- | --- |
| Foundation trainer list for OKR-1 | Owner, outside the repo | Measurement only. BR-OD09 | Open |
| Where server code may use the service-role key | Step 04 | AD-6, G12 | Answered 2026-12-14 (step 04, D3). Cron route only |
| Which home a user with both `trainer` and `admin` sees | Step 04 | E01, E06 | Answered 2026-12-14 (step 04, D4). A role switcher |
| Retention, deletion, and data-subject requests | Owner and the Foundation | Personal data and lifecycle | v1 process answered by D6. The retention period is still open, for the Foundation |
| Who maintains the rate over time, what a mid-year change does, and how a past month's export is reproduced | Step 04 | C1, AD-12 | Answered 2026-12-14 (step 04, D5). Dated rows and a frozen amount |
| How production, preview, and the repo stay in step while the owner applies schema changes by hand | Remaining step 04 (infrastructure) | AD-8, OD-8 | Open |

## Assumptions

- A-1. The owner snapshot lists columns, enums, function names, triggers, and policies. It does not list function bodies, check constraints, unique indexes, or buckets.
- A-2. `trainers.billing` is out of the v1 profile. The app does not read or write it.
- A-3. `handle_new_lpa_user` runs when an Auth user is created. Its body is unverified.
- A-4. A month `date` is the first civil day of that month.
- A-5. `archived_at is null` means a facility is visible. v1 does not set `archived_at`.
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
