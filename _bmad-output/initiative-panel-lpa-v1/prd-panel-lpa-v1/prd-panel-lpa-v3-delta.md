---
title: "PRD — Panel LPA v3 delta"
template: prd
status: draft
created: 2026-12-17
updated: 2026-12-17
decisions: owner-approved W1-W7 2026-12-17
sources:
  - ./prd-panel-lpa-v2-delta.md
  - ../ux-system-panel-lpa-v1/EXPERIENCE.md
  - ../ux-system-panel-lpa-v1/ux-audit-branding-ui-2026-12-17.md
  - origin/cursor/ui-design@b2bcb0c
  - ../../../docs/engineering/implementation/autonomous-decisions.md
---

# PRD — Panel LPA v3 delta

Change contract against the accepted [PRD v2 delta](./prd-panel-lpa-v2-delta.md). It records only what changes because of the owner prototype on `origin/cursor/ui-design`. A v2 rule this file does not name stays as written.

**Owner rule (2026-12-17):** Everything on `cursor/ui-design` stays for product and UX intent. Where the spike disagrees with v2 text (navigation chrome, settlements, month picker, profile shape), this delta adopts the branch and updates requirements. Server invariants from integration (AD-92, INV-11, FR-25, FR-61) stay unless this file explicitly defers enforcement to the server only.

**Owner-approved 2026-12-17:** W1–W7 in `docs/engineering/implementation/autonomous-decisions.md`. W3, W4, W5, W6, and W7 override the prototype where the branch still wipes company columns, lets an admin write `avatar_object_key`, ships multi-megabyte PNGs, or leaves the calendar locale unset. Those overrides shipped in stories 15–18. They do not change the visible shell.

**Integration tip 2026-12-17:** `integration/panel-v1` at `3e7547f` (commits `1a1cf80`, `fad56d2`, `8549514`, `3e7547f` above `d170587`). Product intent in those commits is in force. Gaps and the clean rewrite are epic E09, stories 19–23. This file does not sign off that epic. Production already has migrations #16–#21, including `20251217010000_trainer_profile_settlement_avatar.sql` (owner record, 2026-12-17). Do not apply that file again.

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
- Trainer header: search over the five rail destinations (the branch does not list Profil in results) and a notifications bell. Empty copy is „Brak nowych powiadomień.” Desktop search hint is „Szukaj w panelu…” with Ctrl+K.
- Workshop calendar labels are Polish (`pl-PL`) and the week starts on Monday (W6). The branch calendar does not do this yet.
- Profile photo: private bucket, path prefix = trainer id, max 2 MB, jpeg/png/webp, short-lived signed URL (W4).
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
| FR-128 | WHEN the trainer confirms archive on a facility they own, THEN the panel shall set `archived_at` and hide that row from the active facility list, and SHALL keep the row on workshops already saved against it. IF the action matches no owned active row, THEN the panel shall show „Nie znaleziono.” and leave the list unchanged. The panel shall not archive another trainer's facility. | Owner commits `3e7547f`; AD-109 | E02 |

## Invariants

No new invariants. INV-11 and FR-25 apply to all inserts and updates regardless of UI simplification.

## Quality requirements

| ID | Requirement | Source | Extends |
| --- | --- | --- | --- |
| NFR-08 | Keyboard users shall reach trainer Menu, Rozliczenia table, search, and notifications control; administrator export list; unchanged v2 keyboard scope elsewhere. | Owner UI | E02, E03, E06 |

## Acceptance criteria

### FR-03 (amended)

- Profile heading is „Profil firmy”. Fields: optional photo; „Imię”; „Nazwisko”; „Telefon”; „E-mail rozliczeniowy”; radio „Prowadzę działalność gospodarczą i rozliczam się na podstawie faktury” (`invoice`) or „Nie mam działalności gospodarczej, rozliczam się umową zlecenia” (`contract`). Company name, NIP, and address are required only for the invoice radio. Success copy is „Profil zapisany.”
- Photo uses private storage. The trainer sees only their own avatar, via a signed URL. Max 2 MB. JPEG, PNG, or WebP.
- A blank company profile still does not block reporting. Saving the extended form requires a given name, a family name, and a settlement choice.

### FR-114, FR-117–FR-120 (amended)

- No SCR-22 appears in production UI for launch.
- From Moje warsztaty header or facility detail, one tap opens SCR-07 with a new workshop in the server-chosen month.
- With two open months, the chosen month is the newest open non-future month until the trainer sets a delivery start in another open month on first save (server insert rule in W2).
- Zero open months: disabled control + FR-119 helper text.
- FR-25: saving a date outside the stored `report_month` shows a Polish field error.
- Owner 2026-12-17: when the trainer adds a workshop from a known month, the form prefills the delivery range with the first and last day of that month. The trainer may change the dates before save.
- Owner 2026-12-17: a row click opens a detail dialog. Edytuj opens that workshop’s form. A trash control deletes a draft workshop or archives a facility. Saving a facility returns to the facility list. Saving a workshop returns to the list the trainer opened it from.
- Owner 2026-12-17, hardened in E09: archive and draft delete show a visible Polish error when the action fails. Facility archive asks for confirmation first (FR-128). The facility detail dialog has an accessible title.

### FR-123

- Trainer A never sees trainer B lines.
- Each row shows facility label, term, basis, quantity × rate, direction, amount, status; rates come from the database, not client constants.
- Pulpit still shows no money total.

### FR-124

- `/admin/export` requires administrator role; non-admin gets not-found.
- Page lists exactly the two export types already defined in v1/v2; month selection matches admin toolbar behaviour.

### FR-125

- Search lists the five rail destinations. It does not list Profil. The branch keyword map contains `/company`, and the result list never uses that entry.
- Notifications panel title is „Powiadomienia”. The launch body is „Brak nowych powiadomień.”

### FR-128

- The trash control on an active facility opens a confirmation dialog before `archiveFacilityAction`. Cancel leaves the row.
- After a successful archive the trainer is still on `/facilities` and the row is gone.
- Trainer B's action against trainer A's facility id does not change trainer A's row and shows „Nie znaleziono.”
- There is no restore control in E09.

### FR-126, FR-127

- Switching invoice → contract keeps company columns in the database if they were filled; form shows contract fields without wiping on save.
- Export/admin trainer column uses personal name for contract trainers as specified.

## UI copy (additions)

| Control | Copy |
| --- | --- |
| Trainer nav | Rozliczenia |
| Settlements title | Rozliczenia |
| Account menu profile | Profil |
| Account menu sign-out | Wyloguj |
| Mobile nav | Menu |
| Search button | Szukaj w panelu… |
| Search dialog placeholder | Szukaj sekcji panelu… |
| Notifications title | Powiadomienia |
| Notifications empty | Brak nowych powiadomień. |
| Settlement kind invoice | Prowadzę działalność gospodarczą i rozliczam się na podstawie faktury |
| Settlement kind contract | Nie mam działalności gospodarczej, rozliczam się umową zlecenia |
| Profile phone | Telefon |
| Profile billing email | E-mail rozliczeniowy |
| Admin nav export | Eksport raportów |
| Contract name fallback (W3, not on the branch yet) | Profil bez danych rozliczeniowych |

## Business rules

| ID | v3 mapping |
| --- | --- |
| BR-OD12 | FR-123 launches trainer read; admin settlement operations remain phase 2 |
| BR-Z15 | FR-03 amended; FR-73 still excludes invoice/bank launch fields beyond company address |

## Traceability

Implementation stories (epic-panel-lpa-v2), in build order:

| Story | Path | Requirements |
| --- | --- | --- |
| 14 | Shell and navigation | FR-125, NFR-08 (shell) |
| 15 | Trainer report path | FR-25, FR-61, FR-97–FR-105, FR-111, FR-114, FR-117–FR-120, FR-122, NFR-08 (calendar), W1, W2, W6 |
| 16 | Trainer profile path | FR-03, FR-126, W3 profile half, W4, W7 migration |
| 17 | Settlements and admin export | FR-123, FR-124, FR-127, W3 export half |
| 18 | Design application and assets | NFR-08 (visual parity), W5 |

E09 (`epic-panel-lpa-v3`) continues the same tip. `refined` stays false. Stories 14–18 stay done.

| Story | Path | Requirements |
| --- | --- | --- |
| 19 | CI green and loader/effect rewrite | FR-114 row contract, NFR-08 keyboard specs that still assert the old list |
| 20 | Placówki archive and dialog | FR-128, FR-10, NFR-08 dialog title, AD-109 |
| 21 | Workshop lists, dialogs, draft delete | FR-114, FR-61, INV-11, W1, W2 |
| 22 | Shell, banners, mobile Menu, WebP | FR-125, NFR-08, W5 mobile sharpness, W6 flag stays off |
| 23 | Remaining `b2bcb0c` visual parity | FR-124 command-menu entry, NFR-08. W1–W7 stay. No heavy PNGs |

Architecture: `architecture-panel-lpa-v3-delta.md` (AD-109). Decisions W1–W7: `docs/engineering/implementation/autonomous-decisions.md`. Reviews: `docs/engineering/implementation/ui-design-arch-review.md`, `docs/engineering/implementation/integration-arch-review-2026-12-17.md`. UX: `ux-validation-ui-design-2026-12-17.md`, `ux-validation-integration-2026-12-17.md`.