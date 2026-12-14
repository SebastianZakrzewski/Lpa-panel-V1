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
refined: false
risk: high
---

# Konto i profil trenera

## Description

CAP-1. A new trainer can register and reach a company profile only after confirming the email link. This epic also holds login and password reset. Turnstile and the Foundation subdomain fold into the first journey. Sentry in the EU folds into the first story that ships production code. No stories are written yet.

## Outcome

Trener potwierdza e-mail, loguje się po raz pierwszy i uzupełnia profil firmy.

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 | Udział trenerów z listy Fundacji, którzy złożyli raport miesiąca (zerowy albo z warsztatami) | Raporty poza panelem | Brak progu w źródle | Wszyscy z listy (KS-1) | Źródło nie daje progu ponad Good | Macierz administratora kontra lista. E06 is the instrument. | not sliced |

## Invariants

- **INV-1 — Brak PESEL:** Panel shall nie przechowywać PESEL trenera.

## Done when

- OKR-1 Good stays "everyone on the Foundation list". This epic supplies the confirmed account that later files.
- Registration ends on „Sprawdź skrzynkę”, with a way to resend the link, and does not open the company profile (FR-01).
- The email link allows the first login, and that login opens the company profile.
- The profile accepts only company name, NIP, and address, and rejects a PESEL (INV-1, FR-03, FR-04).
- Signup does not ask for an LPA certificate (FR-58).
- The first journey includes Turnstile and the host `panel.<foundation-domain>`.
- The first production deploy of this epic reports errors to Sentry in the EU, with personal data scrubbed.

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
