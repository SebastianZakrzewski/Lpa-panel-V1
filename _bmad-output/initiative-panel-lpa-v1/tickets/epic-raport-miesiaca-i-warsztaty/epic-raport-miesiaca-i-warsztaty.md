---
type: epic
title: "Raport miesiąca i warsztaty"
parent: initiative-panel-lpa-v1
covers: ["CAP-3", "CAP-4", "E03"]
okrs: ["OKR-1", "OKR-2", "OKR-3"]
invariants: ["INV-2", "INV-4", "INV-5", "INV-6", "INV-10", "INV-11"]
sources:
  - _bmad-output/initiative-panel-lpa-v1/initiative-panel-lpa-v1.md
  - _bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v1.md
companions:
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md
  - _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md
  - _bmad-output/initiative-panel-lpa-v1/tickets/epic-raport-miesiaca-i-warsztaty/arch-epic-raport-miesiaca-i-warsztaty/arch-epic-raport-miesiaca-i-warsztaty.md
  - _bmad-output/initiative-panel-lpa-v1/tickets/epic-raport-miesiaca-i-warsztaty/ux-epic-raport-miesiaca-i-warsztaty/ux-epic-raport-miesiaca-i-warsztaty.md
after:
  - epic-konto-i-profil-trenera
  - epic-placowki-trenera
refined: true
risk: high
---

# Raport miesiąca i warsztaty

## Description

CAP-3 and CAP-4. A trainer files one report for a month, either zero or with workshops in the three models. A licence line exists only on paid own-delivery. The fee is shown or replaced with „Kwota niedostępna”. The unit rate stays out of git. E04 later labels that same report ordinary, late, or backlog. The owner accepted the decision pack on 2026-12-14 05:04 Europe/Warsaw. Both stories are approved. This epic is refined.

## Outcome

Trener składa raport z warsztatami albo zerowy, w trzech modelach, z licencją tylko przy modelu odpłatnym.

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 | Udział trenerów z listy Fundacji, którzy złożyli raport miesiąca (zerowy albo z warsztatami) | Raporty poza panelem | Brak progu w źródle | Wszyscy z listy (KS-1) | Źródło nie daje progu ponad Good | Macierz administratora kontra lista. E06 is the instrument. | story 1 and story 2, approved 2026-12-14 05:24 Europe/Warsaw |
| OKR-2 | Czy administrator zbiera raporty miesięczne mailem | Tak | Brak progu w źródle | Nie zbiera (KS-2) | Jak Good | Brak maila jako kanału raportu miesiąca. | story 1, approved 2026-12-14 05:24 Europe/Warsaw |
| OKR-3 | Czy zestawienie do rozliczeń powstaje jednym kliknięciem | Ręczna praca | Brak progu w źródle | Tak (KS-3) | Jak Good | Eksport miesiąca w E06. | story 1, approved 2026-12-14 05:24 Europe/Warsaw |

## Invariants

- **INV-2 — Liczba dzieci:** Panel shall przechowywać liczbę dzieci bez danych osobowych uczestnika.
- **INV-4 — Niekompletna placówka:** IF warsztat wskazuje niekompletną placówkę, THEN panel shall zablokować przesłanie raportu.
- **INV-5 — Licencja tylko odpłatna:** Panel shall naliczać licencję tylko dla odpłatnej realizacji własnej.
- **INV-6 — Brak akceptacji:** Administrator shall nie akceptować raportu.
- **INV-10 — Jeden raport:** Panel shall trzymać jeden raport trenera na jeden miesiąc.
- **INV-11 — Miesiąc warsztatu:** Panel shall nie przenosić warsztatu między miesiącami raportu.

## Requirements

Parent PRD clauses this epic owns. Story files hold the journey detail. OKR-1, OKR-2, and OKR-3 have no numeric band. The matrix and the export in E06 measure them. E04 owns the timing words on the same report.

- **FR-11 (OKR-1) (OKR-2) — Etap:** Panel shall prowadzić raport ze stanu roboczego do stanu przesłanego.
- **FR-12 — Bez akceptacji:** Administrator shall nie akceptować raportu trenera.
- **FR-13 — Bez odesłania:** Administrator shall nie odsyłać raportu trenera.
- **FR-14 — Wiele warsztatów:** Panel shall przyjąć w raporcie od 1 do N warsztatów.
- **FR-15 (OKR-1) — Raport zerowy:** WHEN miesiąc nie ma warsztatu, panel shall przyjąć raport zerowy.
- **FR-16 — Te same terminy:** Panel shall objąć raport zerowy tymi samymi terminami i oznaczeniami.
- **FR-17 — Zapis szkicu:** Panel shall zapisać wersję roboczą, gdy reguła nie blokuje zapisu.
- **FR-18 — Trzy modele:** Panel shall przyjąć model zlecenie KF, realizację nieodpłatną albo odpłatną.
- **FR-19 — Godziny KF:** IF model to zlecenie KF, THEN panel shall wymagać liczby godzin.
- **FR-20 — Dzieci KF:** IF model to zlecenie KF, THEN panel shall wymagać liczby dzieci.
- **FR-21 — Dzieci własna:** IF model to realizacja własna, THEN panel shall wymagać liczby dzieci.
- **FR-22 — Plik własna:** IF model to realizacja własna, THEN panel shall wymagać pliku potwierdzenia.
- **FR-23 — Bez pliku KF:** IF model to zlecenie KF, THEN panel shall nie żądać pliku potwierdzenia od trenera.
- **FR-24 — Lekcja:** Panel shall liczyć godzinę warsztatu jako lekcję 45 minut.
- **FR-25 — Daty w miesiącu:** Panel shall przyjąć daty warsztatu tylko wewnątrz miesiąca raportu.
- **FR-26 — Wpis KF:** Panel shall przyjąć warsztat zlecenia KF wpisany przez trenera.
- **FR-27 — Licencja odpłatna:** IF model to odpłatna realizacja własna, THEN panel shall naliczyć licencję.
- **FR-28 — Wzór:** Panel shall liczyć licencję jako liczba dzieci razy stawka za dziecko.
- **FR-29 — Bez licencji:** IF model nie jest odpłatną realizacją własną, THEN panel shall nie naliczać licencji.
- **FR-30 — Bez ekranu stawki:** Panel shall naliczać licencję bez ekranu konfiguracji stawki.
- **FR-56 — Lista braków:** Panel shall pokazać trenerowi brakujące dane wersji roboczej.
- **FR-59 (OKR-3) — Jeden wiersz:** Panel shall trzymać jeden raport na trenera i miesiąc.
- **FR-60 — Odrzucenie drugiego:** IF trener ma już raport tego miesiąca, THEN panel shall odrzucić kolejny.
- **FR-61 — Bez przeniesienia:** Panel shall nie przenosić warsztatu do innego miesiąca raportu.
- **FR-62 — Szkic bez pliku:** IF realizacja własna nie ma pliku, THEN panel shall pozwolić zapisać wersję roboczą.
- **FR-63 — Blokada bez pliku:** IF realizacja własna nie ma pliku, THEN panel shall zablokować przesłanie raportu.
- **NFR-01 — Liczba dzieci:** Panel shall przechowywać liczbę dzieci bez danych osobowych uczestnika.
- **NFR-04 — Izolacja:** Panel shall odmówić trenerowi odczytu danych innego trenera.
- **NFR-05 — Klawiatura:** Panel shall umożliwić klawiaturą rejestrację, złożenie raportu i odczyt macierzy.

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
- ux — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-raport-miesiaca-i-warsztaty/ux-epic-raport-miesiaca-i-warsztaty/ux-epic-raport-miesiaca-i-warsztaty.md`
- architecture — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-raport-miesiaca-i-warsztaty/arch-epic-raport-miesiaca-i-warsztaty/arch-epic-raport-miesiaca-i-warsztaty.md`, AD-50–AD-57

## Notes

- Decision: 2026-12-14 — D5 stands. A draft amount is live. Submit freezes the amount. The screen shows the fee or „Kwota niedostępna”.
- Waits on epic-konto-i-profil-trenera because: the report belongs to a confirmed trainer.
- Waits on epic-placowki-trenera because: a workshop points at the trainer's own facility.
- Decision: 2026-12-14 05:04 Europe/Warsaw — The owner accepted the E03 decision pack. Local decisions are AD-50 through AD-57. A second submit writes nothing. The client sends `version`. „Wybierz plik” saves the workshop first. Panel actions refuse trainer writes after submit. The licence amount is SQL only. An empty „Zapisz szkic” is refused. Workshops stack on SCR-07. A switch to KF deletes a stored file on save. The currency format is `pl-PL` and `PLN` with two fraction digits, and git holds no sample amount.
- Decision: 2026-12-14 05:04 Europe/Warsaw — Two stories, in this order. Story 1 depends on E01 story 1 and E02 story 1. Story 2 depends on story 1. The story files stay drafts (`refined: false`). This epic stays `refined: false` until the owner approves both.
- Decision: 2026-12-14 05:24 Europe/Warsaw — Owner approved both story drafts. Both stories are `refined: true`. This epic is `refined: true`. Plans are `ready-for-dev`. Work has not started.
- Source conflict: PRD OQ-8 still says the rate source waits for architecture. UX A11 still says the mechanism stays at OQ-8.
- Decision: 2026-12-14 05:04 Europe/Warsaw — AD-12 and D5 win. This pass does not edit the PRD or the parent UX sentence.
- Source conflict: `docs/engineering/integrations/ux-design-policy.md` still says the UX phase has not started. The UX system was accepted on 2026-12-14.
- Decision: 2026-12-14 05:04 Europe/Warsaw — E03 inherits that accepted system. This pass does not edit the policy file.
- Open question: Does the old app still update a submitted month? That chooses a phase-1 trainer lock versus the accepted application refusal until phase 2. Counts and behavior only. No row contents in git.
- Open question: Does the old app still read `agreement_rates`? That chooses when G4 lands. Until it lands, this panel does not query that table.
- Open question: The owner still has to commit the `lpa` baseline pull. E03 does not hard-code `state` or `status` until those function bodies are in the repo.
- Open question: Does the pull already contain `agreement_rates.valid_from`? If it is missing, adding it is part of D5. Presence only.
- Open question: After the baseline pull, how many existing rows violate G6, and how many violate G7? The counts gate those unique keys. Counts only. No row contents in git.
