---
type: epic
title: "Terminy i statusy"
parent: initiative-panel-lpa-v1
covers: ["CAP-5", "E04"]
okrs: ["OKR-1", "OKR-2"]
invariants: ["INV-8"]
sources:
  - _bmad-output/initiative-panel-lpa-v1/initiative-panel-lpa-v1.md
  - _bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v1.md
companions:
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md
  - _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md
after:
  - epic-konto-i-profil-trenera
  - epic-raport-miesiaca-i-warsztaty
refined: false
risk: medium
---

# Terminy i statusy

## Description

CAP-5. Trainer and administrator see whether a month is ordinary, late, or a 2026 backlog month. A late report can still be submitted. The registration month is ordinary. A 2027 registration has no 2026 months. Timing rules live in `features/report/domain/` beside E03. No stories are written yet.

## Outcome

Trener i administrator widzą, czy miesiąc jest zwykły, spóźniony czy zaległy za 2026.

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 | Udział trenerów z listy Fundacji, którzy złożyli raport miesiąca (zerowy albo z warsztatami) | Raporty poza panelem | Brak progu w źródle | Wszyscy z listy (KS-1) | Źródło nie daje progu ponad Good | Macierz administratora kontra lista. E06 is the instrument. | not sliced |
| OKR-2 | Czy administrator zbiera raporty miesięczne mailem | Tak | Brak progu w źródle | Nie zbiera (KS-2) | Jak Good | Brak maila jako kanału raportu miesiąca. | not sliced |

## Invariants

- **INV-8 — Spóźnienie:** IF raport jest spóźniony, THEN panel shall nie blokować przesłania.

## Done when

- OKR-1 Good is everyone on the list filing, including a late month. OKR-2 Good is no email collection. This epic keeps a late month submittable.
- A report submitted after the 5th of the next month, Europe/Warsaw, is marked late and still submits (INV-8, FR-31, FR-32).
- The obligation starts in the registration month, and that month is not backlog (FR-33, FR-34).
- A 2026 registration requires a zero or workshop report for each earlier 2026 month. A 2027 registration does not (FR-35–FR-37).
- Stage, kind, and timing are visible together (FR-38).

## Boundaries

- Non-goal: a new package. The rules sit in `features/report/domain/` with E03.
- Non-goal: the reminder mail. E05 sends it from this month class.
- Touch point: the registration month on the confirmed account from E01.
- Touch point: the month report from E03.

## References

- parent — `_bmad-output/initiative-panel-lpa-v1/initiative-panel-lpa-v1.md`, Capabilities CAP-5
- prd — `_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v1.md`, Epic map E04, FR-31–FR-38
- architecture — `_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md`, AD-10, AD-20

## Notes

- Assumption: Shared code under `features/report/domain/` stays ordered E03 then this epic. No extra `after` beyond the map.
- Waits on epic-raport-miesiaca-i-warsztaty because: timing is a label on that report, not a second report.
