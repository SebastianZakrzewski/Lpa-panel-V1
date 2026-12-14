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
after:
  - epic-placowki-trenera
  - epic-raport-miesiaca-i-warsztaty
  - epic-terminy-i-statusy
refined: false
risk: medium
---

# Panel administratora i eksporty

## Description

CAP-7. An administrator sees the trainer-by-month matrix, reads a report only after submit, and downloads two whole-month `.xlsx` files in one click each. The command menu stays here. The facility list is read-only; FR-70 stays on E02. This epic is the OKR-1 instrument and is not an OKR-1 owner. No stories are written yet.

## Outcome

Administrator widzi macierz, czyta treść dopiero po przesłaniu i pobiera dwa zestawienia.

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-2 | Czy administrator zbiera raporty miesięczne mailem | Tak | Brak progu w źródle | Nie zbiera (KS-2) | Jak Good | Brak maila jako kanału raportu miesiąca. | not sliced |
| OKR-3 | Czy zestawienie do rozliczeń powstaje jednym kliknięciem | Ręczna praca | Brak progu w źródle | Tak (KS-3) | Jak Good | Eksport miesiąca w E06. | not sliced |

## Invariants

- **INV-6 — Brak akceptacji:** Administrator shall nie akceptować raportu.
- **INV-7 — Treść robocza:** IF raport jest wersją roboczą, THEN panel shall ukryć jego treść przed administratorem.
- **INV-9 — Brak księgowości:** Panel shall nie tworzyć roli księgowości.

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

## Notes

- Decision: 2026-12-14 — FR-70 stays on E02. This epic needs the read-only view and does not take the requirement.
- Decision: 2026-12-14 — The admin command menu stays in this epic (D-UX-10). It is not a seventh epic.
- Waits on epic-placowki-trenera because: the read-only facility list is E02's record.
