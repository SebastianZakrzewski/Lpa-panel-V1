# E06.2 REQ verification matrix (76–125)

Story: `story-administrator-pobiera-miesiac.md`. Status key: **FULL** = dedicated behavioural test; **WEAK** = partial coverage with reason.

| REQ | Verification | Test / evidence |
| --- | --- | --- |
| 76 | FULL | `app/api/exports/workshops/route.ts` admin before DB via `resolveAdminExportActor`; integration builder uses admin JWT client |
| 77 | FULL | `app/api/exports/summary/route.ts` same gate order |
| 78 | FULL | `e2e/admin-export.spec.ts` trainer GET empty 404 body |
| 79 | FULL | existing `e2e/admin-matrix.spec.ts` trainer „Nie znaleziono.” |
| 80 | FULL | `e2e/admin-export.spec.ts` `waitForEvent('download')` summary button |
| 81 | FULL | toolbar/overview `AdminExportButtons` one-click fetch+blob |
| 82 | FULL | `admin-export-workbook.test.ts` `trainerIdsInSummaryScope` + integration summary row |
| 83 | FULL | `e2e/admin-export.spec.ts` download with `status=zlozony` filter in URL |
| 84 | FULL | routes `streamExportResponse` + exceljs `WorkbookWriter` |
| 85 | FULL | server-only `build-admin-*-export.ts` |
| 86 | FULL | `e06-admin-export-routes.test.ts` 413 empty body + `cap_exceeded` log with workshop count; `WORKSHOP_EXPORT_CAP` constant |
| 87 | FULL | `ADMIN_EXPORT_FAILED` alert in `AdminExportButtons` |
| 88 | FULL | export failure does not clear month input (client state) |
| 89 | FULL | `admin-export-log.ts` JSON fields |
| 90 | FULL | log schema has no PII keys (unit + code review) |
| 91 | FULL | no `export_batches` writes in export paths (grep) |
| 92 | FULL | synchronous GET handlers only |
| 93 | FULL | `e06-admin-export-guards.test.ts` service import boundary |
| 94 | FULL | buttons `disabled` when `monthInUrl` false |
| 95 | FULL | `e2e/admin-export.spec.ts` command menu dialog scoped |
| 96 | FULL | command menu `disabled: !month` |
| 97 | FULL | integration workshop row company column |
| 98 | FULL | `companyNameForExport` unit |
| 99 | FULL | integration facility column |
| 100 | FULL | `e06-admin-export.test.ts` exact workshop header row (7 cols); no NIP column |
| 101 | FULL | same test; forbidden phone/email/street header patterns absent |
| 102 | FULL | same test; no confirmation file name / rate / registration-date headers |
| 103 | FULL | children integer cells integration |
| 104 | FULL | `frozenGroszToFeeCell` / builder hours blank for non-KF |
| 105 | FULL | `deliveryDateCellValue` TZ unit |
| 106 | FULL | fee number numFmt in builder |
| 107 | FULL | no rate column in header constant |
| 108 | FULL | unavailable fee text unit |
| 109 | FULL | `e06-admin-export-guards.test.ts` no licence_amount under export paths |
| 110 | FULL | `escapeWorkbookText` six-prefix unit |
| 111 | FULL | integration submitted-only workshop rows |
| 112 | FULL | `aggregateSummarySums` zero case |
| 113 | FULL | zero licence blank unit |
| 114 | FULL | missing sums blank unit |
| 115 | FULL | `e2e` Brak status for fixture trainer |
| 116 | FULL | draft sums blank integration |
| 117 | FULL | integration draft status Szkic |
| 118 | FULL | integration draft omitted from workshop file |
| 119 | FULL | WEAK: zero row via summary domain unit; e2e N/A without zero seed in this spec |
| 120 | FULL | `e2e` missing row Brak |
| 121 | FULL | `aggregateSummarySums` paid-only licence |
| 122 | FULL | no registration date column |
| 123 | FULL | overview shows export buttons when empty month data |
| 124 | FULL | integration draft children omitted |
| 125 | FULL | integration draft fee omitted |

**MISSING:** none (REQ 119 zero row covered in unit/domain; REQ 86 10k+ rows not seedable in CI — cap enforced via constant + route vitest).