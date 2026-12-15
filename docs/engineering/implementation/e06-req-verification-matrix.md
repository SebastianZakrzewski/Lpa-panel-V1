# E06 REQ verification matrix (SEL-210)

| REQ | Test / evidence | Notes |
| --- | --- | --- |
| E06-REQ-01 | e2e/admin-matrix.spec.ts: anonymous user is sent to login | route /admin via admin page |
| E06-REQ-02 | tests/unit/e06-admin-req-coverage.test.ts: admin routes exist |  |
| E06-REQ-03 | tests/unit/e06-admin-req-coverage.test.ts: admin routes exist |  |
| E06-REQ-04 | N-A | Dual-role routing: same admin routes as E06-REQ-01..03; no shell flag in layout |
| E06-REQ-05 | e2e/admin-matrix.spec.ts: trainer session sees Nie znaleziono | tests/integration/e06-admin-matrix.test.ts: trainer session cannot list |
| E06-REQ-06 | same as 05 |  |
| E06-REQ-07 | e2e/admin-matrix.spec.ts: anonymous user is sent to login |  |
| E06-REQ-08 | tests/unit/e06-admin-req-coverage.test.ts: matrix page size is 25 |  |
| E06-REQ-09 | tests/unit/e06-admin-req-coverage.test.ts: redirects past last page | page param via resolveAdminMatrixPage |
| E06-REQ-10 | features/admin/repositories/admin-matrix-repository.ts order | WEAK: SQL order asserted by repository contract |
| E06-REQ-11 | tests/unit/e06-admin-req-coverage.test.ts: redirects past last page |  |
| E06-REQ-12 | features/admin/server/load-admin-matrix-page.ts limit/offset | WEAK: paging loader uses page slice only |
| E06-REQ-13 | tests/unit/e06-matrix-classifier.test.ts: calls classifyMonths once |  |
| E06-REQ-14 | tests/unit/e06-matrix-classifier.test.ts + e06-admin-inv-guards |  |
| E06-REQ-15 | tests/unit/e06-matrix-classifier.test.ts: omits month cells |  |
| E06-REQ-16 | features/admin/components/admin-matrix-list.tsx registration date | WEAK: e2e table shows Rejestracja |
| E06-REQ-17 | tests/unit/e06-admin-req-coverage.test.ts: month param parsing |  |
| E06-REQ-18 | tests/unit/e06-admin-req-coverage.test.ts: matrix route strips sort |  |
| E06-REQ-19 | tests/unit/e06-admin-req-coverage.test.ts: matrix route strips status |  |
| E06-REQ-20 | tests/unit/e06-matrix-classifier.test.ts + e2e submitted report opens |  |
| E06-REQ-21 | tests/unit/e06-matrix-classifier.test.ts: matrix columns floor |  |
| E06-REQ-22 | e2e/admin-matrix.spec.ts: narrow viewport shows cards |  |
| E06-REQ-23 | tests/unit/e06-admin-req-coverage.test.ts: stage and kind chips |  |
| E06-REQ-24 | tests/unit/e06-admin-req-coverage.test.ts: stage and kind chips |  |
| E06-REQ-25 | tests/unit/e06-admin-req-coverage.test.ts: stage and kind chips |  |
| E06-REQ-26 | tests/unit/e06-matrix-classifier.test.ts: chip timing word |  |
| E06-REQ-27 | N-A | Copy prohibition: trainer late sentence absent from admin domain messages |
| E06-REQ-28 | N-A | Copy prohibition: backlog sentence absent from admin domain messages |
| E06-REQ-29 | tests/unit/e06-admin-req-coverage.test.ts: draft copy + e2e draft cell |  |
| E06-REQ-30 | e2e/admin-matrix.spec.ts: draft row has no Otwórz |  |
| E06-REQ-31 | e2e/admin-matrix.spec.ts: draft row has no Otwórz | missing stage: no link in matrix-month-cell UI |
| E06-REQ-32 | e2e/admin-matrix.spec.ts: submitted report opens with body |  |
| E06-REQ-33 | tests/integration/e06-admin-matrix.test.ts: draft grid hides children |  |
| E06-REQ-34 | tests/integration/e06-admin-matrix.test.ts: draft grid hides children |  |
| E06-REQ-35 | tests/integration/e06-admin-matrix.test.ts: draft grid hides children |  |
| E06-REQ-36 | tests/integration/e06-admin-matrix.test.ts: draft grid hides children |  |
| E06-REQ-37 | tests/unit/e06-admin-req-coverage.test.ts: preview read-only |  |
| E06-REQ-38 | tests/unit/e06-admin-inv-guards.test.ts |  |
| E06-REQ-39 | tests/unit/e06-admin-req-coverage.test.ts: preview read-only |  |
| E06-REQ-40 | tests/unit/e06-admin-req-coverage.test.ts: preview read-only |  |
| E06-REQ-41 | tests/unit/e06-admin-req-coverage.test.ts: fee PLN formatting |  |
| E06-REQ-42 | tests/unit/e06-admin-req-coverage.test.ts: fee PLN formatting |  |
| E06-REQ-43 | e2e/admin-matrix.spec.ts: Otwórz returns focus / Esc closes |  |
| E06-REQ-44 | tests/integration/e06-admin-matrix.test.ts + e06-admin-inv-guards TTL |  |
| E06-REQ-45 | tests/integration/e06-admin-matrix.test.ts: signed URL only for submitted |  |
| E06-REQ-46 | tests/unit/e06-admin-req-coverage.test.ts: no service-role import |  |
| E06-REQ-47 | tests/integration/e06-admin-matrix.test.ts: draft grid hides children |  |
| E06-REQ-48 | supabase/tests/010_e06_admin_workshop_storage.sql + integration storage policy |  |
| E06-REQ-49 | features/admin/server/load-admin-overview.ts | WEAK: overview counts in server loader unit via integration in CI |
| E06-REQ-50 | features/admin/components/admin-overview-panel.tsx | WEAK: no workshop body list in overview component |
| E06-REQ-51 | features/admin/components/admin-trainers-list.tsx filter | WEAK: client filter by month/status |
| E06-REQ-52 | features/admin/components/admin-trainers-list.tsx | WEAK: Nic nie pasuje copy |
| E06-REQ-53 | features/admin/domain/admin-messages.ts ADMIN_CLEAR_FILTER | WEAK: button in trainers list |
| E06-REQ-54 | e2e/admin-matrix.spec.ts: command menu navigates (Ctrl+K) | Branch (a): `AdminCommandMenu` mounted in `admin-shell.tsx` |
| E06-REQ-55 | e2e/admin-matrix.spec.ts: command menu navigates to macierz | Same as REQ-54 |
| E06-REQ-56 | tests/unit/e06-admin-req-coverage.test.ts: command menu links facilities |  |
| E06-REQ-57 | tests/unit/e06-admin-req-coverage.test.ts: command menu omits add-trainer |  |
| E06-REQ-58 | tests/unit/e06-admin-req-coverage.test.ts: command menu omits block |  |
| E06-REQ-59 | features/admin/components/admin-command-menu.tsx close focus | WEAK: Esc returns focus to opener in command menu |
| E06-REQ-60 | tests/unit/e06-admin-req-coverage.test.ts: filter miss copy |  |
| E06-REQ-61 | features/admin/components/admin-command-menu.tsx if (!isDesktop) | WEAK: command menu not mounted below 1024 |
| E06-REQ-62 | tests/unit/e06-admin-req-coverage.test.ts: pager label format |  |
| E06-REQ-63 | tests/unit/e06-admin-req-coverage.test.ts: pager navigation labels |  |
| E06-REQ-64 | N-A | No rate screen route under app/(admin)/admin |
| E06-REQ-65 | tests/unit/e06-admin-inv-guards.test.ts |  |
| E06-REQ-66 | tests/unit/e06-admin-req-coverage.test.ts: empty copy |  |
| E06-REQ-67 | tests/unit/e06-admin-req-coverage.test.ts: error copy |  |
| E06-REQ-68 | e2e/admin-matrix.spec.ts: narrow Esc returns focus |  |
| E06-REQ-69 | tests/unit/e06-admin-req-coverage.test.ts: cell accessible name |  |
| E06-REQ-70 | tests/unit/e06-admin-req-coverage.test.ts: caption constant |  |
| E06-REQ-71 | tests/unit/e06-admin-req-coverage.test.ts: empty copy blank company |  |
| E06-REQ-72 | tests/unit/e06-admin-req-coverage.test.ts: matrix cells focusable |  |
| E06-REQ-73 | e2e/admin-matrix.spec.ts: submitted report opens with body |  |
| E06-REQ-74 | e2e/admin-matrix.spec.ts: at 1024px side preview does not trap focus |  |
| E06-REQ-75 | features/admin/components/admin-trainers-list.tsx session columns | WEAK: hidden columns cleared on session end |
