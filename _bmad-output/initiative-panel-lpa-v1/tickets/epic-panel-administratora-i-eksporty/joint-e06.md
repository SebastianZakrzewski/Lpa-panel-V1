---
title: "E06 joint note"
status: accepted
updated: 2026-12-14
---

# E06 joint note

One short architecture and UX note for [Panel administratora i eksporty](epic-panel-administratora-i-eksporty.md). The owner accepted this pack on 2026-12-14 05:52 Europe/Warsaw and chose this note plus the check below, instead of separate full reviews. Screen behavior is in [EXPERIENCE.md](EXPERIENCE.md). The spine is not edited.

## Inherited

Parent rules stay where they are. This note does not re-decide them.

| ID | Rule this epic uses |
| --- | --- |
| AD-6, D3 | Admin reads and exports use the signed-in JWT. The service role stays in the cron module. |
| AD-11, V-01 | The admin UI is read-only. Phase 2 closes the wide admin policies. The app ships no admin write. |
| AD-14 | A route handler streams `.xlsx`. Formula-leading text is escaped. The workbook package stays unpinned. |
| AD-15, D-UX-10 | From 1024 px the command menu navigates and starts the two exports. |
| AD-38, AD-41 | `/admin/facilities` stays on E02. This epic only links. Page size 25 is the pager pattern. |
| AD-50, AD-57 | A submitted fee is the frozen integer. The screen format is `pl-PL`, `PLN`, two fraction digits. |
| AD-55 | A plain save is not a zero report. The matrix stays „Brak”. |
| AD-62 | `classifyMonths` is the only classifier. E06 calls it on the server. |

No `contract.yaml`. No new business table. `export_batches` stays unread (C5).

## Decisions

Accepted 2026-12-14 05:52 Europe/Warsaw. AD-88 through AD-93 stay reserved.

### AD-80 — Matrix page

- **Binds:** E06
- **Prevents:** a load of every trainer, and a second classifier
- **Rule:** The matrix loads 25 trainers, ordered by `created_at` descending then `id`, plus `monthly_reports` for that page only. The server calls `classifyMonths` (AD-62) for each trainer on the page.

### AD-81 — Indexes after the pull

- **Binds:** E06
- **Prevents:** an index invented before the baseline pull
- **Rule:** After the pull, add only a missing `(monthly_reports.trainer_id, month)`, `(workshops.report_month)`, or trainer `(created_at, id)`. The owner confirms which are missing. Counts only. File names wait for `bmad-build`.

### AD-82 — Matrix URL

- **Binds:** E06
- **Prevents:** a sort param and a status param on SCR-08
- **Rule:** SCR-08 reads `page` and `month` only. An out-of-range `page` redirects to the last page (AD-41). SCR-15 keeps month and status. A screen filter does not narrow the file.

### AD-83 — Workbook cell types

- **Binds:** E06
- **Prevents:** a text fee that will not sum, and a second fee formula
- **Rule:** A fee cell is a number with two fraction digits, under the same rule as AD-57. Delivery dates are date cells. A null frozen amount is „Kwota niedostępna”. The export does not call `lpa.licence_amount` for a submitted row.

### AD-84 — Export columns

- **Binds:** E06
- **Prevents:** NIP, contact data, a file name, and a registration date in the workbook
- **Rule:** The workshop file writes company name, facility name, dates, model, child count, hours, and fee (FR-47). The summary writes the FR-49 aggregates and status. An empty company name is „Profil bez nazwy firmy”. The child column is a count (NFR-01). Registration date stays on the matrix (FR-69). Amended 2026-12-16 by AD-100: the workshop file also writes the PRD v2 columns, including facility contact fields. NIP stays out. Summary columns stay as written here. See [architecture-panel-lpa-v2-delta.md](../../architecture-panel-lpa-v1/architecture-panel-lpa-v2-delta.md).

### AD-85 — Zero, missing, and draft rows

- **Binds:** E06
- **Prevents:** a draft body in the grid or the file while phase-1 RLS still allows that select (C3)
- **Rule:** The repository returns workshop rows only for a submitted report. A submitted zero row writes 0 for hours and children, and leaves licence blank. A missing row and a draft row leave sums blank. Status text is „Zerowy”, „Brak”, or „Szkic”. An integration test asserts a draft workshop's children and fee are absent.

### AD-86 — Stream, cap, and log

- **Binds:** E06
- **Prevents:** `export_batches`, a queue, the service role, and a new limiter
- **Rule:** One click streams one file. The route refuses a workshop count above 10000 and shows „Nie udało się pobrać pliku.” The selected month stays. The log line is event name, actor UUID, month, result, and row count. It omits address, phone, NIP, file body, and rate. The admin check runs first. A trainer session gets „Nie znaleziono.” and an empty body.
- **Note:** A few lines may reject a second overlapping export for the same admin. That guard adds no store.

### AD-87 — Submitted file URL

- **Binds:** E06
- **Prevents:** a service-role signature, and a download URL for a draft
- **Rule:** Phase 1 adds an admin Storage SELECT only for a file whose report is submitted. The admin JWT mints a 60-second URL after that check. A draft gets no URL. G11's phase-2 line means no blanket admin read. The spine file is not edited.

## UX

Inherit [DESIGN.md](../../ux-system-panel-lpa-v1/DESIGN.md) and [EXPERIENCE.md](../../ux-system-panel-lpa-v1/EXPERIENCE.md). No new token. No SCR-20. The pager is the E02 pair „Strona {n} z {m}”, „Poprzednia”, and „Następna”.

From 1024 px, SCR-08 is a table. Columns run from January of the selected year through the selected month, and not before 2026-01. Below 1024 px, one card per trainer shows the selected month. „Otwórz” on „Złożony” opens SCR-09. „Szkic” and „Brak” do not open. Chips are „Szkic”, „Złożony”, and „Brak”, plus kind only when the stage is not Brak, plus the E04 timing word. No trainer late sentence and no trainer backlog sentence. The draft sentence is „Szkic. Treść jest niewidoczna.”

SCR-09 is read-only: same submitted fields, fee or „Kwota niedostępna”, no rate, no accept, no return. Closing it returns focus to that cell. From 1024 px the side preview does not trap focus. Below 1024 px, Esc returns focus to the card.

The command menu is in both stories. Story 1 uses it to navigate. Story 2 uses it to start the two exports for the `month` param. Missing `month` leaves those two items inactive.

[macierz-administratora.html](../../ux-system-panel-lpa-v1/mockups/macierz-administratora.html) loses where it adds „Szkic i brak nie otwierają treści.” or breaks at 800 px. This note and DESIGN.md win.

## Spine impact

The spine file stays as it is.

| Drift | Resolution in this note |
| --- | --- |
| Admin URL state includes sort and filter | AD-82. SCR-08 uses `page` and `month`. |
| G11 schedules admin Storage read for phase 2 | AD-87. Phase 2 still means no blanket read. The narrow submitted-file policy is phase 1. |
| AD-57 binds E03 only | AD-83 uses that same fee rule in the workbook. |
| Export columns sit in spine prose, not inside the AD-14 rule | AD-84 names the columns. AD-14 still owns the stream and the escape. |

## INV-7 / NFR-06 check

Planning check on 2026-12-14 05:52 Europe/Warsaw. Result: **pass**. Build still runs the tests named on the stories. This check is the design evidence.

| Path | What must be true | Evidence | Result |
| --- | --- | --- | --- |
| Grid | A draft cell shows chips and „Szkic. Treść jest niewidoczna.” The query does not select workshops, documents, a child count, or a fee. | AD-80, AD-85, [E06-REQ-33](tickets/story-administrator-czyta-miesiac.md) through E06-REQ-36 | Pass |
| File | Workshop rows come only from a submitted report. A draft row has blank sums. Children and fee from a draft workshop are absent. A zero row writes 0 for hours and children. A missing row leaves sums blank. | AD-84, AD-85, [E06-REQ-111](tickets/story-administrator-pobiera-miesiac.md), E06-REQ-112, E06-REQ-114, E06-REQ-116, E06-REQ-118, E06-REQ-124, E06-REQ-125 | Pass |
| Download URL | A 60-second URL exists only after the report is submitted. A draft gets no URL. The admin JWT mints it. | AD-87, E06-REQ-44, E06-REQ-47 | Pass |
| One click | Each button and each menu item downloads one whole-month file. The SCR-15 filter does not narrow it. | AD-82, AD-86, NFR-06, E06-REQ-80, E06-REQ-82, E06-REQ-83 | Pass |
| Summable fee | A submitted fee is a number with two fraction digits. The file has no rate column and no sample amount. | AD-83, E06-REQ-106, E06-REQ-107 | Pass |

No path in this note puts a draft body on the grid, in the file, or on a download URL.

## Open

- Baseline pull, then which AD-81 indexes are missing. Owner. Counts only.
- Foundation trainer list stays outside the repo. OKR-1 stays uncounted until then.
- Null `first_reporting_month` count stays the E04 owner question.
- Phase-2 cutover, erasure, and retention (D6) stay with the owner and the Foundation.
