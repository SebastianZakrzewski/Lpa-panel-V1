---
id: 2
type: story
title: "Logowanie, odzyskiwanie hasła i przełącznik ról"
parent: epic-konto-i-profil-trenera
covers: ["FR-02", "NFR-07"]
okrs: ["OKR-1"]
invariants: []
context:
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/logowanie.html
  - _bmad-output/initiative-panel-lpa-v1/tickets/epic-konto-i-profil-trenera/ux-epic-konto-i-profil-trenera/EXPERIENCE.md
  - _bmad-output/initiative-panel-lpa-v1/tickets/epic-konto-i-profil-trenera/ux-epic-konto-i-profil-trenera/ux-epic-konto-i-profil-trenera.md
  - _bmad-output/initiative-panel-lpa-v1/tickets/epic-konto-i-profil-trenera/arch-epic-konto-i-profil-trenera/arch-epic-konto-i-profil-trenera.md
  - _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md
after: [1]
refined: true
hitl: true
risk: high
---

# Logowanie, odzyskiwanie hasła i przełącznik ról

## Description

A trainer who already confirmed in the registration story signs in, recovers a password, and a dual-role account switches shells. The owner pastes the recovery template in production and in Preview.

## Requirements

- **E01-REQ-60 — Trainer home:** WHEN the account has only the trainer role, the panel shall open /months.
- **E01-REQ-61 — Admin home:** WHEN the account has only the admin role, the panel shall open /admin.
- **E01-REQ-62 — Dual home:** WHEN the account has both roles, the panel shall open /months.
- **E01-REQ-63 — Unconfirmed login:** IF the email is unconfirmed, THEN the panel shall show „E-mail lub hasło jest niepoprawne.”
- **E01-REQ-64 — Wrong password:** IF the password is wrong, THEN the panel shall show „E-mail lub hasło jest niepoprawne.”
- **E01-REQ-65 — No unconfirmed word:** The login error shall not say that the address is unconfirmed.
- **E01-REQ-66 — Recovery sentence:** WHEN recovery is requested, the panel shall show one sentence whether or not the account exists.
- **E01-REQ-67 — Recovery copy:** The panel shall show „Jeśli konto istnieje, wysłaliśmy link do ustawienia hasła.”
- **E01-REQ-68 — Recovery screen:** WHEN the recovery code is valid, the panel shall open the new-password screen.
- **E01-REQ-69 — Dead recovery:** IF the recovery code is expired or invalid, THEN the panel shall open the dead-link screen.
- **E01-REQ-70 — Short new password:** IF the new password has fewer than 8 characters, THEN the panel shall show the length error.
- **E01-REQ-71 — Mismatch:** IF the two new-password fields differ, THEN the panel shall show „Hasła są różne.”
- **E01-REQ-72 — No character class:** The panel shall not require a character class on a new password.
- **E01-REQ-73 — Role home:** WHEN the new password is saved, the panel shall open the role home.
- **E01-REQ-74 — Old password:** The panel shall keep the previous password until that save succeeds.
- **E01-REQ-75 — Recovery mail:** The recovery mail shall use short HTML with one button.
- **E01-REQ-76 — No mail password:** The recovery mail shall not include a password.
- **E01-REQ-77 — Recovery lifetime:** The recovery link shall last 3600 seconds.
- **E01-REQ-78 — New-password label:** The new-password label shall include „co najmniej 8 znaków” before typing.
- **E01-REQ-79 — Kept hashes:** The migration shall not change existing trainer password hashes.
- **E01-REQ-80 — Hide switcher:** IF the account has one role, THEN the panel shall hide the role switcher.
- **E01-REQ-81 — Show switcher:** IF the account has both roles, THEN the panel shall show the role switcher.
- **E01-REQ-82 — Rail placement:** WHEN the viewport is at least 640 px, the panel shall place the switcher at the rail bottom.
- **E01-REQ-83 — Narrow placement:** WHEN the viewport is below 640 px, the panel shall place the switcher in the header.
- **E01-REQ-84 — Collapsed rail:** WHEN the admin rail is collapsed, the panel shall place the switcher in the header.
- **E01-REQ-85 — My report:** WHEN the trainer chooses „Mój raport”, the panel shall open /months.
- **E01-REQ-86 — Administration:** WHEN the trainer chooses „Administracja”, the panel shall open /admin.
- **E01-REQ-87 — Role table:** The panel shall read roles from lpa.user_roles on each request.
- **E01-REQ-88 — No role cookie:** The panel shall not store a last-used-role cookie.
- **E01-REQ-89 — Same session:** WHEN the trainer switches role, the panel shall keep the current session.
- **E01-REQ-90 — Failed destination:** IF the destination fails to load, THEN the panel shall keep the current shell.
- **E01-REQ-91 — Trainer gate:** WHEN no session exists, the panel shall refuse trainer data.
- **E01-REQ-92 — Admin gate:** WHEN no session exists, the panel shall refuse admin data.
- **E01-REQ-93 — Login origin:** The panel shall keep each login redirect on the panel origin.
- **E01-REQ-94 — No admin profile write:** The panel shall not add an admin update of a trainer profile.

## Invariants & Boundaries

- Binding invariants: `INV-1` (no PESEL) stays in force. This story does not write a profile field.
- Must not change: the confirmation flow, the company columns, the signup trigger body, and existing trainer password hashes.
- Out: a last-used-role cookie, a JWT role claim, and a second switcher in the page body.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E01-REQ-60, E01-REQ-63, E01-REQ-64 | Seeded confirmed trainer, then a wrong password, then an unconfirmed address | `/months` on success. The same credentials sentence on both failures | Playwright, mobile, `@example.com` |
| E01-REQ-66, E01-REQ-68, E01-REQ-73, E01-REQ-74 | Recovery for a missing address, then a valid 3600-second link and a new password | One sentence either way. Old password works until save. Then the role home | Playwright, mail catcher |
| E01-REQ-69, E01-REQ-71 | Expired recovery code, then two different new passwords | Dead-link screen. „Hasła są różne.” The old password still works | Playwright |
| E01-REQ-62, E01-REQ-81, E01-REQ-85, E01-REQ-86 | Dual-role seed on a desktop viewport | Login opens `/months`. „Administracja” opens `/admin`, then „Mój raport” returns `/months` | Playwright, desktop |
| E01-REQ-82, E01-REQ-83, E01-REQ-80, E01-REQ-84 | Desktop dual-role rail, mobile dual-role header, single-role hidden, collapsed admin rail | Switcher placement per AD-31 | Playwright |
| E01-REQ-87, E01-REQ-88, E01-REQ-89 | Layouts and login | Roles from `lpa.user_roles`; no last-used-role cookie; session unchanged after switcher | Vitest unit/source + Playwright cookies |
| E01-REQ-90 | Failed destination navigation | Not automated: switcher uses full-page links; a failed destination leaves the prior shell until navigation completes (no optimistic shell swap) | Documented |
| E01-REQ-91, E01-REQ-92, E01-REQ-94 | No session; baseline `trainers` policies unchanged; no E01 admin write path | Trainer data refused; `/admin` → `/login`; no admin update path in E01 | pgTAP, proxy unit, source guard |
| E01-REQ-79 | No E01.2 migration | Moot: no migration in E01.2 touches password hashes | — |

Verify: A seeded confirmed trainer signs in, resets the password through the 1-hour link, and a dual-role account opens „Mój raport” then „Administracja”.

## References

- parent — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-konto-i-profil-trenera/epic-konto-i-profil-trenera.md`, Done when
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/logowanie.html`
- design — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-konto-i-profil-trenera/ux-epic-konto-i-profil-trenera/EXPERIENCE.md#screens-and-routes`
- design — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-konto-i-profil-trenera/ux-epic-konto-i-profil-trenera/EXPERIENCE.md#key-flows`
- design — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-konto-i-profil-trenera/ux-epic-konto-i-profil-trenera/EXPERIENCE.md#state-patterns`
- design — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-konto-i-profil-trenera/ux-epic-konto-i-profil-trenera/EXPERIENCE.md#microcopy-and-accessibility`
- architecture — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-konto-i-profil-trenera/arch-epic-konto-i-profil-trenera/arch-epic-konto-i-profil-trenera.md#story-seam-contracts`
- architecture — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-konto-i-profil-trenera/arch-epic-konto-i-profil-trenera/arch-epic-konto-i-profil-trenera.md#component-and-state-flows`
- architecture — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-konto-i-profil-trenera/arch-epic-konto-i-profil-trenera/arch-epic-konto-i-profil-trenera.md#ad-24--dual-role-home`
- architecture — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-konto-i-profil-trenera/arch-epic-konto-i-profil-trenera/arch-epic-konto-i-profil-trenera.md#ad-31--switcher-placement`
- architecture — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-konto-i-profil-trenera/arch-epic-konto-i-profil-trenera/arch-epic-konto-i-profil-trenera.md#ad-36--session-and-redirects`
- architecture — `_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md#testing-standard`
- architecture — `_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md#owner-action-items`

## Notes

- Decision: 2026-12-14 04:38 Europe/Warsaw — Owner approved this story. `refined: true`. It still waits on story 1.
- Decision: 2026-12-14 05:40 Europe/Warsaw — E05 seam on this login action. A mail URL may pass a same-origin relative return path. A login that started on SCR-01 still opens the role home (W2).
- Decision: 2026-12-14 04:38 Europe/Warsaw — Epic UX wording wins. The new-password label includes „co najmniej 8 znaków”.
- Decision: 2026-12-14 — The owner pastes the recovery HTML template into Auth for production and for Preview. Link lifetime and the 8-character minimum are the story 1 Auth settings.
- Decision: 2026-12-15 — No admin update path added in E01 (baseline `trainers_update_admin` policy unchanged; dropping it is an owner decision, not this story).
- Assumption: The gate mock shows login and recovery without SCR-16, the 8-character label, or the role-home ending. The epic EXPERIENCE.md and the parent DESIGN.md win where that file differs.
- Decision: 2026-12-16 — Login and recovery **behaviour** stays in this story. Auth **full-bleed chrome** (SCR-01, SCR-11) is implemented under story **3** (`story-brama-auth-full-bleed.md`).
- High-risk check: a seeded existing trainer signs in with the original password after the migration.
