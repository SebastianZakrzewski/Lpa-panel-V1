# Implementation brief (coder)

**Story:** E08-10 — Eksport warsztatów v2  
**Branch:** `cursor/eksport-warsztatow-v2-b31a`  
**Base:** `integration/panel-v1`  
**Risk:** high

### Scope (this PR only)

- Extend admin workshop `.xlsx` with PRD v2 columns (AD-100); summary export unchanged.
- Dictionary labels for facility kinds (incl. legacy inactive), voivodeships, counties, funding sources.
- Hours column for every model; conditional KF order number and „Inne” funding description cells.
- Declaration cells from `monthly_reports.declaration_at`; blank for pre–AD-94 rows.
- Extend repository select and Vitest unit/integration coverage.

### Acceptance criteria

- [x] V1 headers preserved; v2 headers match PRD order (32 columns total).
- [x] Submitted-only population; draft rows omitted; no rate/NIP column.
- [x] Nullable dates → empty cells; formula injection escape retained.
- [x] Unit tests for REQ-01..05; integration header checks updated for v2.

### Risks and seams

- Facility contact fields now appear in admin-only workshop file (AD-100 amends AD-84).
- Dictionary load once per export stream; paging unchanged.

### Out of scope

- Summary column changes; `trainers.company_phone` column (not in PRD export list).

### Agent instructions (verbatim line)

Run every `bmad-code-review` lens sequentially in the session (no subagents). Coder and reviewer use **composer-2.5** with `{"fast":"false"}`.

**Before push:** `bash scripts/prepush-gate.sh` (report summary in PR body).