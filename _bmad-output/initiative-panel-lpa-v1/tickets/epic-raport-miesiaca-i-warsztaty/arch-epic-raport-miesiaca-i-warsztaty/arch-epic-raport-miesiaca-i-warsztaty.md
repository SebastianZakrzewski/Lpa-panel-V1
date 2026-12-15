---
title: "E03 month report and workshops"
template: arch-epic
status: draft
created: 2026-12-14
updated: 2026-12-14
sources:
  - ../epic-raport-miesiaca-i-warsztaty.md
  - ../../../initiative-panel-lpa-v1.md
  - ../../../prd-panel-lpa-v1/prd-panel-lpa-v1.md
  - ../../../architecture-panel-lpa-v1/architecture-panel-lpa-v1.md
  - ../../../architecture-panel-lpa-v1/schema-map-panel-lpa-v1.md
  - ../../../ux-system-panel-lpa-v1/EXPERIENCE.md
  - ../../../ux-system-panel-lpa-v1/DESIGN.md
  - ../ux-epic-raport-miesiaca-i-warsztaty/EXPERIENCE.md
companions: []
---

# E03 month report and workshops

Epic technical design for [Raport miesiąca i warsztaty](../epic-raport-miesiaca-i-warsztaty.md). Parent spine: [Architecture spine — Panel LPA v1](../../../architecture-panel-lpa-v1/architecture-panel-lpa-v1.md) and [Schema map — Panel LPA v1](../../../architecture-panel-lpa-v1/schema-map-panel-lpa-v1.md). Local decisions are AD-50 through AD-57. Parent AD-1 through AD-37 and E02 AD-38 through AD-49 stay where they are. E02 reserved AD-43 through AD-49. This file does not reuse them.

The owner accepted this pack on 2026-12-14 05:04 Europe/Warsaw. This file stays draft until the owner commits the `lpa` baseline pull. `state` and `status` check constraints, `agreement_rates.valid_from`, and the violating-row counts come from that pull. This file does not guess them.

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

The epic ticket is [Raport miesiąca i warsztaty](../epic-raport-miesiaca-i-warsztaty.md). The product contract is the PRD [Panel LPA v1](../../../prd-panel-lpa-v1/prd-panel-lpa-v1.md). Screens are the epic [EXPERIENCE.md](../ux-epic-raport-miesiaca-i-warsztaty/EXPERIENCE.md). Tokens stay in the parent [DESIGN.md](../../../ux-system-panel-lpa-v1/DESIGN.md).

This epic owns the month report and the three workshop models (CAP-3) and the licence on paid own-delivery (CAP-4). It moves OKR-1, OKR-2, and OKR-3. None of those OKRs has a numeric Passable band or a numeric Good band. This epic adds no latency budget.

Driving requirements: draft to submitted (FR-11), no admin accept (FR-12, INV-6), no admin return (FR-13), one to N workshops (FR-14), a zero report (FR-15, FR-16), a draft save when the rule allows it (FR-17), three models (FR-18 through FR-23), a 45-minute lesson (FR-24), dates inside the report month (FR-25), a trainer-entered KF workshop (FR-26), licence only on paid own-delivery (FR-27, FR-29, INV-5), the children-times-rate rule with the rate kept out of git (FR-28, FR-30), the gap list (FR-56), one report per trainer per month (FR-59, FR-60, INV-10), no move of a workshop to another month (FR-61, INV-11), a draft without a file (FR-62), submit blocked without that file (FR-63), a child count only (INV-2, NFR-01), an incomplete facility blocks submit (INV-4, FR-09 from E02), trainer isolation (NFR-04), and keyboard submit (NFR-05).

Late still submits (INV-8). The late, ordinary, and backlog words belong to E04. This epic reserves the chip place and does not classify the month.

Binding parent decisions, read-only:

| ID | Short title | What E03 inherits |
| --- | --- | --- |
| AD-6 | User JWT and RLS | The service-role client stays out of this epic |
| AD-7 | Server action shape | Zod, repository read, pure domain, repository write |
| AD-8 | Additive migrations | Phase 1 adds objects. It does not drop `workshops` or `monthly_reports` |
| AD-10 | Report lifecycle | One row moves from draft to submitted. Only the submit function sets `submitted` |
| AD-11 | Draft body hidden | The panel UI hides a draft body. G3 is phase 2 |
| AD-12 | Licence function | `lpa.licence_amount` returns an integer or null. It does not return the rate |
| AD-13 | Private bucket | PDF, JPEG, PNG, at most 10 × 1024 × 1024 bytes |
| AD-17 | Orphan sweep | The hourly cron is E05. This epic does not import the service role |
| AD-19 | Schema isolation | The panel client uses schema `lpa` only |
| AD-20 | Calendar and identifiers | A month is a `date` on day 1. New keys are UUIDs |
| AD-39 | Completeness predicate | E03 calls the E02 function and copies that case table into pgTAP |
| V-01 | Policy phasing | G1, G2, G3, and admin DELETE stay phase 2 |
| V-02 | Pure domain | The domain function does no I/O |
| V-06 | Submit boundary | One transaction. Column privileges plus a trigger block a direct freeze update |
| D5 | Frozen fee | Draft amount is live. Submit freezes the integer. `valid_from` waits for the pull |
| D11 | Zod and SQL | Zod keeps the Polish messages. The submit function is the final boundary |

PRD OQ-8 still says the rate source waits for architecture. AD-12 and D5 closed it. The spine wins. This pass does not edit the PRD.

The approved slice is two journeys. Journey 1 files a month that contains workshops. It carries the phase-1 migrations. It waits on E01 story 1 and E02 story 1. Journey 2 files a zero report on that same row and that same function. It waits on journey 1 and adds no migration.

## Codebase grounding

The repository has no application code and no `supabase/migrations`. The schema map names the columns and the policies. It does not include the function bodies below. Read those bodies before coding the save or the submit action.

Objects the pull must confirm:

| Object | Snapshot fact | E03 use |
| --- | --- | --- |
| `workshops_guard_version` | Rejects a stale `version` | The client sends the loaded version (AD-51) |
| `workshops_guard_state` | Allows a set of `state` values | Do not add a check until the pull shows the live set |
| `workshops_guard_trainer_and_facility` | Trainer and own facility | The action sets `trainer_id` from the JWT |
| `workshop_documents_set_trainer` | Sets `trainer_id` on insert | The insert trigger still checks the object |
| `sync_workshop_confirmation_on_documents` | Writes `confirmation_status` | The app does not write that column |
| `monthly_reports_guard_trainer` | Runs on the report write | Submit goes through `in_submit_ctx` |
| `report_revisions_guard_trainer` | Runs on the revision write | One snapshot per successful submit |
| `in_submit_ctx` | Marks the submit path | Direct freeze updates stay blocked |
| `monthly_reports.status` | `draft` or `submitted` if the pull shows no other domain | A check constraint waits for the pull |
| `workshops.state` | Values come from the guard | A check constraint waits for the pull |
| `agreement_rates.valid_from` | May already exist | If the pull lacks it, the D5 migration adds it |

Tests this epic adds, as the spine already assigns: domain unit tests with no rate value, 90% lines and 90% branches on that domain layer; pgTAP for `lpa.submit_monthly_report` and the document insert trigger, including the E02 completeness case table; integration for an atomic submit and a signed upload URL under the caller prefix; Playwright on a mobile viewport for a draft, an upload, a blocked submit, a successful submit that cannot be edited, and a zero report. Addresses in the seed use `@example.com`. The seed holds no rate and no currency amount.

## Story seam contracts

No `contract.yaml`. Actions live under `features/report/`. The result shape matches E01: success, field errors, or a form error. Polish messages come from `features/report/domain/`.

| Contract | Caller | Result |
| --- | --- | --- |
| Save draft | „Zapisz szkic” | Insert or update of the caller workshop, or a refused empty save (AD-55). No I/O inside the domain function |
| Signed upload URL | „Wybierz plik”, after the workshop row exists | A URL for `{trainer_id}/{workshop_id}/{uuid}`, 60 seconds, own prefix only |
| Attach or replace | After the browser sends the bytes | Size and first-byte check, then insert or swap of `workshop_documents` |
| Delete workshop | SCR-19 confirm | Removes the document row and the workshop row. The object stays for the E05 cron |
| Submit | „Złóż raport” | One call to `lpa.submit_monthly_report`. Success returns the submitted row |

Server components read. The browser does not call `lpa.licence_amount`. The draft screen reads that function on the server. A null result becomes „Kwota niedostępna” and does not block submit.

Profile DTO, camelCase in TypeScript and `snake_case` in the database:

| Field | Column | Rule |
| --- | --- | --- |
| `reportMonth` | `report_month` | Set on insert. The app never updates it |
| `organizer` | `organizer` | `foundation` or `own` |
| `ownPricing` | `own_pricing` | Null on KF. `unpaid` or `paid` on own delivery |
| `teachingPeriods` | `teaching_periods` | Lesson count for KF. Null on own delivery |
| `children` | `children` | Integer. Minimum 1 when the model requires it. No name |
| `deliveryDate` | `delivery_date` | Inside `report_month`, including on draft save |
| `deliveryEndDate` | `delivery_end_date` | Same rule. A one-day workshop sets both to that day |
| `version` | `version` | The loaded value. The guard decides the next value |
| `facilityId` | `facility_id` | The caller's own facility. Completeness is the E02 function |
| `frozenAmountGrosz` | `frozen_amount_grosz` | Null while draft. Only the submit function writes it |
| `agreementRateId` | `agreement_rate_id` | Null while draft. Only the submit function writes it. The column does not store the rate |

`kind` on `monthly_reports` is `zero` or `with_workshops` when the pull shows no other domain. The app does not insert a row with a null `kind`.

## Data schema and migrations

```mermaid
erDiagram
  trainers ||--o{ monthly_reports : files
  trainers ||--o{ workshops : delivers
  monthly_reports ||--o{ report_revisions : snapshots
  facilities ||--o{ workshops : hosts
  workshops ||--o| workshop_documents : confirms
  workshops }o--o| agreement_rates : freezes
```

Phase 1, in the first journey, after the baseline pull. G6 and G7 land only when a count of violating rows is zero. The count is a count only. No row contents in git.

1. G8. Nullable `workshops.own_pricing text` with a check of `unpaid` or `paid`. Null stays valid for KF.
2. D5 columns. `workshops.frozen_amount_grosz` integer, null while draft. `workshops.agreement_rate_id` uuid, null while draft, foreign key to `agreement_rates`. If the pull has no `agreement_rates.valid_from`, this same migration adds that column. This file does not invent a default date.
3. G12. Security-definer `lpa.licence_amount(workshop_id uuid) returns integer`, executable by `authenticated`. It checks ownership or admin. It returns an integer or null. It does not return `rate_grosz`. The service role is not the caller.
4. `lpa.submit_monthly_report` as one transaction. It is the only writer of `monthly_reports.status = submitted`, `frozen_amount_grosz`, and `agreement_rate_id`. Column privileges plus a trigger block a direct update of those values. The function checks documents, a complete facility, and the zero-report rule. It writes one `report_revisions` snapshot. A partial submit is not possible.
5. The `workshop_documents` insert trigger. The object exists, belongs to the caller, and has an allowed type and size. A failed check deletes the object.
6. G6, when the violating-row count is zero. Unique `(trainer_id, month)` on `monthly_reports`.
7. G7, when the violating-row count is zero. Unique `(workshop_id)` on `workshop_documents`.

The bucket is a separate Storage migration, not the `lpa` pull:

- Private bucket `lpa-workshop-files`.
- MIME list PDF, JPEG, and PNG. `file_size_limit` is 10 × 1024 × 1024 bytes.
- The trainer reads and writes the own prefix `{trainer_id}/`.
- Admin object read waits for G3 in phase 2.
- The technical user `backup` has `SELECT` only.
- This migration does not add the cron module. E05 owns that module. E03 does not add a second service-role importer.

G1, G2, G3, and admin DELETE stay phase 2 (V-01). G4 stays out of this epic until the owner says whether the old app still reads `agreement_rates`. The new panel does not query that table.

Check constraints on `monthly_reports.status` and `workshops.state` wait for the pull. This migration does not add them.

Rollback drops the new objects and the new nullable columns. It does not drop `workshops` or `monthly_reports`.

The facility completeness case table lives in the E02 arch-epic. Submit pgTAP implements those same rows. This file does not copy a second table.

## Component and state flows

Routes, checked before any report query. No new route.

| Route | Role | Miss |
| --- | --- | --- |
| `/months` | Trainer | Anonymous: login. Any other role: „Nie znaleziono.” |
| `/months?month=YYYY-MM` | Trainer | Another trainer's month: „Nie znaleziono.” The screen does not say the row belongs to someone else |

`month=YYYY-MM` maps to the `date` `YYYY-MM-01` (AD-20). A dual-role account opens `/months` with no shell flag. SCR-09's route stays the one E06 names. E03 names the submitted field list and does not add a path. A draft never links there.

```mermaid
stateDiagram-v2
  [*] --> Missing
  Missing --> Draft: workshop save or explicit zero choice
  Missing --> Missing: empty save refused
  Draft --> Draft: save, upload, or stale version
  Draft --> Submitted: submit function
  Submitted --> Submitted: second submit writes nothing
```

Submit is one database function. The action still validates so the Polish messages stay. Upload is: save the workshop, issue the signed URL, the browser sends the bytes, the action checks size and the first bytes, then the insert trigger runs. A date outside the month blocks the save. No byte is sent.

After submit, panel server actions refuse trainer writes while `status` is `submitted` (AD-53). The UI is read-only. The database still allows an admin write until phase 2. An incomplete company profile does not block submit. An incomplete facility does.

All workshops stack on SCR-07. There is one sticky full-width „Złóż raport”. The gap list names the workshop. Collapsing is later polish, not this epic.

## AI and probabilistic boundaries

<!-- settled out: E03 adds no LLM, RAG, agent loop, or other probabilistic component. The spine records the same limit for Panel LPA v1. -->

## Invariants and decisions

OKR-1, OKR-2, and OKR-3 have no numeric band. None of these rules invents one. Each rule was checked against a child count only (INV-2), the incomplete-facility block (INV-4), licence only on paid own-delivery (INV-5), no accept or return (INV-6), one report (INV-10), and a workshop that stays in its month (INV-11). A conflict with a parent decision is listed under spine impact. There is no new latency number.

### AD-50 — Second submit

- **Status:** Accepted by the owner 2026-12-14 05:04 Europe/Warsaw
- **Binds:** E03
- **Prevents:** a second freeze, and a later rate row replacing the stored integer
- **Rule:** When `monthly_reports.status` is already `submitted`, `lpa.submit_monthly_report` returns success and that submitted row, and writes nothing. It does not recompute `frozen_amount_grosz` or `agreement_rate_id`. The screen renders read-only from that row.
- **Why:** D5 freezes the amount at the first successful submit. A double tap must not run the freeze again.
- **Note (2026-12-15 Winston):** That idempotent return runs immediately after the ownership `FOR UPDATE` row is loaded and before the optimistic version check, so a retry that still holds the pre-submit version succeeds instead of raising `stale_version`.

### AD-51 — Optimistic version

- **Status:** Accepted by the owner 2026-12-14 05:04 Europe/Warsaw
- **Binds:** E03
- **Prevents:** a last-write-wins save, and a field merge
- **Rule:** A workshop write sends the loaded `workshops.version`. Submit sends the loaded `monthly_reports.version`. `workshops_guard_version` rejects a stale workshop write. A stale report version fails the submit gate. The screen shows „Ten szkic zmieniono w innej karcie. Wczytaj ponownie.” and reloads from the server. It does not merge the unsaved fields, and it does not mark the draft saved.
- **Why:** The schema map already says the client sends the loaded version.

### AD-52 — File after a workshop row

- **Status:** Accepted by the owner 2026-12-14 05:04 Europe/Warsaw
- **Binds:** E03, E05
- **Prevents:** an object key with no `workshop_id`, and a second service-role client
- **Rule:** „Wybierz plik” saves the workshop first, then requests the signed URL. A date outside the month blocks that save, and no byte is sent. Delete removes the `workshop_documents` row and the workshop row. The object stays for the existing 24-hour orphan cron in E05. Replace uploads a new object, swaps the row, then deletes the old object. A failed object delete is that cron's job. The original name is display text. The app does not write `confirmation_status`.
- **Why:** FR-62 allows a draft without a file. It does not allow a file without a workshop.

### AD-53 — No panel write after submit

- **Status:** Accepted by the owner 2026-12-14 05:04 Europe/Warsaw. The trigger phase stays an owner open item
- **Binds:** E03
- **Prevents:** an in-panel edit after submit, and a phase-1 trigger that can break the old app before the owner confirms it
- **Rule:** Panel server actions refuse trainer writes when `status` is `submitted`. Phase 1 adds no trigger that rejects trainer `UPDATE` or `DELETE` of that month's workshops and documents. That trigger moves to phase 2 with G1, G2, and G3, unless the owner later confirms the old app does not update a submitted month. If the owner confirms that, the trigger may land in phase 1 as an additive object. Until then, a direct trainer JWT can still change lines while the frozen integer stays.
- **Why:** The product forbids the edit. Phase 1 must not make the old app worse. The admin write gap stays C2 until phase 2.

### AD-54 — Licence amount is SQL

- **Status:** Accepted by the owner 2026-12-14 05:04 Europe/Warsaw
- **Binds:** E03
- **Prevents:** a rate or a stand-in rate in git, and a second formula in TypeScript
- **Rule:** While the report is a draft, the server reads `lpa.licence_amount(workshop_id uuid)`. The submit function writes that integer and `agreement_rate_id` in the same transaction. The domain function decides applicability only: paid own-delivery shows the line; any other model shows no line; null becomes „Kwota niedostępna”; null does not block submit. Unit tests inject an integer or null. They contain no rate. The client never selects `agreement_rates`. Dividing the fee by the child count can reveal the rate. That exposure is accepted (CAP-4).
- **Why:** G12 is already approved. The call site is not a second formula.

### AD-55 — Empty save is not a zero report

- **Status:** Accepted by the owner 2026-12-14 05:04 Europe/Warsaw
- **Binds:** E03, E06
- **Prevents:** a zero report created by a plain save, and a draft row the admin would see as „Szkic”
- **Rule:** „Zapisz szkic” with no workshop and no press of „Brak warsztatów w tym miesiącu” is refused. The gap list tells the trainer to add a workshop or choose the zero action. No `monthly_reports` row is inserted. The admin matrix stays „Brak” (FR-52). Opening the month and leaving does not create a row.
- **Why:** FR-15 accepts a zero report when the trainer chooses it. It does not infer one.

### AD-56 — KF drops a stored file

- **Status:** Accepted by the owner 2026-12-14 05:04 Europe/Warsaw
- **Binds:** E03
- **Prevents:** a KF workshop that still has a confirmation file, and a new confirm dialog
- **Rule:** On save, a change from own-delivery to KF deletes the stored confirmation file and shows „Plik potwierdzenia został usunięty, bo zlecenie KF go nie używa.” There is no new dialog. The only confirm dialog in this epic is workshop delete (SCR-19).
- **Why:** FR-23 removes the file field. The system allows a confirm dialog only for workshop delete.

### AD-57 — Currency format

- **Status:** Accepted by the owner 2026-12-14 05:04 Europe/Warsaw
- **Binds:** E03
- **Prevents:** a unit rate on screen, and a sample amount in git
- **Rule:** The fee is the integer from AD-54. The screen formats it with locale `pl-PL` and currency `PLN`, using two fraction digits. It does not show the unit rate. Documents, tests, and fixtures in this repository contain no sample amount.
- **Why:** The UX system locks the fee or „Kwota niedostępna” and does not lock the grouping. This decision locks the grouping without an example figure.

## Stack

Inherited pins stay in the spine table. Re-check them at implementation. This epic adds no package, no route, and no new stack pin. Zod stays the server validator (D11), pinned when the first report action is built, on the same rule as E01. The spine quality gates cover this epic. Playwright for the trainer report journeys runs in that same end-to-end job, on a mobile viewport.

## Spine impact and deferred

No parent `AD-n` changes. This epic does not edit the spine. Contract index: no new row.

| Drift | Where | Resolution in this epic |
| --- | --- | --- |
| UX A11 still says the mechanism stays at OQ-8 | Parent EXPERIENCE | AD-12 and D5 already closed OQ-8. This pass does not edit that parent sentence |
| `docs/engineering/integrations/ux-design-policy.md` says the UX phase has not started | Policy file | The UX system was accepted on 2026-12-14. This pass does not edit the policy file |
| Mockups draw one workshop and a late chip | `raport-szkic.html` | The ux-epic wins. This pass does not edit the mockups |

Deferred to `bmad-build`: file names inside `features/report/`, the Zod schemas, Playwright steps, and the SQL text of `lpa.submit_monthly_report` and `lpa.licence_amount`.

## Open questions

| Question | Who answers | Needed by |
| --- | --- | --- |
| Does the old app still update a submitted month? | Owner. A yes keeps the trainer lock in phase 2. A no lets that trigger land in phase 1 as an additive object | AD-53. Until then, panel actions refuse the write and the trigger stays out |
| Does the old app still read `agreement_rates`? | Owner. That chooses when G4 lands. Until it lands, a trainer JWT can still select the rate table | The new panel must not query it. This epic does not ship G4 |
| Commit the `lpa` baseline pull | Owner. Function bodies are not in the repo | Coding. Do not hard-code `state` or `status` check lists before that pull |
| Is `agreement_rates.valid_from` already in the pull? | Owner, from the pull. Presence only | D5. If it is missing, the phase-1 migration adds it |
| How many existing rows violate G6, and how many violate G7? | Owner, after the pull. Counts only. No row contents in git | Those unique keys. A count above zero keeps that key out of the migration |

No other open technical question. Second submit, the version rule, the file order, the SQL fee, the empty save, the KF file drop, and the currency format are accepted.
