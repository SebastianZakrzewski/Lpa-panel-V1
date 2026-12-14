---
type: epic
title: "Raport miesiąca i warsztaty"
parent: initiative-panel-lpa-v1
covers: ["CAP-3", "CAP-4", "E03"]
okrs: ["OKR-1", "OKR-2", "OKR-3"]
invariants: ["INV-2", "INV-5", "INV-6", "INV-10", "INV-11"]
sources:
  - _bmad-output/initiative-panel-lpa-v1/initiative-panel-lpa-v1.md
  - _bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v1.md
companions:
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md
  - _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md
after:
  - epic-konto-i-profil-trenera
  - epic-placowki-trenera
refined: false
risk: high
---

# Raport miesiąca i warsztaty

## Description

CAP-3 and CAP-4. A trainer files one report for a month, either zero or with workshops in the three models. A licence line exists only on paid own-delivery. The fee is shown or replaced with „Kwota niedostępna”. The unit rate stays out of git. E04 later labels that same report ordinary, late, or backlog. No stories are written yet.

## Outcome

Trener składa raport z warsztatami albo zerowy, w trzech modelach, z licencją tylko przy modelu odpłatnym.

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 | Udział trenerów z listy Fundacji, którzy złożyli raport miesiąca (zerowy albo z warsztatami) | Raporty poza panelem | Brak progu w źródle | Wszyscy z listy (KS-1) | Źródło nie daje progu ponad Good | Macierz administratora kontra lista. E06 is the instrument. | not sliced |
| OKR-2 | Czy administrator zbiera raporty miesięczne mailem | Tak | Brak progu w źródle | Nie zbiera (KS-2) | Jak Good | Brak maila jako kanału raportu miesiąca. | not sliced |
| OKR-3 | Czy zestawienie do rozliczeń powstaje jednym kliknięciem | Ręczna praca | Brak progu w źródle | Tak (KS-3) | Jak Good | Eksport miesiąca w E06. | not sliced |

## Invariants

- **INV-2 — Liczba dzieci:** Panel shall przechowywać liczbę dzieci bez danych osobowych uczestnika.
- **INV-5 — Licencja tylko odpłatna:** Panel shall naliczać licencję tylko dla odpłatnej realizacji własnej.
- **INV-6 — Brak akceptacji:** Administrator shall nie akceptować raportu.
- **INV-10 — Jeden raport:** Panel shall trzymać jeden raport trenera na jeden miesiąc.
- **INV-11 — Miesiąc warsztatu:** Panel shall nie przenosić warsztatu między miesiącami raportu.

## Done when

- OKR-1 Good is everyone on the list filing. OKR-2 Good is no email collection. OKR-3 Good is one click per file. This epic supplies the report those three need.
- One trainer has one report for one month. A second report for that month is refused (INV-10, FR-59, FR-60).
- The report moves from draft to submitted. The administrator cannot accept or return it (INV-6, FR-12, FR-13).
- The three models differ in hours, children, the confirmation file, and the licence line, as the PRD states (FR-18–FR-30).
- A missing confirmation file on own-delivery keeps the draft and blocks submit (FR-62, FR-63).
- A workshop cannot move to another report month (INV-11).

## Boundaries

- Non-goal: the late or backlog label. E04 owns timing. Submit itself stays here.
- Non-goal: a rate screen and a rate value in git (D5, FR-30).
- Non-goal: the two `.xlsx` files. E06 owns the download. This epic supplies the submitted, zero, and missing rows.
- Touch point: the trainer's own facilities from E02. An incomplete facility blocks submit (INV-4).

## References

- parent — `_bmad-output/initiative-panel-lpa-v1/initiative-panel-lpa-v1.md`, Capabilities CAP-3, CAP-4
- prd — `_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v1.md`, Epic map E03
- ux — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md`, UJ-2, UJ-3
- architecture — `_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md`, AD-10, AD-12, AD-13

## Notes

- Decision: 2026-12-14 — D5 stands. A draft amount is live. Submit freezes the amount. The screen shows the fee or „Kwota niedostępna”.
- Waits on epic-konto-i-profil-trenera because: the report belongs to a confirmed trainer.
- Waits on epic-placowki-trenera because: a workshop points at the trainer's own facility.
