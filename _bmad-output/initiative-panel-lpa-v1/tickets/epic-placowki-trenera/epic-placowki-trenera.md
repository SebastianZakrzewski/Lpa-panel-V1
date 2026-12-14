---
type: epic
title: "Placówki trenera"
parent: initiative-panel-lpa-v1
covers: ["CAP-2", "E02"]
okrs: ["OKR-1"]
invariants: ["INV-3", "INV-4"]
sources:
  - _bmad-output/initiative-panel-lpa-v1/initiative-panel-lpa-v1.md
  - _bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v1.md
companions:
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md
  - _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md
after:
  - epic-konto-i-profil-trenera
refined: false
risk: medium
---

# Placówki trenera

## Description

CAP-2. A trainer keeps their own facilities, including a postal code. An incomplete facility can be saved and is marked. It blocks report submit. The administrator's read-only list of every facility is required by FR-70 here and shown in E06. No stories are written yet.

## Outcome

Trener prowadzi własne placówki.

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 | Udział trenerów z listy Fundacji, którzy złożyli raport miesiąca (zerowy albo z warsztatami) | Raporty poza panelem | Brak progu w źródle | Wszyscy z listy (KS-1) | Źródło nie daje progu ponad Good | Macierz administratora kontra lista. E06 is the instrument. | not sliced |

## Invariants

- **INV-3 — Izolacja trenera:** Panel shall nie pokazywać trenerowi placówki innego trenera.
- **INV-4 — Niekompletna placówka:** IF warsztat wskazuje niekompletną placówkę, THEN panel shall zablokować przesłanie raportu.

## Done when

- OKR-1 Good stays "everyone on the Foundation list". This epic supplies the facilities a later report points at.
- A trainer sees and edits only their own facilities (INV-3, FR-10).
- A facility is complete with name, kind, city, postal code, and one contact. Street, contact person, a second contact, and a note stay optional (FR-07, FR-57).
- An incomplete facility saves and is marked. Submit of a report that points at it is blocked (INV-4, FR-08, FR-09).
- A facility has no user account (FR-71).

## Boundaries

- Non-goal: the month report itself, beyond the submit block in INV-4.
- Non-goal: an administrator edit of a facility. E06 shows every facility read-only (FR-70).
- Touch point: the confirmed trainer account from E01.

## References

- parent — `_bmad-output/initiative-panel-lpa-v1/initiative-panel-lpa-v1.md`, Capabilities CAP-2
- prd — `_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v1.md`, Epic map E02, FR-05–FR-10, FR-57, FR-68, FR-70–FR-72
- ux — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md`, Placówka

## Notes

- Decision: 2026-12-14 — FR-70 stays owned here. E06 only reads every facility.
- Waits on epic-konto-i-profil-trenera because: a facility belongs to a trainer who has confirmed email.
