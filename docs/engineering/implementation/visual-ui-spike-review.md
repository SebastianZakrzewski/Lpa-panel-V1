---
title: Visual UI spike review (owner prototype)
status: draft-for-owner
created: 2026-12-16
spike_branch: origin/cursor/visual-ui
spike_head: d59a58e
base: origin/integration/panel-v1
reviewers: Sally (UX), Winston (architecture)
---

# Visual UI spike review

Owner-built prototype on `origin/cursor/visual-ui` (three commits, 46 files, based on `integration/panel-v1` at `a836d42`). This document is **docs-only** input for design acceptance, a delivery story, and a separate implementation PR. It does **not** claim owner sign-off.

**References:** `EXPERIENCE.md`, `DESIGN.md`, v2 PRD delta (FR-25, FR-61, FR-114–FR-122), architecture v2 delta (AD-92, AD-97, AD-98), migration `20251216130000_e08_03_report_month_workshop_columns.sql`.

## Executive summary

| Area | Verdict |
| --- | --- |
| **Story risk** | **High** — navigation IA change (fifth nav item), route split (`/reports` vs `/months`), deferred add-workshop flow, and weakened in-app `report_month` / FR-25 validation touch AD-92 and submit RPC joins. |
| **Migration for landing spike** | **Not required** if implementation **restores** FR-25 domain validation and keeps AD-92 DB rules. No new columns or RPC shape in the spike. |
| **`report_month` recommendation** | See [Winston — report month rule](#winston--report-month-rule). |
| **Visual reference** | Spike UI is the reference for Raporty, refreshed Pulpit, and Moje warsztaty until HTML mockups are updated. |

---

## Sally — UX review

Compared spike UI to `DESIGN.md` tokens, v2 mockups, `EXPERIENCE.md`, WCAG keyboard floor (NFR-08), Polish copy patterns, and 390 px mobile behaviour.

### Raporty hub (`/reports`, SCR-RAPORTY)

| Finding | Verdict | Rationale |
| --- | --- | --- |
| Separate nav item **Raporty** and `/reports` route | **Keep** (owner intent) | Separates monthly obligations (grid, submit, zero report) from operational workshop browsing. Supersedes EXPERIENCE 2026-12-16 “four destinations / no Raport” — logged for owner review in `autonomous-decisions.md`. |
| Month tile grid + selected-month panel (workshops, submit, add) on Raporty | **Keep** | Matches prior SCR-17 “Widok miesięczny” content; moves it off `/months`. |
| Month editor still on `/reports?month=…` (unified page module) | **Keep** | One loader and breadcrumb stack; legacy `/months?month=…` redirects via `legacyMonthsPathSearchToReports`. |
| Polish titles **Raporty** / subtitle | **Keep** | Aligns with voice; verify subtitle with owner (spike copy in `report-messages.ts`). |
| Year select in header | **Keep** | Same pattern as mockups; label from messages. |
| Mobile: five bottom-bar destinations | **Change** | Five full labels at 390 px is tight. Keep five targets; verify truncation/wrap against `DESIGN.md` rail spec and run keyboard pass (NFR-08). |
| Mockup `raporty.html` | **Drop (defer)** | No cheap static mockup in this PR; **spike screens are the reference** until a mockup is added. |

### Moje warsztaty (`/months`, SCR-17 revised)

| Finding | Verdict | Rationale |
| --- | --- | --- |
| Remove month grid / tabs from Moje warsztaty | **Keep** | Grid lives on Raporty; Moje warsztaty becomes workshop-centric (calendar + list). |
| Calendar panel with highlighted delivery dates | **Keep** | Supports cross-month **listing** by calendar year; tap date opens workshop detail. Empty state when no dated workshops — good. |
| Workshop list + facility/year filters (no tabs) | **Keep** | Implements list portion of SCR-17; row opens detail dialog instead of jumping straight to SCR-07. |
| Workshop **detail dialog** + **Edytuj** → SCR-07 | **Keep** | Reduces accidental editor entry; modal focus return must follow EXPERIENCE dialog rule. |
| **+ Dodaj warsztat** on Moje warsztaty: skip SCR-22, jump to newest open month editor | **Change** | Owner deferral intent is valid, but FR-117–FR-120 requires SCR-22 when **more than one** open month. Implementation: keep spike “draft first” path using `openMonthsForPicker[0]` (newest) **only when exactly one** open month (FR-118); show SCR-22 when multiple. |
| Remove **+ Dodaj** from Raporty month panel in spike? (still present on Raporty hub) | **Keep** on Raporty | Entry (1) stays on Raporty selected-month panel per FR-114. |
| List row opens dialog, not editor | **Keep** | UX improvement; FR-101 satisfied via **Edytuj** in dialog. |
| `moje-warsztaty.html` mockup (tabs + grid) | **Change (doc)** | EXPERIENCE updated; mockup stale — spike is reference until mockup refresh. |

### Pulpit (`/pulpit`, SCR-16 expanded)

| Finding | Verdict | Rationale |
| --- | --- | --- |
| Greeting + “today” line | **Keep** | Humanises home; no FR conflict. |
| KPI cards with icons + decorative sparklines (`aria-hidden`) | **Keep** | Sparklines are decorative only — correct a11y. |
| Featured/open report card + links to Raporty | **Change** | Gap links must target **Raporty** (month tile) not old “Widok miesięczny” on `/months`. Spike partially does this; verify all backlog links. |
| Sidebar “workshops today” / upcoming list | **Keep** | Operational value; links to Moje warsztaty / editor. |
| Seasonal hero image (`hero-grudzien.png`, 1.6 MB PNG) | **Change** | Use `next/image`, WebP (or AVIF) derivatives, `priority` only if LCP; filename pattern `/images/pulpit/hero-{mm}.webp` keyed by Warsaw calendar month, fallback when asset missing. Do not ship 1.6 MB PNG. |
| No money on Pulpit | **Keep** | FR-104 respected. |
| `pulpit.html` mockup (minimal) | **Change (doc)** | Spike is reference for enriched layout. |

### Facility form layout (SCR-06)

| Finding | Verdict | Rationale |
| --- | --- | --- |
| Section cards, wider max-width, completeness hint under title | **Keep** | Matches v2 visual density; tokens already in DESIGN (cards, `rounded-xl`, `shadow-xs`). |
| No new design tokens required | **Keep** | — |

### Accessibility and focus

| Finding | Verdict | Rationale |
| --- | --- | --- |
| Month tiles as `<button>` with `disabled` | **Keep** | Keyboard reachable; ensure `aria-pressed` or `aria-current` for selection. |
| Calendar `onChange` opens first workshop on a date | **Change** | When multiple workshops share a date, spike opens only `ids[0]` — add disambiguation (list in dialog or picker) or document as acceptable v1 limitation for owner. |
| Dialog dismiss and focus return | **Keep** | Use existing modal primitives; add Playwright focus assertions. |
| Trainer pages keyboard floor | **Keep** | Extend NFR-08 coverage to `/reports`, calendar, detail dialog. |

### Polish copy

| Finding | Verdict | Rationale |
| --- | --- | --- |
| New strings in `report-messages.ts` | **Keep** | Centralised; review for imperative tone and plural forms (warsztat/warsztaty). |
| Removed month-picker copy paths on add | **Change** | Restore SCR-22 strings when implementation restores dialog for multi-open-month. |

---

## Winston — architecture review

### Routes and protection

| Finding | Verdict | Rationale |
| --- | --- | --- |
| `/reports` protected in `proxy.ts` prefix list | **Keep** | Same optimistic auth pattern as `/months` (AD-1). |
| `guardTrainerMonthsPage()` reused on `/reports` | **Keep** | Trainer-only via `notFound()` for non-trainer; consistent with `/months`. |
| No new API routes | **Keep** | Server components + existing actions. |
| Admin routes unchanged | **Keep** | — |
| Reminder mail / deep links still pointing at `/months` | **Change** | Audit `render-reminder-mail.ts` and any `/months` links: obligation months should open **Raporty** (`/reports?year=&tile=`) where UX expects submit; workshop-only links stay `/months`. Spike touched one line — verify full matrix. |

### Data loading and RLS

| Finding | Verdict | Rationale |
| --- | --- | --- |
| Hub loaders query via user-scoped Supabase client | **Keep** | RLS remains source of truth (INV-7, trainer isolation). |
| `loadRaportyHub` / `loadMojeWarsztatyHub` split | **Keep** | Clear module boundary under AD-98. |
| Month editor loads facilities + funding dictionaries on server | **Keep** | Same as existing SCR-07 pattern. |
| Workshop list repository filter by `trainer_id` | **Keep** | No service role. |

### `report_month` and database

**Current DB (AD-92, migration E08.3):**

- `report_month` stored; `delivery_date` nullable for drafts.
- CHECK: when set, `delivery_date` and `delivery_end_date` must fall in `report_month` (month truncate).
- `submit_monthly_report` joins `w.report_month = mr.month`.
- `workshops_guard_report_month`: non-admin cannot change `report_month`; delivery in another month raises exception on UPDATE.
- INSERT trigger sets `report_month` from `delivery_date` when omitted.

**Spike behaviour:**

- `resolveWorkshopReportMonth(deliveryDate, fallbackReportMonth)` — month from **start** date or editor shell month.
- NEW workshop: uses resolved month on insert; creates/gets `monthly_reports` for that month.
- UPDATE existing: keeps `input.reportMonth` from editor (no re-resolve).
- **`validateWorkshopDraftDates` no longer rejects dates outside `report_month`** (removed FR-25 message).

| Finding | Verdict | Rationale |
| --- | --- | --- |
| Derive `report_month` from `delivery_date` on **new** insert when date present | **Keep** | Aligns with INSERT trigger and AD-92. |
| Fallback to editor/shell month when draft has no dates | **Keep** | FR-111 draft without dates; month must still be known (INV-11). |
| Do not re-resolve `report_month` on every save for existing row | **Keep** | FR-61 / AD-92 lock month for non-admin. |
| Remove FR-25 validation in domain | **Change** | Restore rejection with Polish copy (historically „Data musi mieścić się w miesiącu raportu” or PRD-aligned wording) **before** DB round-trip. |
| Multi-month workshop (end in later calendar month) | **Drop** | FR-25 + DB CHECK forbid; spike does not add support — correct. |
| Edit dates into another month on draft | **Change** | Guard blocks at DB — UX should explain; optional story to delete/recreate workshop in target month (no month move). |
| Submitted month: any save | **Keep** | Already `not_found` when report submitted — spike unchanged. |

### Winston — report month rule

**Recommendation (for owner review, implementation, and domain tests):**

1. **Stored month is chosen at first insert** of the workshop row: if `delivery_date` is set, `report_month = date_trunc('month', delivery_date)`; else `report_month =` the month from the editor URL / Raporty tile / SCR-22 choice (canonical `YYYY-MM-01`).
2. **After insert, non-admin `report_month` is immutable** (AD-92, FR-61). Changing dates must keep both ends inside that month (FR-25).
3. **Domain + action layer must enforce FR-25** on save (draft and submit paths). Do not rely on Postgres exceptions alone.
4. **Do not** allow end date in a different report month than start; PRD and CHECK constraints remain.
5. **Add-workshop deferral:** saving a shell draft in the newest open month without dates is allowed; when the trainer first sets `delivery_date`, if its month ≠ stored `report_month`, **reject** with clear copy (trainer must create a new workshop in the correct month — no silent move).

This matches AD-92 and the owner spike intent (add workshop without picking month first) without weakening FR-25/FR-61.

### Deadlines, lateness, obligations, admin exports

| Finding | Verdict | Rationale |
| --- | --- | --- |
| Month classifier / obligation tiles on Raporty | **Keep** | Same domain functions; UI relocation only. |
| Lateness chips on tiles | **Keep** | FR-32 unchanged. |
| Zero report from Raporty panel | **Keep** | Existing actions. |
| Admin matrix / export keyed on `monthly_reports.month` + `workshops.report_month` | **Keep** | No export schema change; workshop row still tied to report month. |
| Pulpit counters by `report_month` in year | **Keep** | `computePulpitYearCounts` unchanged semantically. |

### Assets and performance

| Finding | Verdict | Rationale |
| --- | --- | --- |
| 1.6 MB PNG hero | **Change** | `next/image`, responsive sizes, WebP (quality ~80), max width ~1200px; month-specific basename `hero-{mm}`. |
| `resolvePulpitHeroArt` month key | **Keep** | December-only asset in spike — acceptable; add assets per month over time. |

---

## Consolidated keep / change / drop

**Keep:** Raporty nav and `/reports` hub; month grid + submit on Raporty; Moje warsztaty calendar + filtered list + detail dialog; expanded Pulpit (greeting, KPIs, sidebar workshops, featured report); facility form card layout; route protection pattern; RLS-based loaders; deferred draft with `resolveWorkshopReportMonth` on **new** rows; `next/image` for hero (with optimised assets).

**Change:** Restore SCR-22 when multiple open months (add-workshop); restore FR-25 domain validation and user-facing copy; fix deep links (gaps → Raporty, reminders audit); hero asset pipeline (WebP, size); five-item mobile nav verification; multi-workshop same-day calendar disambiguation; update mockups/docs to spike reference; implementation story and E08-07/E08-08 requirements alignment.

**Drop:** Removing FR-25 validation entirely; allowing cross-month end dates; shipping raw 1.6 MB PNG; claiming four nav destinations without owner-approved fifth item.

---

## Relationship to epic-panel-lpa-v2 stories

Stories 7 (Moje warsztaty), 8 (Pulpit), and 12 (design application) assumed merged IA in EXPERIENCE before this spike. Landing the spike needs story **13** (see tickets) and owner acceptance of IA delta before `refined: true` on affected stories.

---

## Next steps

1. Owner reviews decisions in `autonomous-decisions.md` (flagged **for owner review**).
2. Accept or amend EXPERIENCE / UX doc updates in this PR.
3. Implementation agent executes story 13 on a **new** branch (not the spike branch), with full gates and **no live DB apply**.