---
title: "E02 trainer facilities"
template: arch-epic
status: draft
created: 2026-12-14
updated: 2026-12-14
sources:
  - ../epic-placowki-trenera.md
  - ../../../initiative-panel-lpa-v1.md
  - ../../../prd-panel-lpa-v1/prd-panel-lpa-v1.md
  - ../../../architecture-panel-lpa-v1/architecture-panel-lpa-v1.md
  - ../../../architecture-panel-lpa-v1/schema-map-panel-lpa-v1.md
  - ../../../ux-system-panel-lpa-v1/EXPERIENCE.md
  - ../../../ux-system-panel-lpa-v1/DESIGN.md
  - ../ux-epic-placowki-trenera/EXPERIENCE.md
companions: []
---

# E02 trainer facilities

Epic technical design for [Placówki trenera](../epic-placowki-trenera.md). Parent spine: [Architecture spine — Panel LPA v1](../../../architecture-panel-lpa-v1/architecture-panel-lpa-v1.md) and [Schema map — Panel LPA v1](../../../architecture-panel-lpa-v1/schema-map-panel-lpa-v1.md). Local decisions are AD-38 through AD-44. AD-1 through AD-37 stay where they are. AD-45 through AD-49 stay reserved. E03 starts at AD-50.

The owner accepted this pack on 2026-12-14 04:48 Europe/Warsaw. This file stays draft until the owner commits the `lpa` baseline pull. Kind codes, `kind` nullability, the body of `facilities_guard_owner`, and the violating-row count come from that pull. This file does not guess them.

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

The epic ticket is [Placówki trenera](../epic-placowki-trenera.md). The product contract is the PRD [Panel LPA v1](../../../prd-panel-lpa-v1/prd-panel-lpa-v1.md). Screens are the epic [EXPERIENCE.md](../ux-epic-placowki-trenera/EXPERIENCE.md). Tokens stay in the parent [DESIGN.md](../../../ux-system-panel-lpa-v1/DESIGN.md).

This epic owns trainer facilities (CAP-2) and moves OKR-1. OKR-1 has no numeric Passable band and no numeric Good band. This epic adds no latency budget and no facility-count threshold.

Driving requirements: save the facility fields (FR-05), two kind labels (FR-06), completeness (FR-07), mark gaps (FR-08), the submit block that E03 tests (FR-09, INV-4), trainer isolation (FR-10, NFR-04, INV-3), optional street, contact person, second contact, and note (FR-57), postal code (FR-68), the admin list (FR-70), no facility account (FR-71), one email (FR-72, NFR-03), no stored PESEL (INV-1), and a session before the data (NFR-07).

Binding parent decisions, read-only:

| ID | Short title | What E02 inherits |
| --- | --- | --- |
| AD-6 | User JWT and RLS | The service-role client stays out of this epic |
| AD-8 | Additive migrations | Phase 1 adds `postal_code` only. It does not drop `facilities` |
| AD-10 | Report lifecycle | E03 owns submit. This epic does not create `lpa.submit_monthly_report` |
| AD-19 | Schema isolation | The panel client uses schema `lpa` only |
| AD-20 | Calendar and identifiers | New keys are UUIDs. List order uses `created_at` and `id` |
| AD-29 | Digit-sequence check | Facilities call that function. They do not fork the weights |
| AD-37 | Sentry scrub | Form body is already scrubbed. This epic adds no Sentry tag |
| V-01 | Policy phasing | `facilities_update_admin` and admin DELETE stay until phase 2 |
| V-06 | Submit boundary | SQL repeats the predicate. A SQL function is not the source of truth |
| D7 | Live nullability | Phase 1 does not change whether `kind` allows null |

The approved slice is two journeys. Journey 1: SCR-05, SCR-06, the G5 column, the guard rule, and the domain function. It waits on E01 story 1. Journey 2: SCR-10, the paged query, and the preview. It waits on journey 1 and adds no migration.

## Codebase grounding

The repository has no application code and no `supabase/migrations`. The schema map names `lpa.facilities` columns and the policies. It does not include the body of `facilities_guard_owner`. The map already says to read that body before coding the save.

Objects this epic extends, once the pull is in the repo:

| Object | Snapshot fact | E02 use |
| --- | --- | --- |
| `lpa.facilities` | Trainer places. `archived_at` exists | Lists use `archived_at is null`. The app never writes it and never issues `DELETE` |
| `postal_code` | Absent. G5 proposes nullable text | One phase-1 column. Null stays valid and counts as incomplete |
| `kind` | Present. Nullability unverified | Codes wait for the pull. Extra values stop the work |
| `facilities_guard_owner` | Runs before update. Body unverified | Allow-list: add `postal_code` in the G5 file. Owner-id lock: leave the function |
| `facilities_select_owner` | Trainer reads own rows | Not sufficient for the admin route. The route check runs first |
| `facilities_select_admin` | Admin reads every row | The admin query uses this policy under an admin JWT |
| `facilities_update_admin` | Admin update exists | No action calls it. Phase-1 pgTAP asserts it still exists |
| Admin `DELETE` on `facilities` | Exists until phase 2 | No action calls it. Phase-1 pgTAP asserts it still exists |

Tests this epic adds: domain unit tests on the case table, 90% lines and 90% branches; pgTAP; integration on ephemeral Supabase; two Playwright journeys. Addresses in the seed use `@example.com`. The seed holds one complete facility, one incomplete facility, and one trainer whose company name is empty.

## Story seam contracts

No `contract.yaml`. E03 consumes the pure function and copies the case table into pgTAP. The action result shape is the spine shape: success, field errors, or a form error. User-facing messages are Polish.

| Contract | Caller | Result |
| --- | --- | --- |
| Assess facility | Save action, list read, E03 submit | Normalized fields, completeness, gap list, or a postal or email field error. No I/O |
| Save facility | SCR-06 | Insert or update of the caller row. `owner_trainer_id` comes from the JWT |
| Trainer list | SCR-05 | Own rows, `archived_at is null`, newest first, no page param |
| Admin list | SCR-10 | Every active row, 25 per page, `page` only, newest first |
| Admin preview | SCR-10 | Second select by id. Same fields as the form, read-only |

One function in `features/facilities/domain/` does the assessment. The chip is the completeness flag from that call on read. The flag is not a column.

Profile DTO, camelCase in TypeScript and `snake_case` in the database:

| Field | Column | Rule |
| --- | --- | --- |
| `name` | `name` | Trimmed text or null |
| `kind` | `kind` | A v1 code, or null when the column allows null |
| `city` | `city` | Trimmed text or null |
| `postalCode` | `postal_code` | Canonical `NN-NNN`, or null. A bad non-empty value rejects the save |
| `street` | `address` | Trimmed text or null |
| `contactPerson` | `contact_person` | Trimmed text or null. Digit-sequence check |
| `phone` | `phone` | Free text or null. A non-empty value counts as the contact. Digit-sequence check |
| `email` | `email` | One line, one `@`, no spaces, original case, or null. A bad non-empty value rejects the save |
| `note` | `notes` | Trimmed text or null. Digit-sequence check |

The digit-sequence check is the E01 function (AD-29). Empty passes. The screen sentence is „To pole nie przyjmuje tego ciągu cyfr.” The sentence does not contain PESEL. A `CHECK` on existing columns waits until a count of violating rows is zero (D7).

Kind labels on screen are „Szkoła lub placówka edukacyjna” and „Organizacja lub klub” (FR-06). The database codes wait for the pull.

## Data schema and migrations

```mermaid
erDiagram
  trainers ||--o{ facilities : owns
  facilities {
    uuid id
    uuid owner_trainer_id
    text name
    text kind
    text city
    text postal_code
    text address
    text contact_person
    text phone
    text email
    text notes
    timestamptz archived_at
    timestamptz created_at
  }
```

One phase-1 migration after the baseline pull:

1. Add nullable `facilities.postal_code text` (G5). Existing rows stay valid. Null is incomplete.
2. When `facilities_guard_owner` is an allow-list, add `postal_code` in that same file, the same way E01 extends `trainers_guard_profile_only`. When the function only locks `owner_trainer_id`, leave the function unchanged.
3. When the pull has no equivalent index, add `(owner_trainer_id, created_at DESC, id DESC) WHERE archived_at IS NULL` and `(created_at DESC, id DESC) WHERE archived_at IS NULL`.
4. Add the digit-sequence `CHECK` on existing free-text columns only when the violating-row count is zero. Until that count is zero, the action rejects and the migration does not add the `CHECK`.

Rollback drops `postal_code` only. It does not drop `facilities`. Phase 1 does not change `kind` nullability (D7).

No `is_complete` column. No unique name. Empty strings are stored as null, not `''`.

Phase-1 pgTAP asserts `facilities_update_admin` and the admin `DELETE` policy still exist. A separate phase-2 test file asserts they are gone. That file is not applied to production early (V-01).

Completeness case table. Unit tests and E03 pgTAP both implement these rows. `complete` assumes the other required fields are present when the row does not say they are missing.

| Case | Save | Complete |
| --- | --- | --- |
| Each of name, kind, city, postal, and contact missing | Success, that field null, except a `NOT NULL` kind | No |
| Phone only, email null | Success | Yes |
| Valid email only, phone null | Success | Yes |
| Phone and valid email | Success | Yes |
| Whitespace-only text | Success, null | No, when a required field was only whitespace |
| Invalid email, phone present | Field error, no write | The email is not the contact |
| Invalid email, phone null | Field error, no write | No |
| Postal `00-000` | Stored `00-000` | Yes, when the rest is present |
| Postal `00 000` | Field error, no write | No |
| Postal `00 - 000` | Stored `00-000` | Yes, when the rest is present |
| Email without a dot, one `@`, no spaces | Stored as typed | Yes, when the rest is present |
| Email with a space, a break, or two `@` | Field error, no write | No |

The postal step removes U+0020 and U+00A0 only, then requires `^[0-9]{2}-[0-9]{3}$`.

## Component and state flows

Routes, checked before any facility query (AD-38):

| Route | Role | Miss |
| --- | --- | --- |
| `/facilities`, `/facilities/new`, `/facilities/[id]` | Trainer | Anonymous: login. Any other role: „Nie znaleziono.” |
| `/admin/facilities` | Admin | Anonymous: login. A trainer session: „Nie znaleziono.” and no own rows |

A dual-role account has both roles. The switcher is navigation, not a mode cookie, so both URLs open with no shell flag. Another trainer's id returns „Nie znaleziono.” The screen does not say the row belongs to someone else.

Admin query, one select under the admin JWT: name, city, owner company name, the fields the predicate needs, `created_at`, and `id`. `WHERE archived_at IS NULL`. `ORDER BY created_at DESC, id DESC`. `LIMIT 25` and `OFFSET` from `page` only. No sort param and no filter param. Out-of-range `page` redirects to the last page. List rows do not render notes, phone, or email. The preview is a second select by id.

Trainer list uses the same order and is not paged. The muted second line is the street, or „Bez ulicy”.

```mermaid
sequenceDiagram
  participant Browser
  participant Route
  participant Action as Save action
  participant Domain as facilities domain
  participant Repo as facilities repository
  Browser->>Route: session and path
  Route->>Route: role check
  Browser->>Action: form body
  Action->>Domain: assess, then E01 digit check
  Domain-->>Action: nulls, canonical postal, errors or gaps
  Action->>Repo: owner id from JWT
  Repo-->>Browser: success or field errors
```

A trainer JWT does not run the admin query. A forged update of another trainer's row changes nothing. The action ignores a client `owner_trainer_id`.

Sentry: AD-37 already scrubs email, street, phone, NIP, form body, and rate. The facility input is form body. Do not add postal code, contact person, notes, or email as Sentry tags. No new AD.

## AI and probabilistic boundaries

<!-- settled out: E02 adds no LLM, RAG, agent loop, or other probabilistic component. The spine records the same limit for Panel LPA v1. -->

## Invariants and decisions

OKR-1 has no numeric band. None of these rules invents one. Each rule was checked against trainer isolation (INV-3), the incomplete-facility block (INV-4), and no PESEL (INV-1). A conflict with a parent decision is listed under spine impact.

### AD-38 — Routes and the admin page

- **Status:** Accepted by the owner 2026-12-14 04:48 Europe/Warsaw
- **Binds:** E02, E06
- **Prevents:** an admin page that renders a trainer's own rows, and a permission sentence that names the other owner
- **Rule:** `/facilities`, `/facilities/new`, and `/facilities/[id]` require the trainer role. `/admin/facilities` requires the admin role. The check runs before the query. Anonymous requests go to login (NFR-07). Any other role sees „Nie znaleziono.” E02 owns `app/(admin)/facilities` and the query in `features/facilities/`. E06's command menu only links to `/admin/facilities`. A dual-role account opens both URLs. The switcher is navigation, not a mode cookie.
- **Why:** `facilities_select_owner` would leak own rows into the admin page. FR-70 stays on E02.

### AD-39 — Completeness predicate

- **Status:** Accepted by the owner 2026-12-14 04:48 Europe/Warsaw
- **Binds:** E02, E03
- **Prevents:** a stored completeness flag and a SQL function as the source of truth
- **Rule:** One pure function in `features/facilities/domain/` assesses a facility and does no I/O. The chip is computed on read. E03's submit action calls that function for the Polish message. `lpa.submit_monthly_report` repeats the same predicate and is the final boundary (V-06). E02 does not create that SQL function. Unit tests and E03 pgTAP both implement the case table in this file.
- **Why:** Two builders cannot diverge. INV-4 stays one rule. Amended 2026-12-16 by AD-95: completeness is name, active launch kind, city, postal code, and voivodeship. See [architecture-panel-lpa-v2-delta.md](../../../architecture-panel-lpa-v1/architecture-panel-lpa-v2-delta.md).

### AD-40 — Shape versus incomplete save

- **Status:** Accepted by the owner 2026-12-14 04:48 Europe/Warsaw
- **Binds:** E02
- **Prevents:** a rejected save for a missing field, and a second postal or email rule
- **Rule:** Trim every text field. Whitespace-only is empty. Empty postal, email, phone, street, contact person, and note are stored as null. Postal removes U+0020 and U+00A0 only, then matches `^[0-9]{2}-[0-9]{3}$`, and that canonical value is stored. Email is one line, one `@`, no spaces, original case, and a dot is not required. An invalid email does not count as the contact and rejects the save even when the phone is present. Phone is free text. Complete means a non-empty name, a v1 kind, a non-empty city, a canonical postal code, and a phone or a valid email (FR-07). A missing required field still saves (FR-08). The screen sets `aria-invalid` only for a rejected postal code or email. Amended 2026-12-16 by AD-95: contact no longer completes a facility. The five-field rule is in the v2 delta.
- **Why:** The parent facility mock treats gaps as field errors. The ux-epic wins.

### AD-41 — Admin list query

- **Status:** Accepted by the owner 2026-12-14 04:48 Europe/Warsaw. Page size 25
- **Binds:** E02
- **Prevents:** a sort param, a filter param, and a new paging vendor
- **Rule:** The admin select returns name, city, owner company name, the predicate fields, `created_at`, and `id`, with `archived_at` null, ordered by `created_at DESC, id DESC`, 25 rows per page, from `page` only. Out-of-range `page` redirects to the last page. The preview is a second select by id. List rows do not render notes, phone, or email. The trainer list uses the same order and is not paged. When the pull lacks them, the G5 file adds the two partial indexes in the migration section. Offset paging covers hundreds or a few thousand facilities.
- **Why:** D4 fixes the columns and forbids sort and filter. The gate did not set the page size. The owner chose 25. Amended 2026-12-16 by AD-101: name-or-city text and one voivodeship filter are allowed. Page size 25 and the ban on a sort parameter stay.

### AD-42 — Guard and phase-1 policies

- **Status:** Accepted by the owner 2026-12-14 04:48 Europe/Warsaw
- **Binds:** E02
- **Prevents:** an admin write action in phase 1, and a client-supplied owner id
- **Rule:** Read `facilities_guard_owner` before coding the save. An allow-list gains `postal_code` in the G5 file. A function that only locks `owner_trainer_id` stays unchanged. The action sets `owner_trainer_id` from the JWT and ignores a client value. `facilities_update_admin` and admin `DELETE` stay until phase 2 (V-01) and have no action. Phase-1 pgTAP asserts those policies still exist. The phase-2 test file asserts they are gone and is not applied to production early. The app writes no `archived_at` and issues no `DELETE`.
- **Why:** The old app can still write until cutover. The panel does not.

### AD-43 — Leave-guard release modes

- **Status:** Accepted by the owner 2026-12-15 under autonomous mode (Winston)
- **Binds:** E02.0, E01 leave guard (company profile), E02.1 facilities leave guard consumer
- **Prevents:** `history.back()` racing `router.replace` in Next.js 16.5.1 (discarding pending navigation), and a duplicate same-URL history entry that breaks the E01 „restoring a dirty company name” Back test
- **Rule:** `releaseBackGuard(mode)` requires `restore` or `beforeReplace`. `restore` is the E01 clean-after-dirty path: pop the synthetic entry with `history.back()` when armed. `beforeReplace` runs only immediately before `router.replace`: synchronous `history.replaceState` that strips `companyLeaveGuard` without traversal. Arming and re-push merge a plain-object `history.state` (not null, not array, not primitive) with `companyLeaveGuard: true`. `setLeaveDirty(false)` uses `restore`.
- **Why:** Async `history.back()` triggers ACTION_RESTORE against pending App Router navigation. ReplaceState-only release on restore left two `/company` entries so the first Back never left the page and `confirmLeave`'s `history.go(-2)` sizing broke.

### AD-44 — Test data isolation and local-DB guard

- **Status:** Accepted by the owner 2026-12-15 under autonomous mode (Winston, architect)
- **Binds:** E02.T, all integration and Playwright specs that create trainers or touch Postgres directly
- **Prevents:** silent test failure when `handle_new_lpa_user` skips non-LPA metadata; list assertions that collide with deterministic seed text; and remote database access when a script checks only `URL.hostname` while libpq honours `?host=` / `?hostaddr=` and `PG*` environment overrides
- **Rule:** (1) Shared fixtures create confirmed users with `user_metadata.app = "lpa"` and `signup_source = "lpa_panel"`, assert `lpa.trainers`, insert isolated facilities via the user JWT, and offer cleanup. (2) Direct `psql` or pg connections from tests and scripts use one fail-closed guard: loopback host allowlist (`127.0.0.1`, `localhost`, `::1`), query keys limited to `sslmode`, sanitized `PG*` env (drop `PGHOST`, `PGHOSTADDR`, `PGSERVICE`, `PGSERVICEFILE`, `PGPASSFILE`, `PGOPTIONS`), argv-only `psql` with UUID-gated `-v` variables. (3) Test URLs avoid credential patterns that trip the public-repo leak checker. (4) Facility list ordering tests set `created_at` through the guard; page text that seed can repeat is scoped to labelled regions or row locators, never page-global.
- **Why:** PR #23 exposed missing trainer rows, ambiguous locators, and a bypassable loopback check; fixing shared infrastructure once is safer than per-story copies.

Digit-sequence rule, bound by AD-29 and accepted with this pack: notes, contact person, and phone reuse the E01 check. The screen uses the ux-epic sentence. A normal 9-digit phone does not match. The `CHECK` waits for a violating-row count of zero.

## Stack

Inherited pins stay in the spine table. Re-check them at implementation. This epic adds no package and no new stack pin. Zod is pinned when the save action is built, on the same rule as E01. The spine quality gates cover this epic. Playwright for the two facility journeys runs in that same end-to-end job.

## Spine impact and deferred

The parent spine needs these amendments. This epic does not edit that file.

| Drift | Where | Resolution in this epic |
| --- | --- | --- |
| E02 route row names only `app/(trainer)/` facilities | Epic map | AD-38 adds `app/(admin)/facilities` under E02. E06 only links |
| Critical journeys omit facilities | Testing standard | Two Playwright tests join that job: mobile trainer, desktop admin |
| Admin URL state includes sort and filter | Spine paging line | AD-41 narrows this list to `page` only |
| SCR-06 says a missing field is a field error | Parent inventory and `placowka.html` | AD-40 and the ux-epic. Gap list, not `aria-invalid` |

Contract index: no new row.

Deferred to `bmad-build`: file names inside `features/facilities/`, the Zod schema, Playwright steps, and the SQL text that repeats the predicate inside `lpa.submit_monthly_report` (E03).

## Open questions

| Question | Who answers | Needed by |
| --- | --- | --- |
| Kind codes in the pull, and whether `kind` is `NOT NULL` | Owner, after the baseline pull. Codes and nullability only | Save. Do not guess codes. Extra values stop the work. A `NOT NULL` kind with an empty control shows „Wybierz rodzaj.” and does not insert |
| Body of `facilities_guard_owner` | Owner, after the pull | AD-42. Allow-list gains `postal_code`, or the function stays |
| Count of existing facility rows that fail the digit-sequence check | Owner, after the pull. Count only. No row contents in git | The `CHECK` on existing columns. The action rejects immediately either way |

No other open technical question. Page size, the digit-sequence reuse, and the preview below 1024 px are accepted.
