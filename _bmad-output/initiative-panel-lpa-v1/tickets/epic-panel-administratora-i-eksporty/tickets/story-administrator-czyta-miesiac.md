---
id: 1
type: story
title: "Administrator czyta miesiąc"
parent: epic-panel-administratora-i-eksporty
covers: ["FR-41", "FR-42", "FR-43", "FR-44", "FR-45", "FR-53", "FR-54", "FR-55", "FR-69", "NFR-01", "NFR-05", "NFR-07"]
okrs: ["OKR-2"]
invariants: ["INV-6", "INV-7", "INV-9"]
context:
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md
  - _bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-administratora-i-eksporty/EXPERIENCE.md
  - _bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-administratora-i-eksporty/joint-e06.md
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/macierz-administratora.html
  - _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md
after: ['4.1', '3.1', '2.2', '1.2']
refined: true
hitl: false
risk: medium
---

# Administrator czyta miesiąc

## Description

An administrator reads the month matrix, opens a submitted report, and does not see a draft body. The command menu navigates. The facility list stays on E02.

## Requirements

- **E06-REQ-01 — Admin home:** WHEN the session has the admin role, the panel shall open /admin.
- **E06-REQ-02 — Matrix route:** WHEN the session has the admin role, the panel shall open /admin/matrix.
- **E06-REQ-03 — Trainers route:** WHEN the session has the admin role, the panel shall open /admin/trainers.
- **E06-REQ-04 — Dual role:** WHEN the account has both roles, the panel shall open those routes with no shell flag.
- **E06-REQ-05 — Trainer denied:** IF the session lacks the admin role, THEN the panel shall show „Nie znaleziono.”
- **E06-REQ-06 — No trainer rows:** IF a trainer session opens /admin/matrix, THEN the panel shall render no matrix rows.
- **E06-REQ-07 — Anonymous:** IF the session is anonymous, THEN the panel shall open login.
- **E06-REQ-08 — Page size:** The matrix shall show 25 trainers on one page.
- **E06-REQ-09 — Page param:** The matrix shall read the page from the page param only.
- **E06-REQ-10 — Trainer order:** The matrix shall order trainers by created_at descending, then by id.
- **E06-REQ-11 — Last page:** IF page is past the last page, THEN the panel shall redirect to the last page.
- **E06-REQ-12 — Page reports:** The matrix shall load monthly reports only for trainers on that page.
- **E06-REQ-13 — Classifier:** The server shall call classifyMonths for each trainer on that page.
- **E06-REQ-14 — One classifier:** The server shall not add another month classifier.
- **E06-REQ-15 — Null month:** WHEN first_reporting_month is null, the matrix shall show no month cells on that row.
- **E06-REQ-16 — Registration date:** The matrix shall show created_at as the registration date.
- **E06-REQ-17 — Month param:** The admin shell shall read the selected month from the month param.
- **E06-REQ-18 — No sort:** The matrix shall not read a sort param.
- **E06-REQ-19 — No status param:** The matrix shall not read a status param.
- **E06-REQ-20 — Year columns:** From 1024 px the matrix shall show columns from January of the selected year through the selected month.
- **E06-REQ-21 — Column floor:** The matrix shall not show a column before 2026-01.
- **E06-REQ-22 — Narrow cards:** Below 1024 px the matrix shall show one card per trainer for the selected month.
- **E06-REQ-23 — Stage chip:** The matrix shall show Szkic, Złożony, or Brak.
- **E06-REQ-24 — Kind chip:** IF the stage is not Brak, THEN the matrix shall show the kind chip.
- **E06-REQ-25 — No kind:** IF the stage is Brak, THEN the matrix shall omit the kind chip.
- **E06-REQ-26 — Timing chip:** The matrix shall show the timing word classifyMonths returns.
- **E06-REQ-27 — No late sentence:** The matrix shall not show the trainer late sentence.
- **E06-REQ-28 — No backlog sentence:** The matrix shall not show the trainer backlog sentence.
- **E06-REQ-29 — Draft sentence:** IF the stage is Szkic, THEN the matrix shall show „Szkic. Treść jest niewidoczna.”
- **E06-REQ-30 — Draft link:** IF the stage is Szkic, THEN the matrix shall not link to SCR-09.
- **E06-REQ-31 — Brak link:** IF the stage is Brak, THEN the matrix shall not link to SCR-09.
- **E06-REQ-32 — Open link:** IF the stage is Złożony, THEN the matrix shall link „Otwórz” to SCR-09.
- **E06-REQ-33 — No draft workshops:** IF the report is a draft, THEN the matrix query shall not select workshops.
- **E06-REQ-34 — No draft documents:** IF the report is a draft, THEN the matrix query shall not select documents.
- **E06-REQ-35 — No draft count:** IF the report is a draft, THEN the matrix shall not show a child count.
- **E06-REQ-36 — No draft fee:** IF the report is a draft, THEN the matrix shall not show a fee.
- **E06-REQ-37 — Read-only:** The SCR-09 screen shall show submitted fields and no edit control.
- **E06-REQ-38 — No accept:** The SCR-09 screen shall not offer accept.
- **E06-REQ-39 — No return:** The SCR-09 screen shall not offer return.
- **E06-REQ-40 — No rate:** The SCR-09 screen shall not show the unit rate.
- **E06-REQ-41 — Fee format:** The SCR-09 screen shall format the fee with pl-PL, PLN, and two fraction digits.
- **E06-REQ-42 — Null fee:** IF the frozen amount is null, THEN the SCR-09 screen shall show „Kwota niedostępna”.
- **E06-REQ-43 — Focus return:** WHEN the administrator closes SCR-09, the panel shall return focus to that cell.
- **E06-REQ-44 — Submitted URL:** WHEN the report is submitted, the panel shall issue a 60-second signed download URL.
- **E06-REQ-45 — Admin JWT:** The panel shall mint that URL with the admin JWT.
- **E06-REQ-46 — No service role:** The read path shall not import the service-role client.
- **E06-REQ-47 — Draft URL:** IF the report is a draft, THEN the panel shall not issue a download URL.
- **E06-REQ-48 — Storage policy:** The panel shall add an admin Storage SELECT only where the report is submitted.
- **E06-REQ-49 — Overview counts:** The overview shall count stages for the selected month.
- **E06-REQ-50 — Overview body:** The overview shall not show a draft workshop body.
- **E06-REQ-51 — Trainer filter:** The trainer table shall filter by the selected month and by status.
- **E06-REQ-52 — Filter miss:** IF that filter matches nothing, THEN the panel shall show „Nic nie pasuje.”
- **E06-REQ-53 — Clear filter:** The trainer table shall offer „Wyczyść filtr”.
- **E06-REQ-54 — Menu keys:** From 1024 px the shell shall open the command menu on Ctrl+K or Cmd+K.
- **E06-REQ-55 — Menu nav:** The command menu shall navigate to overview, matrix, trainers, and facilities.
- **E06-REQ-56 — Facilities link:** The command menu shall link to /admin/facilities.
- **E06-REQ-57 — No add trainer:** The command menu shall not offer an add-trainer action.
- **E06-REQ-58 — No block:** The command menu shall not offer an account block.
- **E06-REQ-59 — Menu Esc:** WHEN Esc closes the command menu, the panel shall return focus to the opener.
- **E06-REQ-60 — Menu miss:** IF the menu query matches nothing, THEN the panel shall show „Nic nie pasuje.”
- **E06-REQ-61 — No menu narrow:** Below 1024 px the shell shall not mount the command menu.
- **E06-REQ-62 — Pager label:** The matrix pager shall show „Strona {n} z {m}”.
- **E06-REQ-63 — Pager buttons:** The matrix pager shall offer „Poprzednia” and „Następna”.
- **E06-REQ-64 — No rate screen:** The admin shell shall not offer a rate screen.
- **E06-REQ-65 — No accounting role:** The panel shall not add an accounting role.
- **E06-REQ-66 — Empty matrix:** IF the trainer list is empty, THEN the matrix shall show „Brak trenerów.”
- **E06-REQ-67 — Read error:** IF the matrix read fails, THEN the panel shall show „Nie udało się wczytać danych.”
- **E06-REQ-68 — Card Esc:** WHEN Esc closes the narrow preview, the panel shall return focus to that card.
- **E06-REQ-69 — Cell name:** The matrix cell name shall include the company, the month, and the chip words.
- **E06-REQ-70 — Caption:** The matrix table shall include a caption.
- **E06-REQ-71 — Blank company:** IF company_name is empty, THEN the matrix shall show „Profil bez nazwy firmy”.
- **E06-REQ-72 — Keyboard:** The matrix shall move keyboard focus through cells in visual order.
- **E06-REQ-73 — Same fields:** The SCR-09 screen shall show the submitted fields the trainer screen shows.
- **E06-REQ-74 — Pane focus:** From 1024 px the side preview shall not trap focus.
- **E06-REQ-75 — Session columns:** The trainer table shall drop hidden columns when the session ends.

## Invariants & Boundaries

- Binding invariants: no accept (INV-6), draft body hidden (INV-7), no accounting role (INV-9).
- Must not change: `classifyMonths` (AD-62), the frozen fee (AD-50, AD-57), or `/admin/facilities` (AD-38).
- Non-goal: the two workbooks. Story 2 owns the downloads.
- Non-goal: phase-2 policy removal. The spine owns that gate.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E06-REQ-13, E06-REQ-14, E06-REQ-15, E06-REQ-26 | One page of trainers, one null `first_reporting_month`, an injected clock | `classifyMonths` runs once per trainer on that page. A null month has no cells. Chip words match the function | Vitest unit |
| E06-REQ-33, E06-REQ-34, E06-REQ-35, E06-REQ-36, E06-REQ-44, E06-REQ-47 | A draft with workshops and a submitted report, admin JWT, on ephemeral Supabase | The grid has no draft children and no draft fee. A signed URL exists only for the submitted file | Vitest integration |
| E06-REQ-05, E06-REQ-06, E06-REQ-07 | A trainer session and an anonymous session on `/admin/matrix` | „Nie znaleziono.” with no rows, or login. Addresses use `@example.com` | Vitest integration |
| E06-REQ-20, E06-REQ-22, E06-REQ-32, E06-REQ-43, E06-REQ-54, E06-REQ-68, E06-REQ-72 | Admin at 1280 px, then at 800 px | Table with month columns, then cards. „Otwórz” returns focus to the cell. Esc returns focus to the card | Playwright |

Verify: On a desktop viewport an administrator opens a submitted report from the matrix, and a draft cell shows no workshop body.

## References

- parent — _bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-administratora-i-eksporty/epic-panel-administratora-i-eksporty.md
- design — _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md
- design — _bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-administratora-i-eksporty/EXPERIENCE.md#screens-and-routes
- design — _bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-administratora-i-eksporty/EXPERIENCE.md#key-flows
- design — _bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-administratora-i-eksporty/EXPERIENCE.md#state-patterns
- design — _bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-administratora-i-eksporty/EXPERIENCE.md#component-patterns
- design — _bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-administratora-i-eksporty/EXPERIENCE.md#microcopy-and-accessibility
- architecture — _bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-administratora-i-eksporty/joint-e06.md#ad-80--matrix-page
- architecture — _bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-administratora-i-eksporty/joint-e06.md#ad-82--matrix-url
- architecture — _bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-administratora-i-eksporty/joint-e06.md#ad-87--submitted-file-url
- architecture — _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md#testing-standard

## Notes

- Decision: 2026-12-14 05:52 Europe/Warsaw — Story draft. `refined: false` until the owner approves the text. The plan stays `draft`. Depends on E04 story 1, E03 story 1, E02 story 2, and E01 story 2.
- Decision: 2026-12-14 06:01 Europe/Warsaw — Owner approved this story. `refined: true`. The plan is `ready-for-dev`. Work has not started. It still waits on E04 story 1, E03 story 1, E02 story 2, and E01 story 2.
- Assumption: The matrix mock's extra locked sentence and its 800 px breakpoint are dropped. The joint note wins.
- Open question: The null `first_reporting_month` count stays on E04. This story shows no month cells for that row.
- Risk: medium. A draft query that selects workshops would show a body the administrator must not see.
- Decision: 2026-12-15 — Coder implemented SCR-08/14/15/09, AD-87 storage policy, and command-menu navigation on branch `cursor/story-administrator-czyta-miesiac-2b2a`. AD-81 indexes deferred pending owner baseline pull.
- Decision: 2026-12-15 — REQ verification matrix for all E06-REQ-01..75: `docs/engineering/implementation/e06-req-verification-matrix.md` (updated on CI fix push).
