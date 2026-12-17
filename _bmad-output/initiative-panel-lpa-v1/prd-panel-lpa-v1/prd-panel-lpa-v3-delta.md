---
title: "PRD — Panel LPA v3 delta"
template: prd
status: draft
created: 2026-12-17
updated: 2026-12-17
sources:
  - ./prd-panel-lpa-v2-delta.md
  - ../ux-system-panel-lpa-v1/EXPERIENCE.md
  - ../ux-system-panel-lpa-v1/ux-audit-branding-ui-2026-12-17.md
  - origin/cursor/ui-design@b2bcb0c
  - ../../../docs/engineering/implementation/autonomous-decisions.md
---

# PRD — Panel LPA v3 delta

Change contract against the accepted [PRD v2 delta](./prd-panel-lpa-v2-delta.md). It records only what changes because of the owner prototype on `origin/cursor/ui-design`. A v2 rule this file does not name stays as written.

**Owner rule (2026-12-17):** Everything on `cursor/ui-design` stays for product and UX intent. Where the spike disagrees with v2 text (navigation chrome, settlements, month picker, profile shape), this delta adopts the branch and updates requirements. Server invariants from integration (AD-92, INV-11, FR-25, FR-61) stay unless this file explicitly defers enforcement to the server only (see autonomous decisions W1–W3).

Readers: the owner, the architect, and agents who slice stories. Prose is English. Panel UI copy is Polish and quoted. New functional ids start at **FR-123**. v2 stops at FR-122.

Privacy for this public repo: no real personal names, no real email addresses (`@example.com` only), no literal rates or amounts in documentation, no real hostnames (`panel.<foundation-domain>` if a host is named).

## How to read a requirement

Same rules as v2: the binding sentence is the single `shall` in functional or quality tables. Acceptance criteria are tests for that sentence.

`Extends` names the epic that already owns the noun.

## Confirmed, not changed

From v2 and integration hardening (PR #60 and descendants):

- One report per trainer per month (FR-59, FR-60, INV-10).
- A workshop cannot move to another report month (FR-61, INV-11). On update, the panel reads `report_month` from the database; the client must not be trusted (W1).
- Delivery dates must fall inside the stored report month (FR-25). DB checks and domain validation stay.
- Submit, declaration, facility completeness, and export population rules from v2 stay.
- Pulpit shall not show a money **total** on the dashboard KPI strip (FR-104). Rozliczenia is a separate screen (FR-123).

## Launch scope changes (v3)

On top of v2 launch:

- Trainer shell: **Pulpit**, **Raporty** (`/reports`), **Moje warsztaty** (`/months`), **Placówki**, **Rozliczenia** (`/settlements`). **Profil** (SCR-04) lives in the account menu, not the rail.
- Trainer mobile: header **Menu** opens a full-screen dialog with the same destinations; no bottom tab bar.
- Trainer header: search (trainer routes) and notifications bell (empty state at launch).
- Add workshop **without** SCR-22 in the UI: the server picks the report month (W2, amended FR-117–FR-120).
- Extended trainer profile: photo, given name, family name, contact phone, billing email, settlement kind `invoice` | `contract` (amended FR-03).
- Trainer **Rozliczenia**: read-only view of own `settlement_items` / current versions with amounts; unit rates may appear in the quantity column (FR-123; amends BR-OD12 phase split and the v1 “no rate on screen” stance for this hub only).
- Administrator: fifth rail item **Eksport raportów** (`/admin/export`) listing the two whole-month `.xlsx` files; overview body shows counts only (as on branch).
- Visual system as implemented on branch: Inter, 256 px rail, icons, photographic hub banners, login photo art (documented in DESIGN.md amendment).

## Phase 2 adjustments

| ID | v2 stance | v3 stance |
| --- | --- | --- |
| BR-OD12 | Trainer and administrator billing and settlements wait for phase 2. | **Trainer read-only Rozliczenia** is launch (FR-123). Administrator settlement workflows, approvals, and billing screens remain phase 2. |
| (implicit) | Panel shall not show rates (FR-30, Pulpit FR-104, export rules). | Rates and amounts may appear on **Rozliczenia** only, sourced from `settlement_item_versions` via RLS; nowhere else in trainer UI at launch. |

## Changes to existing requirements

| ID | Old rule (v2) | New rule (v3) |
| --- | --- | --- |
| FR-03 | Company profile: company name, NIP, address, optional contact phone. | The trainer profile shall collect optional photo, given name, family name, contact phone, billing email, settlement kind (`invoice` or `contract`), and company fields when kind is `invoice` (company name, NIP, address). Login email is not edited on this screen. |
| FR-114 | Three „+ Dodaj warsztat” entry points; header and facility use month-picker when more than one open month. | Same three entry points. Entry (1) remains the selected month on Raporty. Entries (2) and (3) open SCR-07 with a new workshop **without** SCR-22; the server assigns `report_month` per FR-117–FR-120. |
| FR-117 | Month-picker dialog for open months. | When the trainer adds a workshop without a known month, the server shall set `report_month` to `date_trunc(month, delivery_start)` when that month is open for obligation; otherwise the newest open non-future obligation month. No month-picker UI at launch. |
| FR-118 | Skip dialog when exactly one open month. | IF exactly one open non-future obligation month exists, THEN the server uses that month on insert (UI opens SCR-07 directly). |
| FR-119 | Disable add when zero open months. | IF no open non-future obligation month exists, THEN the panel disables entries (2) and (3) with shared helper text. Entry (1) stays enabled only when the selected Raporty tile is an open month. |
| FR-120 | Confirming the picker opens SCR-07. | WHEN the trainer activates add from entries (2) or (3) and a month is available, THEN the panel opens SCR-07 with a new workshop whose `report_month` was set by the server before first paint of the editor. |

SCR-22 remains a documented screen id for a possible future picker; launch does not mount it (owner prototype).

## Functional requirements (new)

| ID | Requirement | Source | Extends |
| --- | --- | --- | --- |
| FR-123 | The panel shall show the signed-in trainer a **Rozliczenia** hub at `/settlements` with summary cards and a table of that trainer's settlement lines, including amount and the rate used to compute each line, read from `settlement_item_versions` for items where `settlement_items.trainer_id` matches the session. | BR-OD12 (partial) | E03, billing |
| FR-124 | The panel shall expose administrator **Eksport raportów** at `/admin/export` as a list of the two whole-month `.xlsx` downloads for the selected month, without duplicating the month toolbar buttons on that page body. | Owner UI | E06 |
| FR-125 | The trainer shell shall expose search limited to trainer destinations and a notifications control whose launch state is empty with Polish copy. | Owner UI | E01 |
| FR-126 | WHEN settlement kind is `contract`, THEN the panel shall not require company name, NIP, or address and shall not silently delete stored company values when the trainer switches kind (W3). | Owner UI | E01 |
| FR-127 | WHEN settlement kind is `contract`, THEN administrator list and export name cells for that trainer shall use trimmed given name and family name; IF both are empty, THEN the fallback label is „Profil bez danych rozliczeniowych”. | Owner UI | E06 |

## Invariants

No new invariants. INV-11 and FR-25 apply to all inserts and updates regardless of UI simplification.

## Quality requirements

| ID | Requirement | Source | Extends |
| --- | --- | --- | --- |
| NFR-08 | Keyboard users shall reach trainer Menu, Rozliczenia table, search, and notifications control; administrator export list; unchanged v2 keyboard scope elsewhere. | Owner UI | E02, E03, E06 |

## Acceptance criteria

### FR-03 (amended)

- Profile fields: optional avatar upload; „Imię”, „Nazwisko”, „Telefon kontaktowy”, „E-mail do rozliczeń”, „Rodzaj rozliczenia” (`Faktura` / `Umowa zlecenie` or equivalent Polish labels); company name, NIP, address required only when kind is invoice.
- Photo uses private storage; the trainer sees only their own avatar URL.
- Empty profile still does not block reporting.

### FR-114, FR-117–FR-120 (amended)

- No SCR-22 appears in production UI for launch.
- From Moje warsztaty header or facility detail, one tap opens SCR-07 with a new workshop in the server-chosen month.
- With two open months, the chosen month is the newest open non-future month until the trainer sets a delivery start in another open month on first save (server insert rule in W2).
- Zero open months: disabled control + FR-119 helper text.
- FR-25: saving a date outside the stored `report_month` shows a Polish field error.

### FR-123

- Trainer A never sees trainer B lines.
- Each row shows facility label, term, basis, quantity × rate, direction, amount, status; rates come from the database, not client constants.
- Pulpit still shows no money total.

### FR-124

- `/admin/export` requires administrator role; non-admin gets not-found.
- Page lists exactly the two export types already defined in v1/v2; month selection matches admin toolbar behaviour.

### FR-125

- Search finds rail destinations including Profil (`/company`).
- Notifications panel states that there are no notifications at launch.

### FR-126, FR-127

- Switching invoice → contract keeps company columns in the database if they were filled; form shows contract fields without wiping on save.
- Export/admin trainer column uses personal name for contract trainers as specified.

## UI copy (additions)

| Control | Copy |
| --- | --- |
| Trainer nav | Rozliczenia |
| Settlements title | Rozliczenia |
| Account menu profile | Profil |
| Mobile nav | Menu |
| Notifications empty | (Polish empty state on branch, no English in UI) |
| Settlement kind invoice | Faktura (or branch label) |
| Settlement kind contract | Umowa zlecenie (or branch label) |
| Admin nav export | Eksport raportów |

## Business rules

| ID | v3 mapping |
| --- | --- |
| BR-OD12 | FR-123 launches trainer read; admin settlement operations remain phase 2 |
| BR-Z15 | FR-03 amended; FR-73 still excludes invoice/bank launch fields beyond company address |

## Traceability

Implementation story: `story-ui-design-integration.md` (epic-panel-lpa-v2, id 14). Architecture: `architecture-panel-lpa-v3-delta.md`. Winston decisions W1–W7 in `docs/engineering/implementation/autonomous-decisions.md`.