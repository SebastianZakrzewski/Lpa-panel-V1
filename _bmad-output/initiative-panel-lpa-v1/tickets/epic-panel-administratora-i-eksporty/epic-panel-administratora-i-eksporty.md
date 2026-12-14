---
type: epic
title: "Panel administratora i eksporty"
parent: initiative-panel-lpa-v1
covers: ["CAP-7", "E06"]
okrs: ["OKR-2", "OKR-3"]
invariants: ["INV-6", "INV-7", "INV-9"]
sources:
  - _bmad-output/initiative-panel-lpa-v1/initiative-panel-lpa-v1.md
  - _bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v1.md
companions:
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md
  - _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md
  - _bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-administratora-i-eksporty/joint-e06.md
  - _bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-administratora-i-eksporty/EXPERIENCE.md
after:
  - epic-konto-i-profil-trenera
  - epic-placowki-trenera
  - epic-raport-miesiaca-i-warsztaty
  - epic-terminy-i-statusy
refined: true
risk: medium
---

# Panel administratora i eksporty

## Description

CAP-7. An administrator sees the trainer-by-month matrix, reads a report only after submit, and downloads two whole-month `.xlsx` files in one click each. The command menu stays here. The facility list is read-only; FR-70 stays on E02. This epic is the OKR-1 instrument and is not an OKR-1 owner. Both stories are approved. This epic is refined.

## Outcome

Administrator widzi macierz, czyta treść dopiero po przesłaniu i pobiera dwa zestawienia.

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-2 | Czy administrator zbiera raporty miesięczne mailem | Tak | Brak progu w źródle | Nie zbiera (KS-2) | Jak Good | Brak maila jako kanału raportu miesiąca. | story 1, approved 2026-12-14 06:01 Europe/Warsaw |
| OKR-3 | Czy zestawienie do rozliczeń powstaje jednym kliknięciem | Ręczna praca | Brak progu w źródle | Tak (KS-3) | Jak Good | Eksport miesiąca w E06. | story 2, approved 2026-12-14 06:01 Europe/Warsaw |

## Invariants

- **INV-6 — Brak akceptacji:** Administrator shall nie akceptować raportu.
- **INV-7 — Treść robocza:** IF raport jest wersją roboczą, THEN panel shall ukryć jego treść przed administratorem.
- **INV-9 — Brak księgowości:** Panel shall nie tworzyć roli księgowości.

## Requirements

Parent PRD clauses this epic owns. Story files hold the journey detail. OKR-2 and OKR-3 have no numeric band. OKR-1 stays on E01–E05. This epic supplies the matrix that measures it.

- **FR-41 (OKR-2) — Tabela:** Panel shall pokazać administratorowi tabelę trenerzy na miesiące.
- **FR-42 (OKR-2) — Status w komórce:** Panel shall wstawić w komórkę tabeli status raportu.
- **FR-43 (OKR-2) — Tylko status:** IF raport jest wersją roboczą, THEN panel shall pokazać administratorowi tylko status.
- **FR-44 (OKR-2) — Treść po złożeniu:** IF raport jest przesłany, THEN panel shall pokazać administratorowi treść raportu.
- **FR-45 — Bez edycji:** Administrator shall nie edytować raportu trenera.
- **FR-46 (OKR-3) — Lista warsztatów:** Panel shall wyeksportować listę warsztatów wybranego miesiąca.
- **FR-47 — Kolumny warsztatu:** Panel shall ująć w wierszu warsztatu trenera, placówkę, daty, model, dzieci, godziny i opłatę.
- **FR-48 (OKR-3) — Zestawienie:** Panel shall wyeksportować zestawienie miesiąca w wierszu na trenera.
- **FR-49 — Sumy odpłatne:** Panel shall podać sumę godzin zlecenia KF oraz dzieci i licencję modelu odpłatnego.
- **FR-50 — Dzieci nieodpłatne:** Panel shall podać sumę dzieci realizacji nieodpłatnej.
- **FR-51 — Wiersz zerowy:** Panel shall dodać wiersz trenera z raportem zerowym i jego statusem.
- **FR-52 — Wiersz braku:** Panel shall dodać wiersz trenera bez raportu, ze statusem braku.
- **FR-53 — Bez blokady:** Panel shall nie dawać administratorowi blokady konta.
- **FR-54 — Bez stawki:** Panel shall nie dawać administratorowi konfiguracji stawki.
- **FR-55 — Bez księgowości:** Panel shall nie tworzyć roli księgowości.
- **FR-67 (OKR-3) — Plik xlsx:** Panel shall zapisać oba eksporty miesiąca jako plik .xlsx.
- **FR-69 — Data rejestracji:** Panel shall pokazać administratorowi datę rejestracji trenera.
- **NFR-01 — Liczba dzieci:** Panel shall przechowywać liczbę dzieci bez danych osobowych uczestnika.
- **NFR-05 — Klawiatura:** Panel shall umożliwić klawiaturą rejestrację, złożenie raportu i odczyt macierzy.
- **NFR-06 (OKR-3) — Jedno kliknięcie:** Panel shall oddać zestawienie rozliczeń jednym kliknięciem.
- **NFR-07 — Logowanie:** Panel shall wymagać logowania przed danymi trenera i administratora.

## Done when

- OKR-2 Good is no email collection. OKR-3 Good is one click per `.xlsx` file. The matrix is the instrument for the filing share. This epic does not own that measure.
- The matrix shows trainers by month, with stage in the cell and the registration date on the row (FR-41, FR-42, FR-69).
- A draft shows status only. A submitted report opens read-only (INV-7, FR-43–FR-45).
- Each of the two `.xlsx` files downloads in one click for the selected month and includes a zero row and a missing row (FR-46–FR-52, FR-67, NFR-06).
- There is no account block, no rate screen, and no accounting role (INV-9, FR-53–FR-55).
- The command menu, from 1024 px, navigates and starts those two exports (D-UX-10).
- Every facility is visible read-only. FR-70 remains on E02.

## Boundaries

- Non-goal: owning facility records. E02 owns FR-70.
- Non-goal: phase-2 policy removal. That is the initiative Done when gate, run by the owner after rollout.
- Non-goal: OKR-1 ownership. This epic supplies the matrix that measures it.
- Touch point: submitted, zero, and missing reports from E03.
- Touch point: stage, kind, and timing from E04.

## References

- parent — `_bmad-output/initiative-panel-lpa-v1/initiative-panel-lpa-v1.md`, Capabilities CAP-7
- prd — `_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v1.md`, Epic map E06
- ux — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md`, UJ-5, Command menu
- architecture — `_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md`, AD-11, AD-14, AD-15
- joint note — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-administratora-i-eksporty/joint-e06.md`
- ux — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-administratora-i-eksporty/EXPERIENCE.md`

## Notes

- Decision: 2026-12-14 — FR-70 stays on E02. This epic needs the read-only view and does not take the requirement.
- Decision: 2026-12-14 — The admin command menu stays in this epic (D-UX-10). It is not a seventh epic.
- Decision: 2026-12-14 05:52 Europe/Warsaw — Owner accepted the E06 pack and chose one short joint note plus an INV-7 / NFR-06 check, instead of separate full architecture and UX reviews. Local decisions are AD-80 through AD-87, including AD-87. AD-88 through AD-93 stay reserved. The spine file is not edited.
- Decision: 2026-12-14 05:52 Europe/Warsaw — G11's phase-2 line means no blanket admin read. AD-87 adds a phase-1 Storage SELECT for files of submitted reports only. A 60-second signed URL uses the admin JWT. FR-44 works before cutover.
- Decision: 2026-12-14 05:52 Europe/Warsaw — Two story drafts. Story 1 depends on E04 story 1, E03 story 1, E02 story 2, and E01 story 2. Story 2 depends on story 1 and on E03 story 1. Plans stay `draft`. This epic stays `refined: false` until the owner approves both stories.
- Decision: 2026-12-14 06:01 Europe/Warsaw — Owner approved both story drafts. Both stories are `refined: true`. This epic is `refined: true`. Plans are `ready-for-dev`. Work has not started.
- Source conflict: The spine says admin tables paginate, sort, and filter in the URL. AD-82 keeps SCR-08 on `page` and `month` only. SCR-15 keeps month and status. This pass does not edit the spine.
- Source conflict: The matrix mock adds a locked sentence and breaks at 800 px. The joint note drops both. The system breakpoint stays 1024 px.
- Waits on epic-konto-i-profil-trenera because: a dual-role account uses the E01 switcher before it opens Administracja.
- Waits on epic-placowki-trenera because: the read-only facility list is E02's record. The command menu only links to it.
- Waits on epic-raport-miesiaca-i-warsztaty because: a submitted report, a zero report, and a missing month come from E03. The frozen fee stays the E03 integer.
- Waits on epic-terminy-i-statusy because: the matrix paints the chip words from `classifyMonths`.
- Open question: After the baseline pull, which of the three indexes in AD-81 are missing? Owner. Counts only. No row contents.
- Open question: The Foundation trainer list stays outside the repo. OKR-1 stays uncounted until that list exists. Foundation.
- Open question: Count of trainers with a null `first_reporting_month`. Owner, on E04. Counts only.
- Open question: Phase-2 cutover and the erasure procedure stay with the owner. Retention stays D6, with the Foundation. Not this epic's stories.
