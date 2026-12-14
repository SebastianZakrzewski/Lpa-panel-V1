---
title: "Konto i profil trenera"
template: ux-epic
label: "Epic UX Design"
version: 1.1.0
category: ux-product
status: draft
created: 2026-12-14
updated: 2026-12-14
sources:
  - ../epic-konto-i-profil-trenera.md
  - ../../../prd-panel-lpa-v1/prd-panel-lpa-v1.md
  - ../../../ux-system-panel-lpa-v1/ux-system-panel-lpa-v1.md
  - ../../../ux-system-panel-lpa-v1/DESIGN.md
  - ../../../ux-system-panel-lpa-v1/EXPERIENCE.md
  - ../../../architecture-panel-lpa-v1/architecture-panel-lpa-v1.md
companions:
  - EXPERIENCE.md
---

# Konto i profil trenera

Epic UX for E01. Screen, flow, state, and microcopy rules are in [EXPERIENCE.md](EXPERIENCE.md). This run inherits parent tokens. It does not add a `DESIGN.md`.

## Table of Contents

- [Context and inherited system](#context-and-inherited-system)
- [Screens and IA](#screens-and-ia)
- [Flows and journeys](#flows-and-journeys)
- [States and edge cases](#states-and-edge-cases)
- [Component and visual deltas](#component-and-visual-deltas)
- [Microcopy and accessibility](#microcopy-and-accessibility)
- [Mockups and visual references](#mockups-and-visual-references)
- [System impact and deferred](#system-impact-and-deferred)
- [Open questions](#open-questions)

## Context and inherited system

Parent system: [ux-system](../../../ux-system-panel-lpa-v1/ux-system-panel-lpa-v1.md), [DESIGN.md](../../../ux-system-panel-lpa-v1/DESIGN.md), [EXPERIENCE.md](../../../ux-system-panel-lpa-v1/EXPERIENCE.md). Ticket: [epic](../epic-konto-i-profil-trenera.md). Product: [PRD](../../../prd-panel-lpa-v1/prd-panel-lpa-v1.md) FR-01, FR-02, FR-03, FR-04, FR-58, NFR-02, NFR-04, NFR-05, NFR-07, and UJ-1. Architecture D1, D4, and D12 stay in force. Owner decisions of 2026-12-14 (W1–W4, S1–S4) narrow this epic.

`{run}/DESIGN.md` is omitted. Visual values stay `{semantic.bg-brand-solid}`, `{semantic.text-primary_on-brand}`, `{semantic.focus-ring}`, `{semantic.text-link}`, and `{typography.font-body}` in the parent file.

This epic reads FR-01 as: the confirmation link is the first login. The link starts the session and opens `/company`. A later login opens the role home.

Non-UI, recorded so stories do not redraw them:

- Link lifetime: the confirmation link and the recovery link each last 1 hour. Auth has one email OTP expiry, so the panel does not state 24 hours.
- Turnstile is the Supabase Auth captcha. The signup action passes the token and does not call siteverify.
- `handle_new_lpa_user` stays unchanged (V-05). An additive `AFTER INSERT` trigger sets `active` when needed, and sets `first_reporting_month` to the Europe/Warsaw month of `created_at` only when that column is null.
- G9 is three nullable text columns plus the guard, in the same migration.
- Company-profile RLS is owner-select and admin-select. Admin write is absent.
- The session cookie is host-only via `@supabase/ssr`. `proxy.ts` does an optimistic redirect only, and only to the panel origin.
- Sentry runs in the EU. The scrub list is pinned at implementation.
- A PESEL-like digit sequence is rejected in the domain and by a database `CHECK`. The screen never prints the word PESEL.

## Screens and IA

Inventory and routes: [EXPERIENCE.md — Screens and routes](EXPERIENCE.md#screens-and-routes).

| Surface | Reached from | Purpose | Covers |
| --- | --- | --- | --- |
| SCR-02 Rejestracja | Public gate | Email, password, Turnstile | FR-58, NFR-05, S2, S4 |
| SCR-16 Sprawdź skrzynkę | SCR-02 submit | Same screen for every signup result | S1 |
| SCR-01 Logowanie | Gate, SCR-16, bad confirmation link | Later login. Spent and expired confirmation links share this screen | FR-02, NFR-07, S1 |
| SCR-04 Profil firmy | Valid link, trainer nav | Company name, NIP, address | FR-03, FR-04, NFR-02 |
| SCR-11 Żądanie linku | SCR-01 | Password-reset request | D-UX-5 |
| SCR-12 Nowe hasło | MSG-03 | Set a new password | S2 |
| SCR-13 Link hasła | Bad recovery link | Ask for a new recovery link | D-UX-5, OD-3 |
| SCR-18 Przełącznik ról | Both shells | Move between the two homes | W4 |

SCR-16 and SCR-18 are new. The confirmation-link result is a state of SCR-01, because Auth returns one `otp_expired` code for a spent link and for an expired link. SCR-01, SCR-02, SCR-04, and SCR-11–SCR-13 already exist on the parent inventory.

Sentry, the host-only cookie, the signup trigger, RLS, and G9 have no screen.

## Flows and journeys

Normative steps: [EXPERIENCE.md — Key flows](EXPERIENCE.md#key-flows).

| Flow | Protagonist | Climax | Failure |
| --- | --- | --- | --- |
| UJ-1 Konto gotowe do pracy | Trainer without an account | Valid link opens `/company` | Empty field, short password, or a dead link on SCR-01. Never „e-mail zajęty”. |
| UJ-7 Nie pamiętam hasła | Trainer who cannot sign in | New password, then the role home | Mismatch, short password, expired recovery link |
| Later login | Account that already confirmed | Role home | Same sentence before confirmation and for a wrong pair |
| Role switch | Account with both roles | The other shell | Load error keeps the current shell |

## States and edge cases

Matrix, plus the check-inbox and profile keyframes: [EXPERIENCE.md — State patterns](EXPERIENCE.md#state-patterns).

Page skeletons are for SCR-04 load and for a shell after SCR-18. Auth submit uses a disabled primary button so the typed fields stay. SCR-02 has no empty-state illustration: the form is the empty state.

## Component and visual deltas

None. [EXPERIENCE.md — Component patterns](EXPERIENCE.md#component-patterns) places the parent `input`, `button`, and `form` only. The mail pill uses `{semantic.bg-brand-solid}` and `{semantic.text-primary_on-brand}`. SCR-18 is two parent buttons. No new token, and no PRO component.

## Microcopy and accessibility

Polish strings and the WCAG 2.2 AA notes: [EXPERIENCE.md — Microcopy and accessibility](EXPERIENCE.md#microcopy-and-accessibility).

The password label states „co najmniej 8 znaków” before typing. No character class. No privacy notice and no consent checkbox (S4).

## Mockups and visual references

No new mockup in this run.

The parent gate mock, [logowanie.html](../../../ux-system-panel-lpa-v1/mockups/logowanie.html), shows SCR-01, SCR-11, SCR-12, and SCR-13 on a gate without a rail. It does not show SCR-16, the 8-character label, or the role-home ending of UJ-7. Spines win on conflict: this `EXPERIENCE.md` and the parent `DESIGN.md` win over that file.

## System impact and deferred

Parent `EXPERIENCE.md` and `ux-system` already record S1, S2, and W2 (changelog 2026-12-14). No token goes upstream.

E03 must show „Uzupełnij profil firmy.” on the month list while the profile has no company name (A10, A18). That list is not an E01 surface.

The confirmation template is not a parent `MSG-*` row. MSG-01 and MSG-02 stay on E05. This epic does not restyle them.

After the baseline pull, a null `first_reporting_month` on an existing trainer is an owner backfill. It has no screen. See [Open questions](#open-questions).

## Open questions

- **Backfill rule — non-blocking.** Who decides: the owner, after the baseline pull. Trigger: any existing trainer has a null `first_reporting_month`. The owner picks the rule from counts only. No story needs it before that pull, and no screen waits on it.
