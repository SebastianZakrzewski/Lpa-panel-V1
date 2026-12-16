---
id: 1
type: story
title: "Rejestracja, potwierdzenie i profil firmy"
parent: epic-konto-i-profil-trenera
covers: ["FR-01", "FR-03", "FR-04", "FR-58", "NFR-02", "NFR-04", "NFR-05"]
okrs: ["OKR-1"]
invariants: ["INV-1"]
context:
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md
  - _bmad-output/initiative-panel-lpa-v1/tickets/epic-konto-i-profil-trenera/ux-epic-konto-i-profil-trenera/EXPERIENCE.md
  - _bmad-output/initiative-panel-lpa-v1/tickets/epic-konto-i-profil-trenera/ux-epic-konto-i-profil-trenera/ux-epic-konto-i-profil-trenera.md
  - _bmad-output/initiative-panel-lpa-v1/tickets/epic-konto-i-profil-trenera/arch-epic-konto-i-profil-trenera/arch-epic-konto-i-profil-trenera.md
  - _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md
after: []
refined: true
hitl: true
risk: high
---

# Rejestracja, potwierdzenie i profil firmy

## Description

A new trainer registers, confirms the email link, and saves a company profile. The owner sets Auth captcha, the 1-hour link, the 8-character password, and pastes the confirmation template in production and in Preview before that ship.

## Requirements

- **E01-REQ-01 — Signup fields:** The signup form shall collect an email and a password only.
- **E01-REQ-02 — No certificate:** The signup form shall omit an LPA certificate field.
- **E01-REQ-03 — No consent:** The signup form shall omit a consent checkbox.
- **E01-REQ-04 — Turnstile token:** WHEN the trainer submits signup, the signup action shall pass the Turnstile token to Auth.
- **E01-REQ-05 — No siteverify:** The signup action shall not call siteverify.
- **E01-REQ-06 — Signup source:** WHEN the trainer signs up, the signup action shall set signup_source to lpa_panel.
- **E01-REQ-07 — Check mail:** WHEN signup finishes, the panel shall show „Sprawdź skrzynkę”.
- **E01-REQ-08 — Known address:** IF the email already has an account, THEN the panel shall show „Sprawdź skrzynkę”.
- **E01-REQ-09 — Resend:** WHEN the trainer chooses resend, the panel shall stay on „Sprawdź skrzynkę”.
- **E01-REQ-10 — Other address:** WHEN the trainer chooses „Użyj innego adresu”, the panel shall clear the signup form.
- **E01-REQ-11 — Login link:** The check-mail screen shall link to login.
- **E01-REQ-12 — Recovery link:** The check-mail screen shall link to „Nie pamiętam hasła”.
- **E01-REQ-13 — Typed address:** The check-mail screen shall show the email the trainer just typed.
- **E01-REQ-14 — Link lifetime:** The check-mail screen shall state a 1-hour link lifetime.
- **E01-REQ-15 — First session:** WHEN the confirmation code is valid, the confirm route shall start a session.
- **E01-REQ-16 — Company next:** WHEN that session starts, the confirm route shall open /company.
- **E01-REQ-17 — Spent link:** IF the confirmation result is otp_expired, THEN the panel shall open login.
- **E01-REQ-18 — Dead link copy:** WHEN login opens for that result, the panel shall show „Ten link nie działa.”
- **E01-REQ-19 — New link:** WHEN the trainer chooses „Wyślij nowy link”, the panel shall open „Sprawdź skrzynkę”.
- **E01-REQ-20 — Non-disclosure:** The panel shall not state whether a signup address exists.
- **E01-REQ-21 — Short password:** IF the password has fewer than 8 characters, THEN the panel shall show „Hasło ma mniej niż 8 znaków.”
- **E01-REQ-22 — Password label:** The password label shall include „co najmniej 8 znaków” before typing.
- **E01-REQ-23 — Empty email:** IF the email field is empty, THEN the panel shall show „Uzupełnij e-mail.”
- **E01-REQ-24 — Empty password:** IF the password field is empty, THEN the panel shall show „Uzupełnij hasło.”
- **E01-REQ-25 — Turnstile copy:** IF Turnstile fails, THEN the panel shall show „Potwierdź, że nie jesteś automatem.”
- **E01-REQ-26 — Turnstile block:** IF Turnstile fails, THEN the panel shall not create an account.
- **E01-REQ-27 — Profile fields:** The company form shall show only company name, NIP, and address.
- **E01-REQ-28 — Partial save:** WHEN the trainer saves, the profile action shall store any submitted subset of those fields.
- **E01-REQ-29 — Empty NIP:** IF the NIP field is empty, THEN the profile action shall accept the save.
- **E01-REQ-30 — NIP strip:** The profile action shall strip spaces and dashes before the NIP length check.
- **E01-REQ-31 — NIP length:** IF the stripped NIP is not 10 digits, THEN the panel shall show „NIP ma 10 cyfr.”
- **E01-REQ-32 — No checksum:** The panel shall not require a NIP checksum.
- **E01-REQ-33 — No unique NIP:** The panel shall not require a unique NIP.
- **E01-REQ-34 — Digit reject:** IF a company field matches the PESEL check digit, THEN the panel shall reject that value.
- **E01-REQ-35 — Digit sentence:** The panel shall show „To pole nie przyjmuje tego ciągu cyfr.” for that rejection.
- **E01-REQ-36 — No PESEL store:** The panel shall not store a PESEL value.
- **E01-REQ-37 — Blank profile:** IF the company profile is blank, THEN the panel shall still open /months from the shell.
- **E01-REQ-38 — Leave warning:** IF profile fields differ from the saved values, THEN the panel shall warn before navigation.
- **E01-REQ-39 — Clean leave:** IF the trainer has not edited the profile, THEN the panel shall navigate without that warning.
- **E01-REQ-40 — Own select:** A trainer shall select only the own profile row.
- **E01-REQ-41 — Own update:** A trainer shall update only the own profile row.
- **E01-REQ-42 — No admin write:** The panel shall add no admin update of a trainer profile.
- **E01-REQ-43 — Active insert:** WHEN a new trainer row is pending, the signup defaults shall set that row active.
- **E01-REQ-44 — Warsaw month:** WHEN the registration month is null, the signup defaults shall set day 1 of the Warsaw creation month.
- **E01-REQ-45 — Kept month:** WHEN the registration month is already set, the signup defaults shall leave that month.
- **E01-REQ-46 — No month write:** The profile action shall not write the registration month.
- **E01-REQ-47 — Guard list:** The profile guard shall refuse billing, activation status, certification, the registration month, and email.
- **E01-REQ-48 — Trigger body:** The migration shall leave the existing signup trigger body unchanged.
- **E01-REQ-49 — Absent source:** WHEN signup_source is absent, the existing signup trigger shall still create a trainer.
- **E01-REQ-50 — Host cookie:** The session cookie shall be host-only.
- **E01-REQ-51 — Panel origin:** The panel shall keep each redirect on the panel origin.
- **E01-REQ-52 — Action session:** Each account action shall check the session again.
- **E01-REQ-53 — Sentry region:** WHEN the first production deploy runs, the client shall send errors to Sentry in the EU.
- **E01-REQ-54 — Sentry scrub:** The Sentry client shall omit email, street, phone, NIP, form body, and rate.
- **E01-REQ-55 — Confirm mail:** The confirmation mail shall use short HTML with one button.
- **E01-REQ-56 — No mail password:** The confirmation mail shall not include a password.
- **E01-REQ-57 — No mail report:** The confirmation mail shall not include report data.
- **E01-REQ-58 — Keyboard order:** WHEN the trainer tabs through signup, the panel shall focus email, then password, then Turnstile, then submit.
- **E01-REQ-59 — Company columns:** The profile save shall persist company name, tax id, and address.

## Invariants & Boundaries

- Binding invariants: `INV-1` (no PESEL)
- Must not change: facilities, month reports, reminders, the admin matrix, and the body of the existing signup trigger.
- Out: an administrator approval step, an account block, and a screen that creates an administrator.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E01-REQ-07, E01-REQ-08, E01-REQ-20 | Signup with a new address, then the same address | „Sprawdź skrzynkę” both times. No taken-email sentence | Playwright, mobile, mail catcher, `@example.com` |
| E01-REQ-15, E01-REQ-16 | Valid confirmation code within 3600 seconds | Session starts and `/company` opens | Playwright, mobile |
| E01-REQ-17, E01-REQ-18 | `otp_expired` on the confirm route | Login shows „Ten link nie działa.” | Playwright |
| E01-REQ-28, E01-REQ-29, E01-REQ-31 | Save with one field, then a 9-digit NIP | Partial row stored. „NIP ma 10 cyfr.” on the bad NIP | Vitest integration, user JWT |
| E01-REQ-34, E01-REQ-35, E01-REQ-36 | 11 digits whose last digit is the PESEL check digit | Value rejected. Stored row has no PESEL. Error is „To pole nie przyjmuje tego ciągu cyfr.” | Vitest unit and pgTAP |
| E01-REQ-40, E01-REQ-41, E01-REQ-47 | Another trainer, an anonymous caller, and a write to email | Read refused. Three company columns update. Refused columns stay | pgTAP |
| E01-REQ-43, E01-REQ-44, E01-REQ-45, E01-REQ-49 | Pending insert, null month, set month, no signup_source | Active, Warsaw day-1 month, kept month, trainer still created | pgTAP |
| E01-REQ-48 | Migration file against the owner baseline | Existing signup trigger body is unchanged | Migration test, empty and seeded |
| E01-REQ-53, E01-REQ-54 | First production client with a form body | EU Sentry event omits email, street, phone, NIP, form body, and rate | Unit test of the scrub |
| E01-REQ-58 | Keyboard on signup | Focus order is email, password, Turnstile, submit | Playwright |

Verify: On a mobile viewport a new `osoba@example.com` account reaches „Sprawdź skrzynkę”, opens the 1-hour link, lands on the company profile, and saves a partial profile.

## References

- parent — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-konto-i-profil-trenera/epic-konto-i-profil-trenera.md`, Done when
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md`
- design — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-konto-i-profil-trenera/ux-epic-konto-i-profil-trenera/EXPERIENCE.md#screens-and-routes`
- design — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-konto-i-profil-trenera/ux-epic-konto-i-profil-trenera/EXPERIENCE.md#key-flows`
- design — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-konto-i-profil-trenera/ux-epic-konto-i-profil-trenera/EXPERIENCE.md#state-patterns`
- design — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-konto-i-profil-trenera/ux-epic-konto-i-profil-trenera/EXPERIENCE.md#microcopy-and-accessibility`
- architecture — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-konto-i-profil-trenera/arch-epic-konto-i-profil-trenera/arch-epic-konto-i-profil-trenera.md#story-seam-contracts`
- architecture — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-konto-i-profil-trenera/arch-epic-konto-i-profil-trenera/arch-epic-konto-i-profil-trenera.md#data-schema-and-migrations`
- architecture — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-konto-i-profil-trenera/arch-epic-konto-i-profil-trenera/arch-epic-konto-i-profil-trenera.md#ad-21--confirmation-link-lifetime`
- architecture — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-konto-i-profil-trenera/arch-epic-konto-i-profil-trenera/arch-epic-konto-i-profil-trenera.md#ad-34--turnstile-at-auth`
- architecture — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-konto-i-profil-trenera/arch-epic-konto-i-profil-trenera/arch-epic-konto-i-profil-trenera.md#ad-37--sentry-scrub`
- architecture — `_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md#testing-standard`
- architecture — `_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md#owner-action-items`

## Notes

- Decision: 2026-12-16 — Registration **behaviour** stays in this story. Signup **full-bleed chrome** (SCR-02) is story **3** (`story-brama-auth-full-bleed.md`).
- Decision: 2026-12-14 04:38 Europe/Warsaw — Owner approved this story. `refined: true`.
- Decision: 2026-12-14 04:38 Europe/Warsaw — Epic UX wording wins. The password label includes „co najmniej 8 znaków”. A rejected digit sequence shows „To pole nie przyjmuje tego ciągu cyfr.” and does not name PESEL.
- Decision: 2026-12-14 — The owner, before the production and Preview ship, sets `auth.email.otp_expiry` to 3600 seconds, sets the minimum password length to 8, turns Confirm email on, sets Turnstile as the Auth captcha, and pastes the confirmation HTML template. The same four Auth settings apply in Preview. The public host placeholder is `panel.<foundation-domain>`.
- Assumption: The Sentry package version is pinned at implementation. AD-37 names no version.
- Assumption: Until cutover the running host is the test hostname in AD-16. This story writes no real hostname.
- Assumption: A null registration month on an existing trainer waits for the owner backfill after the baseline pull. A new null insert follows AD-32.
- High-risk check: a second signup with the same email still shows „Sprawdź skrzynkę” and does not reveal the account.
