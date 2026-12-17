---
type: epic
title: "Panel LPA v2"
parent: initiative-panel-lpa-v1
covers: ["E08"]
okrs: ["OKR-1", "OKR-3"]
invariants: ["INV-4", "INV-7", "INV-10", "INV-11", "INV-12", "INV-13"]
sources:
  - _bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v2-delta.md
  - _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v2-delta.md
companions:
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md
after:
  - epic-konto-i-profil-trenera
  - epic-placowki-trenera
  - epic-raport-miesiaca-i-warsztaty
  - epic-panel-administratora-i-eksporty
refined: false
risk: high
---

# Panel LPA v2

## Description

Launch delta on top of the shipped panel. Facility completeness is five fields. Workshop drafts gain the v2 fields and may omit dates. Submit records a truth declaration. The trainer lands on Pulpit and opens months at Moje warsztaty. The owner accepted the architecture package on 2026-12-16. These stories are drafted. They are not accepted until Sally, Winston, and then the owner accept the epic in one move.

## Outcome

Trener uzupełnia placówkę i warsztat według reguł v2, składa raport z oświadczeniem, a administrator pobiera warsztatowy plik z nowymi kolumnami.

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 | Udział trenerów z listy Fundacji, którzy złożyli raport miesiąca | Raporty poza panelem | Brak progu w źródle | Wszyscy z listy (KS-1) | Źródło nie daje progu ponad Good | Macierz administratora. This epic does not change the instrument. | stories 1, 6, 7, 8 |
| OKR-3 | Czy zestawienie do rozliczeń powstaje jednym kliknięciem | Ręczna praca | Brak progu w źródle | Tak (KS-3) | Jak Good | Warsztatowy plik miesiąca po story 10. | story 10 |

No new numeric band. This epic adds no rate and no amount to git.

## Invariants

- **INV-4 — Incomplete facility:** IF a workshop facility lacks name, active launch kind, city, postal code, or voivodeship, THEN the panel blocks submission. Amended 2026-12-16 (AD-95).
- **INV-7 — Draft body:** The administrator does not read a draft workshop body. Unchanged.
- **INV-10 — One report:** One report per trainer per month. Unchanged.
- **INV-11 — Workshop month:** A workshop does not move between report months. The month is stored `report_month` (AD-92).
- **INV-12 — Co-trainer text:** Co-trainer text is not an account and grants no access.
- **INV-13 — Optional facility fields:** Empty optional facility fields do not block submission once the five required fields are present.

## Requirements

Parent clauses live in the PRD delta. Story files hold the journeys. Architecture is AD-88 through AD-101.

- **FR-14 — Many workshops:** The month editor accepts 1..N workshops. Story 1 only. The product rule does not change.
- **FR-03, FR-73 — Profile:** Story 4 adds the optional phone on the company profile that shipped before v3. PRD v3 FR-03 and FR-126 replace that screen for story 16 (photo, names, billing email, settlement kind, company fields on invoice).
- **FR-05 through FR-09, FR-57, FR-75 through FR-80, FR-106 through FR-110, INV-4, INV-13 — Facilities:** Stories 2, 5, and 11.
- **FR-19, FR-81 through FR-96, FR-109, FR-111, INV-12 — Workshop draft and submit:** Stories 3 and 6.
- **FR-97 through FR-105, FR-112 through FR-122, NFR-08 — Pulpit, Moje warsztaty, facility workshops:** Stories 7, 8, and 9.
- **FR-47 — Export:** Story 10. AD-100 amends AD-84.
- **Design application:** Story 12, including the SCR-22 disabled-button pill.

## Boundaries

- No phase-2 billing, approval status, library, news, or Foundation contact.
- No G1, G2, or G3 policy replacement. No admin DELETE removal.
- No live database access. The owner applies production migrations.
- No Linear issue in this epic's drafting.
- Administrator overview counters stay as they are (OQ-D7).
- Checkbox wording stays „Oświadczam, że dane w tym raporcie są zgodne z prawdą.” until OQ-D1 is replaced in the PRD.

## Notes

- Decision: 2026-12-16 — Owner accepted D-V2-1 through D-V2-9, the `report_month` rebuild, the RLS plan, the AD-84 amendment, and the original twelve-story order.
- Decision: 2026-12-17 — Owner approved W1–W7 and replaced story 14 with stories 14–18, one user path each, in that build order. The old single integration story is superseded. `refined` stays false. This note is not an epic sign-off.
- Status: drafted. `refined: false` until Sally, Winston, and the owner accept the epic.
