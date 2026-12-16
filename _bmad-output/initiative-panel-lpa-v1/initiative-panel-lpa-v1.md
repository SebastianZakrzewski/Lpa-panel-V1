---
type: initiative
title: "Panel LPA v1"
risk: medium
sources:
  - _bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v1.md
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/ux-system-panel-lpa-v1.md
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md
  - _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md
  - _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/schema-map-panel-lpa-v1.md
  - _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v2-delta.md
companions:
  - _bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v1.md
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/ux-system-panel-lpa-v1.md
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md
  - _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md
  - _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/schema-map-panel-lpa-v1.md
  - _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v2-delta.md
---

# Panel LPA v1

## Description

The panel replaces manual chasing of workshops, confirmations, month reports, and the settlement pack. Trainers file one month report. Administrators read submitted reports and take two `.xlsx` exports. The product contract is the accepted PRD. Behaviour is the accepted UX set. Structure is the completed architecture spine and schema map. Functional clauses stay in the PRD (`FR-01`–`FR-72`, `NFR-01`–`NFR-07`). This ticket holds the epic-level contract only.

## Outcome

Trainers on the Foundation list file each due month in the panel, and the administrator stops collecting that month by email and builds the settlement pack in one click per file.

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Children |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 | Udział trenerów z listy Fundacji, którzy złożyli raport miesiąca (zerowy albo z warsztatami) | Raporty poza panelem | Brak progu w źródle | Wszyscy z listy (KS-1) | Źródło nie daje progu ponad Good | Macierz administratora kontra lista. Po miesiącu, gdy lista jest. E06 is the instrument. | E01, E02, E03, E04, E05 |
| OKR-2 | Czy administrator zbiera raporty miesięczne mailem | Tak | Brak progu w źródle | Nie zbiera (KS-2) | Jak Good | Brak maila jako kanału raportu miesiąca. Po wdrożeniu v1. | E03, E04, E06 |
| OKR-3 | Czy zestawienie do rozliczeń powstaje jednym kliknięciem | Ręczna praca | Brak progu w źródle | Tak (KS-3) | Jak Good | Eksport miesiąca w E06. Po wdrożeniu v1. | E03, E06 |

Counter-measures from the PRD bind the result: a late report still submits (OKR-1); a zero report and a trainer with no report stay in the pack (OKR-3); no OKR justifies a PESEL or a child's personal data.

## Capabilities

| ID | Capability / Workstream | Owning Children | OKRs Moved |
| --- | --- | --- | --- |
| CAP-1 | Konto i profil firmy | E01 | OKR-1 |
| CAP-2 | Placówki trenera | E02 | OKR-1 |
| CAP-3 | Raport miesiąca i trzy modele warsztatu | E03 | OKR-1, OKR-2 |
| CAP-4 | Licencja przy odpłatnej realizacji własnej | E03 | OKR-3 |
| CAP-5 | Statusy, terminy, zaległe 2026 | E04 | OKR-1, OKR-2 |
| CAP-6 | Powiadomienia trenera | E05 | OKR-1 |
| CAP-7 | Macierz administratora i dwa eksporty | E06 | OKR-2, OKR-3 |
| E01 | Konto i profil trenera | E01 | OKR-1 |
| E02 | Placówki trenera | E02 | OKR-1 |
| E03 | Raport miesiąca i warsztaty | E03 | OKR-1, OKR-2, OKR-3 |
| E04 | Terminy i statusy | E04 | OKR-1, OKR-2 |
| E05 | Powiadomienia | E05 | OKR-1 |
| E06 | Panel administratora i eksporty | E06 | OKR-2, OKR-3 |

CAP-4 stays inside E03. The admin command menu (D-UX-10) stays inside E06 and adds no business record.

## Invariants

- **INV-1 — Brak PESEL:** Panel shall nie przechowywać PESEL trenera.
- **INV-2 — Liczba dzieci:** Panel shall przechowywać liczbę dzieci bez danych osobowych uczestnika.
- **INV-3 — Izolacja trenera:** Panel shall nie pokazywać trenerowi placówki innego trenera.
- **INV-4 — Niekompletna placówka:** IF warsztat wskazuje niekompletną placówkę, THEN panel shall zablokować przesłanie raportu.
- **INV-5 — Licencja tylko odpłatna:** Panel shall naliczać licencję tylko dla odpłatnej realizacji własnej.
- **INV-6 — Brak akceptacji:** Administrator shall nie akceptować raportu.
- **INV-7 — Treść robocza:** IF raport jest wersją roboczą, THEN panel shall ukryć jego treść przed administratorem.
- **INV-8 — Spóźnienie:** IF raport jest spóźniony, THEN panel shall nie blokować przesłania.
- **INV-9 — Brak księgowości:** Panel shall nie tworzyć roli księgowości.
- **INV-10 — Jeden raport:** Panel shall trzymać jeden raport trenera na jeden miesiąc.
- **INV-11 — Miesiąc warsztatu:** Panel shall nie przenosić warsztatu między miesiącami raportu.

## Done when

- A trainer can register, open „Sprawdź skrzynkę”, confirm the email link, sign in for the first time, and save a company profile limited to company name, NIP, and address, and the profile rejects a PESEL (CAP-1, E01, INV-1, FR-01, OKR-1).
- A trainer sees only their own facilities, can save an incomplete facility, and cannot submit a report that points at one (CAP-2, E02, INV-3, INV-4).
- A trainer submits one report for a month, zero or with workshops in the three models, and a licence line exists only on paid own-delivery (CAP-3, CAP-4, E03, INV-5, INV-10, INV-11, OKR-1, OKR-2, OKR-3).
- Trainer and administrator see ordinary, late, or 2026-backlog on the same report, and a late report still submits (CAP-5, E04, INV-8, OKR-1, OKR-2).
- The trainer gets the 1st-of-month reminder and one late notice, and a backlog month gets neither (CAP-6, E05, OKR-1).
- The administrator sees the trainer-by-month matrix, reads a body only after submit, and downloads two whole-month `.xlsx` files in one click each, including a zero row and a missing row (CAP-7, E06, INV-6, INV-7, INV-9, OKR-2, OKR-3).
- After v1 rollout, the owner runs one human-approved phase-2 gate: close G3, remove the temporary admin DELETE and INSERT grants, and apply the `signup_source` predicate. That gate is not an epic. The spine's V-01 list (G1, G2, G3, `item_reviews_insert_admin`, admin DELETE, and the signup flag) is this same gate.

OKR-1's share is not a numeric pass until the Foundation trainer list exists. See Notes.

## Boundaries

- Non-goal: admin activation, account block, in-panel rate configuration, an accounting role, edit of a submitted report, admin-created assignments, Bitrix, KSeF, a contracts module, substantive reports, travel costs, attendance lists, and surveys (BR-OD01–BR-OD08, BR-OD10, BR-OD11).
- Non-goal: a facility login (FR-71) and a PESEL or a child's identity in the panel (INV-1, INV-2).
- Non-goal: a rate value, a bank figure, or a production hostname in this repository.
- Non-goal: a seventh epic for launch, backup, or cutover.
- Touch point: Supabase Auth, schema `lpa`, and Storage — consumed, not replaced; owner: E01–E06 per the capability map. The owner pulls the baseline. No agent applies production SQL.
- Touch point: Resend — account mail and password reset; owner: E01. Month reminder and late notice; owner: E05.
- Touch point: Cloudflare Turnstile on signup — configured inside the first E01 journey (registration).
- Touch point: Vercel hosts the Next.js app — configured; owner: E01–E06, no product epic.
- Touch point: Foundation public site — subdomain `panel.<foundation-domain>` and a host-only cookie (AD-16); owner: the first E01 journey.
- Touch point: the old application on schema `lpa` — phase 1 stays compatible. Phase 2 is the Done when gate above, run by the owner after rollout.
- Touch point: Sentry in the EU — configured inside the E01 story that ships the first production code. Scrub personal data before send.
- Touch point: nightly copy of schema `lpa` and panel files, and the n8n dead-man watcher — configured inside E05, because they share the cron route with notifications.
- Touch point: KF confirmation file and the sensitive assignment contract — held by the Foundation outside the panel; owner: E03 consumes the absence of a trainer upload.
- Touch point: the licence rate value — outside the repo and off the admin screen; owner: E03 and E06 show the fee or „Kwota niedostępna” (D5).
- Touch point: the Foundation trainer list — outside the repo; owner: measurement of OKR-1, not an epic.

## References

- prd — `_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v1.md`, Capabilities Matrix, Epic map, Invariants, OKRs
- ux — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/ux-system-panel-lpa-v1.md`, accepted 2026-12-14
- ux — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md`
- ux — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md`
- architecture — `_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md`, Requirements to structure, Cutover, Capability map, Conflicts
- architecture — `_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/schema-map-panel-lpa-v1.md`
- architecture — `_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v2-delta.md`, AD-88–AD-101, owner accepted 2026-12-16
- architecture — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-konto-i-profil-trenera/arch-epic-konto-i-profil-trenera/arch-epic-konto-i-profil-trenera.md`, E01, AD-21–AD-37

## Owner action items

- Set Supabase Auth email OTP expiration to 3600 seconds in production and in the shared Preview project. That one value is the lifetime of the confirmation link and of the recovery link (AD-21, OD-3).
- Set the Auth minimum password length to 8 characters in production and in the shared Preview project (S2). Leave character-class rules off. Existing passwords stay valid.
- Paste the confirmation HTML template and the recovery HTML template into Supabase Auth in production and in the shared Preview project (S3). Text wordmark, one sentence, one button, no image, no password, no report data.

## Notes

- Decision: 2026-12-14 — Owner accepted the UX run (merged PR #10 and PR #11). `ux-system-panel-lpa-v1.md`, `DESIGN.md`, and `EXPERIENCE.md` are `status: accepted` on that date. The file-type and command-menu questions are closed (D-UX-4, D-UX-10).
- Decision: 2026-12-14 — Owner approved the epic split E01–E06 as drafted. Thin epic folders exist with `refined: false`. No stories yet. No seventh epic.
- Decision: 2026-12-14 — Each epic `description` stays one outcome sentence. E01's sentence follows D1. What an epic needs sits in `after.needs`.
- Decision: 2026-12-14 — D5 and C1 stand. A draft amount is computed live. Submit freezes the amount and the rate-row reference. The screen shows that fee or „Kwota niedostępna”. The unit rate stays out of git and off the admin screen.
- Decision: 2026-12-14 — The accepted UX floor includes WCAG 2.2 AA. NFR-05 remains the PRD keyboard floor. The UX spec states the wider target on purpose.
- Decision: 2026-12-14 — The admin command menu (D-UX-10, C11) is inside E06. It is not a seventh epic.
- Decision: 2026-12-14 — D1 wins over immediate login. The account is usable only after the trainer confirms the email link. Flow: register, „Sprawdź skrzynkę” with resend, the email link, first login, then the company profile. `activation_status` still does not wait for an administrator. FR-01, UJ-1, and the E01 outcome are updated.
- Decision: 2026-12-14 — W1, superseded the same day. GoTrue has one email OTP expiry, so the shared lifetime for the confirmation link and the recovery link is 1 hour (`otp_expiry` 3600 seconds) in production and in Preview. This replaces the earlier 24-hour confirmation value. OD-3 stays consistent. AD-21.
- Decision: 2026-12-14 — W2. The confirm callback exchanges the code, starts the session, and redirects to `/company`. The link is the first login. Every later login, including the 18 existing trainers and a login after password reset, opens the role home (`/months`; an admin-only account opens `/admin`). A blank company profile is allowed and never blocks. FR-01 matches this.
- Decision: 2026-12-14 — W3. NIP has no unique constraint and no checksum. A non-empty NIP is 10 digits after stripping spaces and dashes. An empty NIP is valid.
- Decision: 2026-12-14 — W4. A dual-role account lands on „Mój raport“ (`/months`). The switcher navigates to „Administracja“. There is no last-used-role cookie. Roles are always read from `lpa.user_roles`.
- Decision: 2026-12-16 — E08 is the PRD v2 delta. Architecture is `architecture-panel-lpa-v2-delta.md`. Stories are drafted under `tickets/epic-panel-lpa-v2/` and are not accepted yet.
- Decision: 2026-12-14 — No E07. Turnstile and the Foundation subdomain fold into the first E01 journey. Sentry EU folds into the E01 story that ships the first production code. The nightly R2 copy and the n8n watcher fold into E05. Phase-2 cutover is the Done when gate, executed by the owner after rollout.
- Decision: 2026-12-14 — The PRD OKR Epiki column now matches the Epic Map and the Capabilities Matrix. OKR-1 owners are E01–E05. E06 is the matrix instrument and is not an OKR-1 owner. OKR-2 is E03, E04, E06. OKR-3 is E03, E06.
- Decision: 2026-12-14 — FR-70 stays owned by E02. E06 needs a read-only view of every facility and does not take the requirement.
- Open question: OKR-1 has no numeric baseline, Passable band, or count until the Foundation trainer list exists (BR-OD09). Good stays "everyone on the list". Owner, outside the repo. The matrix in E06 is the instrument once the list exists.
- Open question: The retention period is still open (D6). v1 erasure stays documented owner SQL, not an in-app permission. Automatic deletion of personal data waits. Owner and the Foundation.
- Open question: If `final_reporting_month` is non-null after the baseline pull, the owner says whether that month ends the obligation (OD-11).
- Assumption: Epic folder slugs are kebab-case of the PRD titles. Titles and build order stay the map's words.
- Assumption: E04 and the E05 send rules share `features/report/domain/` with E03. The PRD `after` chain E03 then E04 then E05 is the order. No extra `after` was added.
- Assumption: Until cutover, the database still allows an admin write and a draft-body read (C2, C3, V-01). The panel UI still follows INV-6 and INV-7. Phase 2 is not an epic.
- Assumption: New initiative prose is English (rule `lpa-language`, C12). Adopted titles, measures, and INV sentences stay the PRD's Polish wording.
