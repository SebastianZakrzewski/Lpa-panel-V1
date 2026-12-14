---
type: epic
title: "Placówki trenera"
parent: initiative-panel-lpa-v1
covers: ["CAP-2", "E02"]
okrs: ["OKR-1"]
invariants: ["INV-1", "INV-3", "INV-4"]
sources:
  - _bmad-output/initiative-panel-lpa-v1/initiative-panel-lpa-v1.md
  - _bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v1.md
companions:
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md
  - _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md
  - _bmad-output/initiative-panel-lpa-v1/tickets/epic-placowki-trenera/arch-epic-placowki-trenera/arch-epic-placowki-trenera.md
  - _bmad-output/initiative-panel-lpa-v1/tickets/epic-placowki-trenera/ux-epic-placowki-trenera/ux-epic-placowki-trenera.md
after:
  - epic-konto-i-profil-trenera
refined: true
risk: medium
---

# Placówki trenera

## Description

CAP-2. A trainer keeps their own facilities, including a postal code. An incomplete facility can be saved and is marked. It blocks report submit. The administrator's read-only list of every facility is this epic's page (FR-70). E06 only links to it. Both stories are approved. This epic is refined.

## Outcome

Trener prowadzi własne placówki.

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 | Udział trenerów z listy Fundacji, którzy złożyli raport miesiąca (zerowy albo z warsztatami) | Raporty poza panelem | Brak progu w źródle | Wszyscy z listy (KS-1) | Źródło nie daje progu ponad Good | Macierz administratora kontra lista. E06 is the instrument. | story 1 and story 2, approved 2026-12-14 05:04 Europe/Warsaw |

## Invariants

- **INV-1 — Brak PESEL:** Panel shall nie przechowywać PESEL trenera.
- **INV-3 — Izolacja trenera:** Panel shall nie pokazywać trenerowi placówki innego trenera.
- **INV-4 — Niekompletna placówka:** IF warsztat wskazuje niekompletną placówkę, THEN panel shall zablokować przesłanie raportu.

## Requirements

Parent PRD clauses this epic owns. Story files hold the journey detail. OKR-1 has no numeric band. The matrix in E06 measures it.

- **FR-05 — Zapis placówki:** Panel shall zapisać placówkę: nazwa, rodzaj, miejscowość, kod pocztowy, ulica, kontakt, telefon, e-mail, notatka.
- **FR-06 — Dwa rodzaje:** Panel shall przyjąć rodzaj szkoła lub placówka edukacyjna, albo organizacja lub klub.
- **FR-07 (OKR-1) — Komplet:** Panel shall uznać komplet przy nazwie, rodzaju, miejscowości, kodzie pocztowym i jednym kontakcie.
- **FR-08 (OKR-1) — Oznaczenie braków:** IF brakuje pola obowiązkowego placówki, THEN panel shall oznaczyć placówkę.
- **FR-09 — Blokada złożenia:** IF warsztat wskazuje niekompletną placówkę, THEN panel shall zablokować przesłanie raportu.
- **FR-10 — Tylko własne:** Panel shall pokazać trenerowi tylko placówki tego trenera.
- **FR-57 — Pola nieobowiązkowe:** Panel shall nie wymagać ulicy, osoby kontaktu, drugiego kontaktu ani notatki.
- **FR-68 — Kod pocztowy:** Panel shall zapisać kod pocztowy placówki.
- **FR-70 (OKR-1) — Lista administratora:** Panel shall pokazać administratorowi placówki wszystkich trenerów.
- **FR-71 — Bez konta placówki:** Panel shall nie dawać placówce konta użytkownika.
- **FR-72 — Jeden e-mail:** Panel shall dać placówce jedno pole e-mail.
- **NFR-03 — Kontakt placówki:** Panel shall ograniczyć dane kontaktu placówki do osoby, telefonu i jednego e-maila.
- **NFR-04 — Izolacja:** Panel shall odmówić trenerowi odczytu danych innego trenera.
- **NFR-07 — Sesja:** Panel shall wymagać logowania przed danymi trenera i administratora.

## Done when

- OKR-1 Good stays "everyone on the Foundation list". This epic supplies the facilities a later report points at.
- A trainer sees and edits only their own facilities (INV-3, FR-10).
- A facility is complete with name, kind, city, postal code, and one contact. Street, contact person, a second contact, and a note stay optional (FR-07, FR-57).
- An incomplete facility saves and is marked. Submit of a report that points at it is blocked (INV-4, FR-08, FR-09).
- A facility has no user account (FR-71).
- An administrator reads every facility at `/admin/facilities` and cannot edit it here (FR-70).

## Boundaries

- Non-goal: the month report itself, beyond the completeness function E03 calls. E03 owns `lpa.submit_monthly_report` and the submit-block test.
- Non-goal: an administrator edit or delete of a facility. Those policies stay until phase 2 and this epic never calls them.
- Touch point: the confirmed trainer account from E01 story 1.

## References

- parent — `_bmad-output/initiative-panel-lpa-v1/initiative-panel-lpa-v1.md`, Capabilities CAP-2
- prd — `_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v1.md`, Epic map E02, FR-05–FR-10, FR-57, FR-68, FR-70–FR-72, NFR-03, NFR-04, NFR-07
- ux — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-placowki-trenera/ux-epic-placowki-trenera/ux-epic-placowki-trenera.md`
- architecture — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-placowki-trenera/arch-epic-placowki-trenera/arch-epic-placowki-trenera.md`, AD-38–AD-42

## Notes

- Decision: 2026-12-14 — FR-70 stays owned here. E06 only links to `/admin/facilities`.
- Waits on epic-konto-i-profil-trenera because: a facility belongs to a trainer who has confirmed email.
- Decision: 2026-12-14 — Reviews for E02 were initially skipped.
- Decision: 2026-12-14 04:39 Europe/Warsaw — The owner requested full Winston and Sally reviews.
- Decision: 2026-12-14 04:48 Europe/Warsaw — The owner accepted the E02 decision pack. Page size is 25. The digit-sequence check reuses E01 on notes, contact person, and phone. Below 1024 px the admin preview is a full-width overlay of SCR-10. Each list row has a muted second line: the street, or „Bez ulicy”. Local decisions are AD-38 through AD-42. AD-43 through AD-49 stay reserved. E03 starts at AD-50. No new screen id. SCR-19 stays free.
- Decision: 2026-12-14 04:48 Europe/Warsaw — Two stories, in this order. Story 1 depends on E01 story 1. Story 2 depends on story 1. The story files stay drafts (`refined: false`). This epic stays `refined: false` until the owner approves both.
- Decision: 2026-12-14 05:04 Europe/Warsaw — Owner approved both story drafts. Both stories are `refined: true`. This epic is `refined: true`. Plans are `ready-for-dev`. Work has not started.
- Source conflict: Parent SCR-06 and `placowka.html` mark a missing field as a field error. The accepted pack marks only a bad postal code or a bad email, and uses a gap list after a successful incomplete save.
- Decision: 2026-12-14 04:48 Europe/Warsaw — The ux-epic wins over `placowka.html` and over that SCR-06 inventory cell.
- Source conflict: `docs/engineering/integrations/ux-design-policy.md` still says the UX phase has not started. The UX system was accepted on 2026-12-14.
- Decision: 2026-12-14 04:48 Europe/Warsaw — E02 inherits that accepted system. This pass does not edit the policy file.
- Source conflict: The spine E02 route row omits `app/(admin)/facilities`. The critical-journey list omits facilities. Spine paging allows sort and filter. This list's URL is `page` only.
- Decision: 2026-12-14 04:48 Europe/Warsaw — Those three drifts are spine impact in the arch-epic. This pass does not edit the spine.
- Open question: After the baseline pull, which kind codes exist, and does `kind` disallow null? Counts and codes only. No row contents in git.
- Open question: After the baseline pull, what does `facilities_guard_owner` lock? An allow-list gains `postal_code`. A function that only locks `owner_trainer_id` stays unchanged.
- Open question: After the baseline pull, how many existing facility rows fail the digit-sequence check? The count gates the CHECK. No row contents in git.
