---
title: "E01 account and company profile"
template: arch-epic
status: draft
created: 2026-12-14
updated: 2026-12-14
sources:
  - ../epic-konto-i-profil-trenera.md
  - ../../../initiative-panel-lpa-v1.md
  - ../../../prd-panel-lpa-v1/prd-panel-lpa-v1.md
  - ../../../architecture-panel-lpa-v1/architecture-panel-lpa-v1.md
  - ../../../architecture-panel-lpa-v1/schema-map-panel-lpa-v1.md
  - ../../../ux-system-panel-lpa-v1/EXPERIENCE.md
  - ../../../ux-system-panel-lpa-v1/DESIGN.md
companions: []
---

# E01 account and company profile

Epic technical design for [Konto i profil trenera](../epic-konto-i-profil-trenera.md). Parent spine: [Architecture spine — Panel LPA v1](../../../architecture-panel-lpa-v1/architecture-panel-lpa-v1.md) and [Schema map — Panel LPA v1](../../../architecture-panel-lpa-v1/schema-map-panel-lpa-v1.md). Local decisions start at AD-21. AD-1 through AD-20 stay in the spine.

Owner decisions W1–W4 and UX decisions S1–S4 are accepted 2026-12-14. The grounding checkpoint is satisfied on `integration/panel-v1`: production schema `lpa` baseline is in `supabase/migrations/20251214060000_lpa_baseline.sql`. This file does not change `handle_new_lpa_user` in phase 1 (V-05).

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

The epic ticket is [Konto i profil trenera](../epic-konto-i-profil-trenera.md). The product contract is the PRD [Panel LPA v1](../../../prd-panel-lpa-v1/prd-panel-lpa-v1.md). Screens are [EXPERIENCE.md](../../../ux-system-panel-lpa-v1/EXPERIENCE.md) and [DESIGN.md](../../../ux-system-panel-lpa-v1/DESIGN.md).

This epic owns account and company profile (CAP-1) and moves OKR-1. OKR-1 has no numeric Passable band and no numeric Good band. This epic adds no latency budget and no signup-count threshold.

Driving requirements: email link is the first login (FR-01), later login (FR-02), company profile (FR-03), PESEL rejection (FR-04, NFR-02, no PESEL (INV-1)), open signup without a certificate (FR-58), keyboard signup (NFR-05), a session before trainer data (NFR-07), and trainer isolation (NFR-04).

Binding parent decisions, read-only:

| ID | Short title | What E01 inherits |
| --- | --- | --- |
| AD-5 | Resend for every panel email | Confirmation and recovery use Resend SMTP |
| AD-6 | User JWT and RLS | The service-role client stays out of this epic |
| AD-8 | Additive migrations | Phase 1 adds columns and a new trigger only |
| AD-9, D1, D4 | Public trainer signup | Confirm email is on. Roles come from `lpa.user_roles` |
| AD-16, D12 | Subdomain embed | Host-only cookie. Test hostname until cutover |
| AD-18, D9, D15 | Environments | Production keys stay in Production. Preview uses the shared free project |
| AD-19 | Schema isolation | The panel client uses schema `lpa` only |
| AD-20 | Calendar and identifiers | A month is a `date` on day 1. New keys are UUIDs |
| D14, V-08 | Sentry | EU region. Scrub email, street, phone, NIP, form body, and rate |
| V-05 | Signup trigger | Phase 1 sends `signup_source = 'lpa_panel'` and leaves the trigger body unchanged |
| OD-3 | Recovery lifetime | Confirmation and recovery both last 1 hour (AD-21) |
| OD-4 | Active on insert | A follow-up may set `active` without editing `handle_new_lpa_user` |
| OD-6 | Auth site URL | Redirects use the panel origin |

The approved slice is two journeys. Journey 1: register, „Sprawdź skrzynkę“, the email link, `/company`, optional save. Journey 2: sign in, password recovery, and the role switcher. The first production ship of journey 1 includes Turnstile, the host placeholder `panel.<foundation-domain>`, and Sentry in the EU. Until cutover the running host is the test hostname (AD-16).

## Codebase grounding

The repository has no application code and no `supabase/migrations`. The 2026-12-13 snapshot names columns, enums, triggers, and policies. It does not include function bodies. A read-only count on 2026-12-14 found 18 `lpa.trainers` rows. Each row has an Auth user, a password, a confirmed email, a previous sign-in, `activation_status` `active`, and role `trainer`. One of those accounts also holds `admin`. This epic does not change those passwords and does not send those people a confirmation mail.

Objects this epic extends, once the pull is in the repo:

| Object | Snapshot fact | E01 use |
| --- | --- | --- |
| `handle_new_lpa_user` | Auth insert trigger. Body unverified (A-3) | Phase 1 leaves the body unchanged |
| `sync_trainer_email_from_auth` | Fills `trainers.email` | The profile form does not edit email |
| `trainers_guard_profile_only` | Runs before update | Same migration extends the allow-list |
| `lpa.trainers.id` | Same UUID as `auth.users.id` | Profile updates that row |
| `lpa.user_roles` | Primary key `(user_id, role)` | Switcher and routes read this table |
| `activation_status` | `pending`, `active`, `inactive` | v1 writes `active` only |

Tests already named by the spine for this epic: pgTAP, including a signup with no `signup_source`; integration under the user JWT; end-to-end signup, existing-trainer login, password reset, and the dual-role switcher. Addresses in fixtures use `@example.com`.

## Story seam contracts

No `contract.yaml`. Later epics consume the confirmed trainer row and the session. The action result shape is the spine shape: success, field errors, or a form error. User-facing messages are Polish.

| Contract | Caller | Result |
| --- | --- | --- |
| `signUp` | Signup action | Always the check-mail screen. Auth data includes `signup_source = 'lpa_panel'` and the Turnstile token |
| Resend confirmation | Check-mail screen and the expired-link screen | Same check-mail screen. No account-existence error |
| Confirm callback | Email link | Valid code: session, then redirect to `/company`. See the link states below |
| `signIn` | Login action | Trainer or dual-role: `/months`. Admin-only: `/admin`. E05 AD-72: a same-origin relative return path from a mail URL replaces that home. A SCR-01 login keeps W2 |
| Profile save | Company form | Update of the caller row. Partial fields allowed |
| Recovery request | Forgot-password action | One sentence whether or not the account exists (UJ-7) |
| Recovery update | New-password action | Matching passwords of at least 8 characters, then `/months` |
| Role switch | Rail or header control | Navigation to `/months` or `/admin`. No new session and no cookie |

Profile DTO, camelCase in TypeScript and `snake_case` in the database:

| Field | Column | Rule |
| --- | --- | --- |
| `companyName` | `company_name` | Text or empty |
| `companyTaxId` | `company_tax_id` | Empty, or 10 digits after stripping spaces and dashes |
| `companyAddress` | `company_address` | One line, or empty |

Signup collects email and password only (S4, 2026-12-14). The password label contains „co najmniej 8 znaków” before the person types, on signup and on the new-password screen (S2). Editorial alignment 2026-12-14 04:38 Europe/Warsaw: the epic UX wording wins over the earlier „minimum 8 znaków”.

Check-mail screen (S1, 2026-12-14) shows the typed address, resend, „Użyj innego adresu“, „Zaloguj się“, and „Nie pamiętam hasła“. A login attempt before confirmation uses the same message as a wrong email or password.

NIP field error, when the value is non-empty and is not 10 digits: „NIP ma 10 cyfr.“ That sentence does not contain „PESEL“. A rejected digit sequence on any of the three fields uses „To pole nie przyjmuje tego ciągu cyfr.” That sentence does not contain „PESEL”. Editorial alignment 2026-12-14 04:38 Europe/Warsaw: the epic UX wording wins over the earlier „To pole ma niedozwolony ciąg cyfr.”

Confirmation and recovery templates are short HTML the owner pastes into Supabase Auth (S3). Each template contains the Foundation name as text, one sentence, and one button. The button uses the panel tokens from DESIGN.md (`#FFD803` on `#081A33`). A template contains no image, no password, and no report data.

## Data schema and migrations

```mermaid
erDiagram
  AUTH_USER ||--o| trainers : "id"
  AUTH_USER ||--o{ user_roles : "holds"
  trainers {
    uuid id
    text company_name
    text company_tax_id
    text company_address
    date first_reporting_month
  }
```

Phase 1 migration, one file, after the owner baseline:

1. Add nullable `text` columns `company_name`, `company_tax_id`, and `company_address` (G9).
2. Extend `trainers_guard_profile_only` in that same file. The allow-list gains those three columns. The guard still refuses changes to `billing`, `activation_status`, `certification_verified`, `first_reporting_month`, and `email`.
3. Add `lpa.profile_text_rejects_pesel(value text)` and a `CHECK` on each new column. Null and empty pass. A value fails when it contains 11 digits whose last digit equals the PESEL check digit. Weights on the first 10 digits are 1, 3, 7, 9, 1, 3, 7, 9, 1, 3. The check digit is `(10 - (weighted sum mod 10)) mod 10`. The domain function uses the same weights. pgTAP and a unit test both call that rule.
4. Add trigger `trainers_set_signup_defaults`, `AFTER INSERT` on `lpa.trainers`, function `lpa.set_trainer_signup_defaults()`. The function updates the new row only when a change is required, so it does not loop. It sets `activation_status` to `active` when the inserted value is `pending`. It sets `first_reporting_month` to the Europe/Warsaw month of `created_at`, as a `date` on day 1, only when the column is null. It does not overwrite a non-null month.

`handle_new_lpa_user` stays byte-for-byte unchanged in this migration (V-05). Phase 2, after the old app is off, is the spine's later change: create a trainer only when `signup_source = 'lpa_panel'`. This epic does not apply phase 2.

Rollback of this file drops the new trigger, the check, the function, and the three columns. It does not drop `lpa.trainers` and it does not edit `handle_new_lpa_user`. Existing rows gain null company columns. The 18 current trainers stay confirmed and `active`.

The profile action updates the caller's row under the user JWT. A second save overwrites the submitted fields. An empty NIP clears `company_tax_id` and skips the 10-digit check. The action does not write `first_reporting_month`.

RLS stays owner-select for the trainer and admin-select for the administrator. This epic adds no admin `UPDATE` policy on `lpa.trainers`. Public signup cannot insert `lpa.user_roles`. The existing trigger inserts `trainer`.

pgTAP for this migration: another trainer cannot read the row; an anonymous caller cannot read the row; the trainer can update the three company columns; the trainer cannot update the refused columns; a PESEL-shaped value fails the check; a null `first_reporting_month` becomes the Warsaw month; a non-null month stays; phase 1 still creates a trainer when `signup_source` is absent.

## Component and state flows

Routes stay the spine list: `/signup`, `/login`, `/forgot-password`, `/reset-password`, `/company`, `/months`, `/admin`. The confirm handler is `/auth/confirm`. `proxy.ts` redirects from the session cookie only. Each action checks the session again. Redirect targets are the panel origin (OD-6). The cookie is host-only (AD-16).

Public gate routes `/login`, `/signup`, and `/forgot-password` render in `app/(auth-full)/` with UI in `lib/ui/components/ui/` (owner decision 2026-12-16). `/reset-password` stays on `app/(auth)/` for SCR-12 and SCR-13. Server Actions and shared Turnstile or check-mail widgets remain in `features/account/`.

```mermaid
stateDiagram-v2
  [*] --> Signup
  Signup --> CheckMail: any signup result
  CheckMail --> CheckMail: resend
  CheckMail --> Signup: use another address
  CheckMail --> Confirm: email link
  Confirm --> Company: valid code
  Confirm --> Login: spent or expired code
  Login --> Months: trainer or dual-role
  Login --> Admin: admin-only
  Company --> Months: save or leave blank
  Login --> Forgot
  Forgot --> Reset: recovery link
  Reset --> Months: new password saved
```

GoTrue returns `otp_expired` for a spent confirmation link and for an expired or invalid one. The confirm route cannot split those cases. A valid code starts the session and redirects to `/company`. `otp_expired` opens `/login` with a success line and a control that sends a new confirmation mail. That send then shows „Sprawdź skrzynkę“ and does not say whether the address exists.

A later login, including the 18 existing trainers and a login after password reset, does not open `/company` only because the profile is blank. A blank profile stays allowed and blocks nothing.

The dual-role control is visible only when the account holds both roles. On a desktop rail it sits at the bottom of the rail. Below 640 px it sits in the header. When the admin rail is collapsed it sits in the header. It links to `/months` („Mój raport“) or `/admin` („Administracja“). The panel stores no last-used-role cookie. A dual-role login opens `/months`.

```mermaid
sequenceDiagram
  participant Browser
  participant Action as Signup action
  participant Auth as Supabase Auth
  participant Trigger as handle_new_lpa_user
  Browser->>Action: email, password, Turnstile token
  Action->>Auth: signUp with token and signup_source
  Auth->>Auth: captcha check
  Auth->>Trigger: insert auth.users
  Trigger->>Trigger: insert trainers and trainer role
  Action-->>Browser: Sprawdź skrzynkę
```

The signup action does not call siteverify. Auth captcha is the check. A Turnstile token is single-use, so a second siteverify call would spend it. The Turnstile secret stays in the Auth captcha settings.

Password recovery keeps the old password until the new password is stored (UJ-7). The new password is at least 8 characters and has no character-class rule. Existing password hashes stay valid.

## AI and probabilistic boundaries

<!-- settled out: E01 adds no LLM, RAG, agent loop, or other probabilistic component. The spine records the same limit for Panel LPA v1. -->

## Invariants and decisions

OKR-1 has no numeric band. None of these rules invents one. Each rule was checked against no PESEL (INV-1). A conflict with a parent decision is listed under spine impact.

### AD-21 — Confirmation link lifetime

- **Status:** Accepted by the owner 2026-12-14. Supersedes the same-day 24-hour value
- **Binds:** E01
- **Prevents:** an unrecorded confirmation lifetime and a second expiry clock
- **Rule:** The owner sets `auth.email.otp_expiry` to 3600 seconds in production and in Preview. That one value is the lifetime of the confirmation link and of the recovery link.
- **Why:** GoTrue has one email OTP expiry for both links. The owner chose 1 hour for both. That matches OD-3.
- **Superseded 2026-12-14:** the earlier W1 rule that set `otp_expiry` to 86400 seconds so the confirmation link would last 24 hours. A separate 1-hour recovery value is not available, so the owner kept the shared lifetime at 1 hour.

### AD-22 — Confirm callback is the first login

- **Status:** Accepted by the owner 2026-12-14 (W2). FR-01 matches this rule
- **Binds:** E01
- **Prevents:** a second password step on the confirmation link, and a blank-profile gate
- **Rule:** The confirm callback exchanges the code for a session. The callback redirects that session to `/company`. A later trainer login opens `/months`. An admin-only login opens `/admin`. A blank company profile stays allowed.
- **Why:** FR-01. The password is already set on the signup form. The 18 existing trainers are already confirmed.

### AD-23 — NIP shape

- **Status:** Accepted by the owner 2026-12-14 (W3)
- **Binds:** E01
- **Prevents:** a NIP checksum and a unique index on `company_tax_id`
- **Rule:** The domain strips spaces and dashes from a NIP. A non-empty NIP must be 10 digits. An empty NIP is valid. The database adds no unique constraint and no checksum.
- **Why:** UX A6 and schema-map FR-03. The account key is the Auth email. Two trainers may share a firm.

### AD-24 — Dual-role home

- **Status:** Accepted by the owner 2026-12-14 (W4)
- **Binds:** E01, E06
- **Prevents:** a last-used-role cookie and a JWT role claim
- **Rule:** A dual-role login opens `/months`. The switcher navigates to `/admin`. Each request reads roles from `lpa.user_roles`. The panel stores no last-used-role cookie. Amended 2026-12-16 by AD-97: trainer and dual-role home is `/pulpit`. `/months` stays the Moje warsztaty URL. See [architecture-panel-lpa-v2-delta.md](../../../architecture-panel-lpa-v1/architecture-panel-lpa-v2-delta.md).
- **Why:** D4. „Mój raport“ is the landing shell. The cookie is not a role.

### AD-25 — Signup non-disclosure

- **Status:** Accepted 2026-12-14 (S1). Overrides the taken-email field error
- **Binds:** E01
- **Prevents:** an „e-mail zajęty“ error and a different error before confirmation
- **Rule:** Signup ends on „Sprawdź skrzynkę“ for every result, including a known address. A login before confirmation shows the same message as a wrong password. Resend keeps that same screen.
- **Why:** S1. The screen still shows the typed address and the login and recovery links.

### AD-26 — Password minimum

- **Status:** Accepted 2026-12-14 (S2)
- **Binds:** E01
- **Prevents:** a character-class rule and a silent rejection of a short new password
- **Rule:** Auth requires a new password of at least 8 characters in production and in Preview. The password label states „co najmniej 8 znaków” before typing. Existing password hashes stay valid. Editorial alignment 2026-12-14 04:38 Europe/Warsaw: epic UX wording.
- **Why:** S2. The Auth setting is the enforcement. The label is the warning.

### AD-27 — Auth email templates

- **Status:** Accepted 2026-12-14 (S3)
- **Binds:** E01
- **Prevents:** a password or a report fact inside an Auth template
- **Rule:** The owner pastes the confirmation template and the recovery template into Auth for production and for Preview. Each template is short HTML with a text wordmark, one sentence, and one button. A template contains no password and no report data.
- **Why:** S3. The button uses the panel colour tokens. There is no image logo.

### AD-28 — Signup fields

- **Status:** Accepted 2026-12-14 (S4)
- **Binds:** E01
- **Prevents:** a privacy checkbox and a consent control on signup
- **Rule:** The signup form collects email and password only. The form shows no privacy notice and no consent checkbox.
- **Why:** S4. Certificate, company fields, and PESEL stay off this form.

### AD-29 — Profile save and digit checks

- **Status:** Settled 2026-12-14
- **Binds:** E01
- **Prevents:** a stored PESEL and a NIP error that names PESEL
- **Rule:** The profile action saves a partial update. The domain checks NIP only when the field is non-empty. A bad NIP returns „NIP ma 10 cyfr.” A PESEL check-digit match returns „To pole nie przyjmuje tego ciągu cyfr.” That sentence does not contain „PESEL”. Editorial alignment 2026-12-14 04:38 Europe/Warsaw: epic UX wording.
- **Why:** INV-1 and FR-04. The shared weights are in the migration section.

### AD-30 — Spent or expired confirmation link

- **Status:** Settled 2026-12-14
- **Binds:** E01
- **Prevents:** a raw Auth error page for a bad confirmation link
- **Rule:** A valid confirm code redirects to `/company`. `otp_expired` opens the login screen with a success line and a new-mail control. GoTrue uses that one code for a spent link and for an expired link.
- **Why:** The owner asked for two outcomes. The Auth error does not distinguish them.

### AD-31 — Switcher placement

- **Status:** Settled 2026-12-14
- **Binds:** E01
- **Prevents:** a second switcher in the page body
- **Rule:** The dual-role switcher sits at the bottom of the desktop rail. Below 640 px the switcher sits in the header. A collapsed admin rail shows the switcher in the header.
- **Why:** One control, two shells. Placement is shared by the trainer rail and the admin rail.

### AD-32 — Signup defaults trigger

- **Status:** Settled 2026-12-14. Keeps V-05 and OD-4
- **Binds:** E01, E04
- **Prevents:** an edit of `handle_new_lpa_user` in phase 1, and an app write to `first_reporting_month`
- **Rule:** Phase 1 leaves `handle_new_lpa_user` unchanged. `trainers_set_signup_defaults` sets `active` when the insert left `pending`. It sets `first_reporting_month` from the Warsaw month of `created_at` only when the column is null.
- **Why:** The profile guard refuses that column. E04 reads it as the registration month (FR-33).

### AD-33 — Company columns

- **Status:** Settled 2026-12-14 (G9)
- **Binds:** E01
- **Prevents:** a profile save that the old guard rejects, and a write to `billing`
- **Rule:** One migration adds the three nullable company columns and extends `trainers_guard_profile_only`. The guard still refuses `billing`, `activation_status`, `certification_verified`, `first_reporting_month`, and `email`.
- **Why:** C7. The old application must keep updating the rows it already updates.

### AD-34 — Turnstile at Auth

- **Status:** Settled 2026-12-14. Implements D1
- **Binds:** E01
- **Prevents:** a signup that skips Turnstile through the anon key, and a second siteverify call
- **Rule:** Supabase Auth captcha checks the Turnstile token before it creates the user. The signup action passes the token to `signUp`. The action does not call siteverify.
- **Why:** The anon key is public. A token is single-use. The secret stays in the Auth captcha settings.

### AD-35 — Profile RLS

- **Status:** Settled 2026-12-14
- **Binds:** E01
- **Prevents:** an admin profile write in this epic, and a trainer read of another trainer
- **Rule:** A trainer selects and updates only the own profile row. An admin selects trainer rows. E01 adds no admin update policy on `lpa.trainers`.
- **Why:** NFR-04 and AD-6. The admin profile screen is E06.

### AD-36 — Session and redirects

- **Status:** Settled 2026-12-14. Implements AD-16 and the `@supabase/ssr` pin
- **Binds:** E01
- **Prevents:** a parent-domain cookie and a business rule inside `proxy.ts`
- **Rule:** `@supabase/ssr` stores the session in a host-only cookie. `proxy.ts` performs the optimistic redirect only. Each action checks the session again. Redirects stay on the panel origin.
- **Why:** AD-16 and OD-6. The WordPress host must not receive the cookie.

### AD-37 — Sentry scrub

- **Status:** Settled 2026-12-14. Implements D14 and V-08
- **Binds:** E01
- **Prevents:** an email, a street, a phone, a NIP, a form body, or a rate in a Sentry event
- **Rule:** The first production deploy sends errors to Sentry in the EU region. The client scrubs email, street address, phone, NIP, form body, and rate before send. The package pin is chosen at implementation.
- **Why:** D14. The spine stack table has no Sentry version row yet.

## Stack

Inherited pins stay in the spine table. Re-check them at implementation. This epic adds these requirements:

| Name | Version | Note |
| --- | --- | --- |
| `@supabase/ssr` | 0.12.7 | Inherited. Session cookie |
| `@supabase/supabase-js` | 2.114.x | Inherited peer |
| Zod | Pin at implementation | Signup and profile inputs |
| `@sentry/nextjs` | Pin at implementation | EU project. AD-37 |
| Turnstile | Auth captcha, no npm verifier | Secret in the Auth dashboard |

Local and CI Auth config uses `auth.email.otp_expiry` of 3600 and a minimum password length of 8, so ephemeral Supabase matches production. The spine's quality gates cover this epic. No new gate is added.

## Spine impact and deferred

The parent spine needs these amendments. This epic does not edit that file.

| Drift | Where | Resolution in this epic |
| --- | --- | --- |
| Taken email routes the person to login | Existing data | S1 and AD-25: signup stays on „Sprawdź skrzynkę“ |
| Next screen after confirm, without the later-login rule | Auth flow table | AD-22 |
| C6 still says FR-01 activates the account at signup | Conflicts | D1 and the updated FR-01 |
| Auth table omits the phase on the signup trigger | Auth flow table | AD-9 and AD-32. The trigger body stays |
| No Sentry version row | Stack table | AD-37 pins the package at implementation |
| SCR-02 says „e-mail zajęty“ | EXPERIENCE.md | S1 overrides that error. UX may edit the screen in parallel |
| Epic Done when omits returning login, recovery, and the switcher | Epic ticket | This design covers FR-02, UJ-7, D4, and S2 |

Contract index: no new row. G9 and the session are the seam.

Deferred to `bmad-build`: route matchers, component files, the Sentry version pin, Playwright steps, and any Polish sentence EXPERIENCE.md replaces except „NIP ma 10 cyfr.” and „To pole nie przyjmuje tego ciągu cyfr.” Editorial alignment 2026-12-14 04:38 Europe/Warsaw: those two sentences are the epic UX wording.

## Open questions

| Question | Who answers | Needed by |
| --- | --- | --- |
| Owner baseline pull of schema `lpa`, including the body of `handle_new_lpa_user` | Owner | **Resolved** on `integration/panel-v1` via `20251214060000_lpa_baseline.sql` |
| If any existing trainer has a null `first_reporting_month`, which backfill rule applies | Owner, after the pull reports a count and no row contents | E04 obligation window. New rows are already covered by AD-32 |
