---
type: epic
title: "Konto i profil trenera"
parent: initiative-panel-lpa-v1
covers: ["CAP-1", "E01"]
okrs: ["OKR-1"]
invariants: ["INV-1"]
sources:
  - _bmad-output/initiative-panel-lpa-v1/initiative-panel-lpa-v1.md
  - _bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v1.md
companions:
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md
  - _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md
  - _bmad-output/initiative-panel-lpa-v1/tickets/epic-konto-i-profil-trenera/arch-epic-konto-i-profil-trenera/arch-epic-konto-i-profil-trenera.md
  - _bmad-output/initiative-panel-lpa-v1/tickets/epic-konto-i-profil-trenera/ux-epic-konto-i-profil-trenera/ux-epic-konto-i-profil-trenera.md
after: []
refined: true
risk: high
---

# Konto i profil trenera

## Description

CAP-1. A new trainer can register and reach a company profile only after confirming the email link. This epic also holds login and password reset. Turnstile and the Foundation subdomain fold into the first journey. Sentry in the EU folds into the first story that ships production code. Stories 1 and 2 are approved for behaviour. **Story 3** (auth full-bleed gate UI for SCR-01, SCR-02, SCR-11) is refined 2026-12-16 for presentation only. This epic is refined.

## Outcome

Trener potwierdza e-mail, loguje się po raz pierwszy i uzupełnia profil firmy.

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 | Udział trenerów z listy Fundacji, którzy złożyli raport miesiąca (zerowy albo z warsztatami) | Raporty poza panelem | Brak progu w źródle | Wszyscy z listy (KS-1) | Źródło nie daje progu ponad Good | Macierz administratora kontra lista. E06 is the instrument. | story 1 and story 2, approved 2026-12-14 04:38 Europe/Warsaw |

## Invariants

- **INV-1 — Brak PESEL:** Panel shall nie przechowywać PESEL trenera.

## Requirements

Parent PRD clauses this epic owns. Story files hold the journey detail. OKR-1 has no numeric band. The matrix in E06 measures it.

- **FR-01 (OKR-1) — Pierwsze logowanie:** WHEN trener otworzy link z e-maila, panel shall wykonać pierwsze logowanie na profil firmy.
- **FR-02 (OKR-1) — Kolejne logowanie:** WHEN trener się loguje, panel shall otworzyć konto tego trenera.
- **FR-03 — Profil firmy:** Panel shall ograniczyć profil do nazwy firmy, NIP i adresu.
- **FR-04 — Bez danych wrażliwych:** Panel shall odrzucić w profilu PESEL i inne dane wrażliwe trenera.
- **FR-58 — Bez certyfikatu:** Panel shall przyjąć rejestrację bez sprawdzania certyfikatu LPA.
- **NFR-02 — Bez PESEL:** Panel shall nie przyjąć danych wrażliwych trenera, w tym PESEL.
- **NFR-04 — Izolacja:** Panel shall odmówić trenerowi odczytu danych innego trenera.
- **NFR-05 — Klawiatura:** Panel shall umożliwić klawiaturą rejestrację, złożenie raportu i odczyt macierzy.
- **NFR-07 — Sesja:** Panel shall wymagać logowania przed danymi trenera i administratora.

## Done when

- OKR-1 Good stays "everyone on the Foundation list". This epic supplies the confirmed account that later files.
- Registration ends on „Sprawdź skrzynkę”, with a way to resend the link, and does not open the company profile (FR-01).
- The email link allows the first login, and that login opens the company profile.
- The profile accepts only company name, NIP, and address, and rejects a PESEL (INV-1, FR-03, FR-04).
- Signup does not ask for an LPA certificate (FR-58).
- The first journey includes Turnstile and the host `panel.<foundation-domain>`.
- The first production deploy of this epic reports errors to Sentry in the EU, with personal data scrubbed.
- A later login opens the role home. A dual-role account opens `/months` and can switch to `/admin`.
- Password recovery uses a 1-hour link, keeps the old password until save, and then opens the role home.
- Existing trainer password hashes stay valid.

## Boundaries

- Non-goal: an administrator approval step, an account block, and a screen that creates an administrator (D-UX-3). The owner creates that account outside the panel.
- Non-goal: facilities, month reports, reminders, and the admin matrix.
- Touch point: Resend for the confirmation mail and the password-reset mail; owner: this epic.
- Touch point: Cloudflare Turnstile; owner: the first journey.
- Touch point: Foundation subdomain `panel.<foundation-domain>`; owner: the first journey.
- Touch point: Sentry EU; owner: the first story that ships production code.

## References

- parent — `_bmad-output/initiative-panel-lpa-v1/initiative-panel-lpa-v1.md`, Capabilities CAP-1, Done when
- prd — `_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v1.md`, Epic map E01, FR-01–FR-04, FR-58
- ux — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md`, UJ-1, UJ-7
- architecture — `_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md`, AD-9, D1

## Notes

- Decision: 2026-12-14 — D1 wins. Usable only after the email link. Flow: register, „Sprawdź skrzynkę” with resend, link, first login, company profile.
- Decision: 2026-12-14 — Turnstile and the Foundation subdomain are in the first journey. Sentry EU is in the first production story. No separate setup story.
- Decision: 2026-12-14 — W1, superseded the same day. The shared lifetime of the confirmation link and the recovery link is 1 hour (`otp_expiry` 3600 seconds). AD-21. This closes the assumption that the lifetime stays the Auth default. OD-3 stays consistent.
- Decision: 2026-12-14 — Owner approved this two-story slice, in this order. The story files are drafts (`status: draft`, `refined: false`). This epic stays `refined: false` until the owner approves both.
- Decision: 2026-12-14 04:38 Europe/Warsaw — Owner approved both story drafts. Both stories are `refined: true`. This epic is `refined: true`. Epic UX wording wins: „co najmniej 8 znaków” and „To pole nie przyjmuje tego ciągu cyfr.” The architecture text is aligned to those sentences.
- Decision: 2026-12-16 — Story **3** (`story-brama-auth-full-bleed.md`): full-bleed auth gate under E01. Does not replace stories 1–2; documents UI/routing for owner decision 2026-12-16 in DESIGN § Auth gate. Linear card: add only after owner approves operational sync per `linear-policy.md`.
