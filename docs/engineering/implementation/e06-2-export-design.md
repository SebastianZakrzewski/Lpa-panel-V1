# E06.2 export design (SEL-211)

Design note for story **Administrator pobiera miesiąc** (`story-administrator-pobiera-miesiac.md`). Phase 1 only — no application code in this push.

**Bindings:** AD-6, D3, AD-11, AD-14, AD-15, AD-50, AD-57, AD-62, AD-83, AD-84, AD-85, AD-86, INV-7. **Out of scope:** AD-81 indexes, `export_batches`, background queue, new rate limiter, matrix chrome changes beyond export affordances.

---

## 1. Routes and auth order

| Route | Purpose | REQ |
| --- | --- | --- |
| `GET /api/exports/workshops?month=YYYY-MM-DD` | Whole-month workshop workbook | 76, 80, 84–86, 111, 118, 124–125 |
| `GET /api/exports/summary?month=YYYY-MM-DD` | Whole-month trainer summary workbook | 77, 81–83, 112–121 |

**Auth (both routes, before any Supabase query or body work):**

1. Resolve session via existing server session helper (`requireAdminAccess` / same role source as `guardAdminRoute`).
2. If not authenticated as admin → respond with **empty body** (REQ-78). Proposed HTTP status: **404** (consistent with `notFound()` on admin pages; integration tests assert zero-length body, not status code).
3. Parse `month` with a **strict** Zod schema (first day of month, `YYYY-MM-DD`, floor `2026-01-01`, same rules as `parseAdminMonthSearchParam`). Invalid month → empty body after auth check (treated as refuse, log `result: "invalid_month"`, row count 0).

**Trainer / anonymous:** Admin UI routes already show „Nie znaleziono.” (REQ-79 via `guardAdminRoute`). Export GET returns empty body only; no file.

**Service role (D3, REQ-93):** Both handlers use `createServerSupabaseClient()` only. No import from the cron service-role module. Extend the existing admin module-graph test pattern (`e06-admin-req-coverage` / new export guard file) to cover `app/api/exports/**` and `features/admin/**` export paths.

---

## 2. Admin read path (no new SQL)

Existing RLS under signed-in admin JWT (`lpa.is_admin()`):

| Data | Table / access | Policy (baseline) |
| --- | --- | --- |
| Trainer list | `lpa.trainers` | `trainers_select_admin` |
| Reports for month | `lpa.monthly_reports` | `monthly_reports_select_admin` |
| Workshops | `lpa.workshops` | `workshops_select_admin` (reads all rows; **app filters submitted**) |
| Facility name | `lpa.facilities` | `facilities_select_admin` |
| Config window | `lpa.app_config` | existing trainer/admin read |
| Frozen fee | `workshops.frozen_amount_grosz` | selected on workshop rows; **never** `callLicenceAmount` / `lpa.licence_amount` (REQ-109, AD-83) |

**No migration, grant, policy, or SQL function change** is required for this story. Draft workshops remain visible to RLS for admin; **INV-7 / AD-85** are enforced in repositories and export builders by including workshop rows only when `monthly_reports.status = 'submitted'` and `kind = 'workshops'` for that trainer and month. Draft and open reports contribute **no** workshop lines and **no** child/fee aggregates.

**Repositories (new, `features/admin/repositories/admin-export-read-repository.ts`):**

- `listMonthlyReportsForExportMonth(client, month)` — all reports with `month` eq (status, kind, trainer_id).
- `countSubmittedWorkshopRowsForMonth(client, month)` — workshops with `report_month = month` whose trainer has a **submitted** `kind = workshops` report (count in DB via filtered trainer id set or batched `in()`; must complete **before** building the workbook for REQ-86).
- `listSubmittedWorkshopRowsForMonth(client, month)` — same filter, ordered stable (e.g. trainer `created_at` desc, workshop `delivery_date`, `id`).
- Reuse `listAdminTrainersOrdered` and `listMonthlyReportsForTrainers` where appropriate for summary.

Company names come from trainer rows already loaded; facility names from per-id or batched `facilities` select (same pattern as `loadAdminSubmittedReport`).

**Proposal (not in scope unless architect approves later):** None. If integration tests showed admin cannot read `app_config`, we would stop and propose a policy — current E06 loaders already read it with admin session.

---

## 3. xlsx library (seam 1 — architect approval required)

`package.json` has **no** xlsx library today.

| Option | Licence | Streaming | Server-only | Maintenance (Dec 2025) | Notes |
| --- | --- | --- | --- | --- | --- |
| **exceljs** `^4.4.0` | MIT | Yes — `ExcelJS.stream.xlsx.WorkbookWriter` to Node `PassThrough` / `ReadableStream` | Yes — import only from `app/api/exports/*` and `features/admin/server/*` export builders | Last release 2023; known candidate in AD-14 / OD-14 | Best match to AD-14 stream rule; date and number styles supported |
| **write-excel-file** | MIT | Weak for large HTTP stream (buffer-oriented API) | Yes | Actively maintained | Simpler API; cap 10k rows may buffer whole file in memory |
| **Hand-written OOXML** | — | Possible | — | — | Rejected: high risk for date/number types and INV-7 testability |
| **SheetJS CE** | Apache-2.0 | Partial | — | Maintained | AD-14 discourages SheetJS Pro; CE less aligned with “stream one file” |

**Recommendation for Phase 2:** add **`exceljs@4.4.0`** as a **production** dependency after architect confirms (or names an alternative from the table). Verify on Node 22 in CI `build` job. Keep imports out of client components (`"use client"` graph). **Phase 1 does not add the dependency.**

**Tests:** add `exceljs` as **devDependency** only if needed to parse generated files in Vitest; alternatively parse via `exceljs` production dep once approved.

---

## 4. Workbook structure (AD-83, AD-84)

Shared pure helpers in `features/admin/domain/`:

- `escapeWorkbookText(value)` — if string starts with `=`, `+`, `-`, `@`, tab, or CR, prefix with `'` (AD-14 / REQ-110).
- `frozenGroszToFeeCell(grosz)` — number `grosz/100` with display format **two fraction digits**; `null` → text **„Kwota niedostępna”** (REQ-106–108, AD-57).
- `companyNameForExport(name)` — empty → **„Profil bez nazwy firmy”** (REQ-98).
- `modelLabelForExport(model)` — reuse Polish labels from report UI: „Zlecenie KF”, „Własna realizacja — nieodpłatnie”, „Własna realizacja — odpłatnie”.

### Workshop file columns (one row per submitted workshop)

| Column (PL header) | Type | Source / rule |
| --- | --- | --- |
| Firma | text (escaped) | Trainer `company_name` |
| Placówka | text (escaped) | Facility `name` |
| Data realizacji | **date cell** | `delivery_date` (REQ-105) |
| Model | text | Mapped organizer / own_pricing |
| Liczba dzieci | integer | `children` |
| Godziny | number or blank | `teaching_periods` only when model is KF; else blank (REQ-104) |
| Opłata | number (2 dp) or text | `frozen_amount_grosz` only; never rate (REQ-106–107, 109) |

**Excluded columns (REQ-100–102, 107, 122):** NIP, phone, email, street, confirmation file name, rate, registration date.

### Summary file columns (one row per trainer in scope — REQ-82)

**Scope:** every active trainer with non-null `first_reporting_month` whose **`classifyMonths` window contains the export month** (server calls existing `classifyMonths` with `app_config` deadline/start and `now = new Date()`; **does not** use SCR-15 `status` filter — REQ-82, 83). Trainers with `first_reporting_month` null are omitted (classifier returns no window).

| Column (PL header) | Type | Rule |
| --- | --- | --- |
| Firma | text (escaped) | Trainer company |
| Godziny KF | number or blank | Sum `teaching_periods` for submitted KF workshops; **0** for submitted zero report (REQ-112) |
| Dzieci (odpłatnie) | number or blank | Sum children for submitted `own_paid` workshops; **0** for zero |
| Licencja | number (2 dp) or blank | Sum `frozen_amount_grosz` for **paid own-delivery only** on submitted workshops; **blank** for zero (REQ-113, 121) |
| Dzieci (nieodpłatnie) | number or blank | Sum children for submitted `own_unpaid`; **0** for zero |
| Status | text | **Zerowy** (submitted zero), **Brak** (no report), **Szkic** (open report), **Złożony** (submitted workshops) — AD-85, REQ-115–117 |

**Row presence:** include submitted zero (REQ-119), missing (REQ-120), draft (summary row with blank sums only). Workshop file omits draft workshops entirely (REQ-118, 124–125).

---

## 5. Cap, stream, overlap, response (AD-86)

**Cap (REQ-86, seam 5):** For workshop export only, run `countSubmittedWorkshopRowsForMonth` first. If count **> 10000**, refuse: HTTP **413** (or **503**) with **empty body**, log `result: "cap_exceeded"`, `rowCount: <count>`. UI maps any failed download to **„Nie udało się pobrać pliku.”** and **keeps** selected month (REQ-87, 88). Summary export has no workshop-row cap (trainer count bounded by product scale); log row count = summary rows written.

**Stream (REQ-84, 85):** After count passes, pipe `WorkbookWriter` to `Response` with `Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` and `Content-Disposition: attachment; filename="warsztaty-YYYY-MM.xlsx"` (and analogous for summary). Build on server only.

**Overlapping exports (seam 6):** **Yes — in-memory guard only** per Node process: `Set<string>` keys `${actorId}:workshops` / `${actorId}:summary`. Second concurrent request for same admin + same file type returns empty body with **429**, log `result: "overlap"`. Not durable across instances (acceptable per AD-86 “few lines”, not a new limiter store).

**Empty month (REQ-123):** Still return valid xlsx with **header row only** (0 data rows) when admin and month valid.

**No `export_batches` (REQ-91), no queue (REQ-92).**

---

## 6. Logging (REQ-89, 90, seam 7)

Structured **single line** `console.log(JSON.stringify({...}))` per request (same style as cron pass):

```json
{
  "event": "admin_export_workshops",
  "actor": "<auth user uuid>",
  "month": "2026-01-01",
  "result": "success",
  "rowCount": 42
}
```

`event`: `admin_export_workshops` | `admin_export_summary`.  
`result`: `success` | `forbidden` | `invalid_month` | `cap_exceeded` | `overlap` | `error`.  
**No** address, phone, NIP, file bytes, or rate in the log (REQ-90).

---

## 7. UI wiring

| Surface | Change |
| --- | --- |
| `AdminMonthToolbar` (SCR-08, SCR-14, SCR-15) | Two buttons: mockup copy **„Pobierz listę warsztatów .xlsx”** and **„Pobierz zestawienie trenerów .xlsx”**; **disabled** when no `month` in URL (REQ-94, 123) |
| New client helper `AdminExportButtons` | One-click navigation to GET URLs (preferred for native download + stream); on `error`/`!ok` response show **„Nie udało się pobrać pliku.”** banner without clearing month (REQ-87, 88) |
| `AdminOverviewPanel` | Mount export buttons in month bar (SCR-14) |
| `AdminCommandMenu` | Wire export items to same download helper; `disabled` when `!month` (REQ-95, 96) |
| Messages | Add constants in `admin-messages.ts` for export labels and failure sentence |

---

## 8. Layering (V-02)

```
Route handler → Zod month → requireAdminAccess → repository reads → pure domain (rows, escape, aggregates) → exceljs stream → Response
```

- No Server Action for file download (GET stream).
- Repositories only talk to Supabase.
- `classifyMonths` imported from `features/report/domain/classify-months.ts` **unchanged** (AD-62).

---

## 9. Test plan by REQ band

| REQs | Layer | Intent |
| --- | --- | --- |
| 76–79 | integration + e2e | Admin check before query; trainer GET → empty body; trainer on `/admin` → „Nie znaleziono.” |
| 80–83 | e2e | One click download; SCR-15 status filter does not shrink parsed row set |
| 84–86 | unit + integration | Stream response headers; cap count 10001 → refuse empty body |
| 87–88 | e2e / component | Failure banner; month unchanged |
| 89–90 | integration | Log JSON fields only; no PII keys |
| 91–93 | integration + unit graph | No `export_batches` insert; no service-role import |
| 94–96 | e2e + unit | Buttons disabled; command menu scoped to dialog **Menu poleceń** |
| 97–110 | unit | Parse xlsx: headers absent (NIP, rate, …); date/number cells; escape six prefixes; frozen read |
| 111–125 | unit + integration | Draft omitted in workshop file; zero/missing/draft summary rows; licence sum rule |

**Artifacts:**

- `docs/engineering/implementation/e06-2-req-verification-matrix.md` — one row per REQ 76–125, no MISSING.
- Vitest unit: `tests/unit/admin-export-workbook.test.ts` (builder + parsed workbook).
- Integration: `tests/integration/e06-admin-export.test.ts` on ephemeral Supabase.
- E2E: extend `e2e/admin-matrix.spec.ts` or new `e2e/admin-export.spec.ts` at 1280px with `waitForEvent('download')`.

**E2E locally:** run `supabase start` + `npm run test:e2e` when possible; if Supabase fails, record exact error in PR body per workflow.

---

## 10. Seam answers (checklist)

1. **xlsx library:** Propose **exceljs 4.4.0** (MIT, streaming); architect approval before `package.json` change; alternatives documented above. No dependency in Phase 1.
2. **Admin read path:** Existing admin RLS + JWT; application-layer submitted filter; **no DB change**.
3. **No recompute:** Read `frozen_amount_grosz` only.
4. **Whole month:** Summary trainers from `classifyMonths` window for that month; ignore SCR-15 status filter.
5. **Cap:** Count workshops first; refuse empty body; UI failure copy.
6. **Overlap:** In-memory per-admin overlap reject (yes).
7. **Log:** `event`, `actor`, `month`, `result`, `rowCount` only.
8. **AD-81 indexes:** Not added.

---

## 11. AD / INV mapping

| Decision | How this design honors it |
| --- | --- |
| AD-6 / D3 | JWT admin reads; service role stays in cron module only |
| AD-14 | Server-streamed xlsx; escape rule; library choice pending approval |
| AD-50 / AD-57 | Frozen integer grosz → number cell 2 dp; pl-PL display in UI only |
| AD-62 | `classifyMonths` for summary scope |
| AD-83–86 | Cell types, columns, row rules, stream/cap/log as above |
| INV-7 | No draft workshop/child/fee in either file; tests fail if filter removed |

---

## 12. Phase 2 file touch list (forecast)

- `app/api/exports/workshops/route.ts`, `app/api/exports/summary/route.ts`
- `features/admin/repositories/admin-export-read-repository.ts`
- `features/admin/domain/admin-export-*.ts`, `features/admin/server/build-admin-*-export.ts`
- `features/admin/components/admin-export-buttons.tsx`, updates to toolbar, overview, command menu
- Tests and `e06-2-req-verification-matrix.md`
- `package.json` — **exceljs** after approval only

No changes to `classify-months.ts`, submit/freeze SQL, or service-role module boundaries.

---

## Architect deltas (2026-12-15)

Neutral record of implementation adjustments agreed for Phase 2:

1. **PostgREST paging:** Workshop list uses `.range()` pages (1000 default) with stable `delivery_date`, `id` ordering; after paging, total rows must match pre-count or the route logs `result:"error"` and returns an empty body.
2. **exceljs:** Production dependency pinned to `"4.4.0"`; imports only from server export modules; client graph test rejects `exceljs` under `"use client"` files; routes set `runtime = "nodejs"`, `dynamic = "force-dynamic"`, and `Cache-Control: no-store`.
3. **Overlap guard:** In-memory per-actor lock released in `finally` (per Node instance only); covered by `admin-export-overlap-guard.test.ts`.
4. **HTTP refusals:** Non-admin and invalid month → 404 empty body; cap → 413; overlap → 429; all refusals zero-length; only session/role resolution before admin check.
5. **INV-7 query filter:** Single shared PostgREST builder embeds `trainers.monthly_reports!inner` with `status=submitted`, `kind=workshops`, same trainer and month; count and list share `buildSubmittedWorkshopsExportQuery`; domain assert on embed; integration seeds draft/open/submitted; mutation test expects throw when embed is `open`.
6. **Summary scope:** Union of trainers in `classifyMonths` window for the export month and any trainer with a `monthly_reports` row for that month (including deactivated).
7. **Date cells:** `YYYY-MM-DD` → UTC midnight with date `numFmt`; unit tests under `TZ=UTC` and `TZ=Europe/Warsaw`.
8. **escapeWorkbookText:** Applied to user text cells (company, facility, labels); not applied to numeric/date cells; six-prefix unit test.
9. **Stream errors:** Builder/route log `result:"error"` with `rowCount` only (no cell values).
10. **Logs:** `event`, `actor`, `month`, `result`, `rowCount` only (no email).