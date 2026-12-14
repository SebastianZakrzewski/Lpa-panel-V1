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
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md
  - _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md
  - _bmad-output/initiative-panel-lpa-v1/tickets/epic-terminy-i-statusy/arch-epic-terminy-i-statusy/arch-epic-terminy-i-statusy.md
  - _bmad-output/initiative-panel-lpa-v1/tickets/epic-terminy-i-statusy/ux-epic-terminy-i-statusy/ux-epic-terminy-i-statusy.md
after:
  - epic-konto-i-profil-trenera
  - epic-raport-miesiaca-i-warsztaty
refined: true
risk: medium
---

# Terminy i statusy

## Description

CAP-5. Trainer and administrator see whether a month is ordinary, late, or a 2026 backlog month. A late report can still be submitted. The registration month is ordinary. A 2027 registration has no 2026 months. Timing rules live in `features/report/domain/` beside E03. Both stories are approved. This epic is refined.

## Outcome

Trener i administrator widzą, czy miesiąc jest zwykły, spóźniony czy zaległy za 2026.

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 | Udział trenerów z listy Fundacji, którzy złożyli raport miesiąca (zerowy albo z warsztatami) | Raporty poza panelem | Brak progu w źródle | Wszyscy z listy (KS-1) | Źródło nie daje progu ponad Good | Macierz administratora kontra lista. E06 is the instrument. | story 1 and story 2, approved 2026-12-14 05:27 Europe/Warsaw |
| OKR-2 | Czy administrator zbiera raporty miesięczne mailem | Tak | Brak progu w źródle | Nie zbiera (KS-2) | Jak Good | Brak maila jako kanału raportu miesiąca. | story 2, approved 2026-12-14 05:27 Europe/Warsaw |

## Invariants

- **INV-8 — Spóźnienie:** IF raport jest spóźniony, THEN panel shall nie blokować przesłania.

## Requirements

Parent PRD clauses this epic owns. Story files hold the journey detail. OKR-1 and OKR-2 have no numeric band. The matrix in E06 measures them.

- **FR-31 (OKR-1) (OKR-2) — Oznaczenie:** IF przesłanie jest po 5. dniu następnego miesiąca, THEN panel shall oznaczyć spóźnienie.
- **FR-32 (OKR-1) — Bez blokady:** IF raport jest spóźniony, THEN panel shall nie blokować przesłania.
- **FR-33 (OKR-1) — Start:** Panel shall zacząć obowiązek raportu w miesiącu rejestracji.
- **FR-34 (OKR-1) — Miesiąc rejestracji:** Panel shall uznać miesiąc rejestracji za zwykły obowiązek, nie za zaległy.
- **FR-35 (OKR-1) — Wcześniejsze 2026:** IF rejestracja jest w 2026, THEN panel shall wymagać raportu za każdy wcześniejszy miesiąc 2026.
- **FR-36 (OKR-1) — Zerowy albo warsztaty:** Panel shall wymagać zaległego raportu jako zerowego albo z warsztatami.
- **FR-37 (OKR-1) — Rok 2027:** IF rejestracja jest w 2027, THEN panel shall nie wymagać raportów za rok 2026.
- **FR-38 (OKR-1) (OKR-2) — Trzy wymiary:** Panel shall nadać raportowi naraz etap, rodzaj i termin.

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
- ux — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-terminy-i-statusy/ux-epic-terminy-i-statusy/ux-epic-terminy-i-statusy.md`
- architecture — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-terminy-i-statusy/arch-epic-terminy-i-statusy/arch-epic-terminy-i-statusy.md`, AD-62–AD-65
- architecture — `_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md`, AD-10, AD-20

## Notes

- Assumption: Shared code under `features/report/domain/` stays ordered E03 then this epic. No extra `after` beyond the map.
- Waits on epic-raport-miesiaca-i-warsztaty because: timing is a label on that report, not a second report.
- Decision: 2026-12-14 05:17 Europe/Warsaw — The owner accepted the E04 decision pack. Local decisions are AD-62 through AD-65. One pure classifier. Warsaw civil dates. The whole of day 5 is on time. A null `first_reporting_month` lists no months. The timing chip shows on a missing month. Trainer and administrator share the chip words. Imperative sentences stay on the trainer screens.
- Decision: 2026-12-14 05:17 Europe/Warsaw — Short architecture and UX notes stand in for separate full reviews. The story files stay drafts (`refined: false`). This epic stays `refined: false` until the owner approves both stories.
- Decision: 2026-12-14 05:27 Europe/Warsaw — Owner approved both story drafts. Both stories are `refined: true`. This epic is `refined: true`. Plans are `ready-for-dev`. Work has not started.
- Source conflict: The parent UX matrix line shows timing only when a report exists. UJ-4 shows Zaległy before a report exists.
- Decision: 2026-12-14 05:17 Europe/Warsaw — The timing chip shows on every obligation month, including stage Brak. This pass does not edit the parent UX line.
- Open question: After the baseline pull, how many trainers have a null `first_reporting_month`? The owner picks the backfill from that count only. Until then a null lists no months (AD-65). No row contents in git.
- Open question: After the baseline pull, how many trainers have a non-null `final_reporting_month`? While the value is null the obligation does not end (OD-11). A non-null count waits for the owner. Counts only. No row contents in git.
- Open question: The owner still has to commit the `lpa` baseline pull. This epic adds no column. The arch note stays draft until that SQL is in the repo.
