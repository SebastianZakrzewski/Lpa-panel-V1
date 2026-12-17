---
id: 3
type: story
title: "Brama auth full-bleed (SCR-01, SCR-02, SCR-11)"
parent: epic-konto-i-profil-trenera
covers: ["FR-02", "FR-58"]
okrs: ["OKR-1"]
invariants: []
context:
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md#auth-gate--full-bleed-scr-01-scr-02-scr-11
  - _bmad-output/initiative-panel-lpa-v1/tickets/epic-konto-i-profil-trenera/ux-epic-konto-i-profil-trenera/EXPERIENCE.md
  - _bmad-output/initiative-panel-lpa-v1/tickets/epic-konto-i-profil-trenera/decision-auth-full-bleed-ui-placement-2026-12-16.md
  - _bmad-output/initiative-panel-lpa-v1/tickets/epic-konto-i-profil-trenera/arch-epic-konto-i-profil-trenera/arch-epic-konto-i-profil-trenera.md
  - docs/engineering/implementation/auth-full-bleed-gate-implementation.md
after: [1, 2]
refined: true
hitl: false
risk: medium
---

# Brama auth full-bleed (SCR-01, SCR-02, SCR-11)

## Description

Replace the legacy account forms under `features/account/components/*-form.tsx` with the owner- and UX-approved **auth full-bleed** shell for SCR-01 (login), SCR-02 (signup), and SCR-11 (forgot-password). **No change** to Server Actions, business rules, Turnstile handling, recovery flow, or SCR-12/SCR-13 on `(auth)/reset-password`. Stories 1 and 2 remain the behavioural source of truth; this story is **presentation and routing layout** only.

## Requirements

- **E01-REQ-95 — Auth-full routes:** `/login`, `/signup`, and `/forgot-password` shall render under `app/(auth-full)/` with shared `AuthSplitShell`.
- **E01-REQ-96 — Gate UI location:** Gate pages shall live in `lib/ui/components/ui/` with file names mirroring routes (`login-page.tsx`, `signup-page.tsx`, `forgot-password-page.tsx`) per the decision record § Naming.
- **E01-REQ-97 — Dedicated skin:** SCR-01, SCR-02, and SCR-11 shall use the gate markup from DESIGN.md § Auth gate (native inputs, black primary CTA, blue links). The panel shall **not** substitute base `Input` / `Button` yellow-primary chrome on these screens without a new owner decision.
- **E01-REQ-98 — View switch:** Login, signup, and forgot-password shall switch inside one shell via `auth-view` and `history.pushState` without a full route fetch; browser back/forward shall keep URL and visible form aligned (`popstate` sync).
- **E01-REQ-99 — Google OAuth scope:** Google secondary buttons shall appear only on SCR-01 and SCR-02, not on SCR-11.
- **E01-REQ-100 — Reset unchanged:** SCR-12 and SCR-13 shall stay on `app/(auth)/reset-password` with parent design-system components.
- **E01-REQ-101 — Legacy removal:** `login-form.tsx`, `signup-form.tsx`, and `forgot-password-form.tsx` shall not remain production entry points after this story ships.
- **E01-REQ-102 — Behaviour parity:** All flows, microcopy, Turnstile, SCR-16 check-mail, dead confirmation link, and recovery sentence from stories 1–2 shall remain unchanged in observable behaviour.

## Invariants & Boundaries

- Non-goal: restyling `CheckMailPanel` inside the gate unless UX opens a follow-up.
- Non-goal: new architecture, schema, RLS, or Auth provider changes.
- Repository spine and epic arch docs stay aligned with `(auth-full)` (Winston 2026-12-16).

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E01-REQ-95–102 | Mobile signup journey | Same outcomes as story 1 (check-mail, confirm, company) with gate chrome | `e2e/signup-company-mobile.spec.ts` |
| E01-REQ-66–73, E01-REQ-95–100 | Recovery UJ-7 | `/forgot-password` status sentence; full recovery; SCR-13 → forgot | `e2e/login-recovery-role-switcher.spec.ts` |
| E01-REQ-25, E01-REQ-58 | Signup Turnstile / errors | Captcha and send-link errors on `signup-page` | Vitest DOM + tab-order tests |
| E01-REQ-97 | Visual | Black CTA, ribbon wash, no yellow primary on gate | Vercel preview 1280 / 390 |
| E01-REQ-101 | Codebase | No imports of legacy `*-form.tsx` from `app/` | Review + grep |

Verify: On trainer-mobile, signup and login-recovery e2e pass; prepush/CI gates green on PR head.

## References

- parent — `epic-konto-i-profil-trenera.md`
- design — DESIGN.md § Auth gate
- decision — `decision-auth-full-bleed-ui-placement-2026-12-16.md`
- implementation brief — `docs/engineering/implementation/auth-full-bleed-gate-implementation.md`

## Notes

- Decision: 2026-12-16 — Owner and Sally: dedicated 1:1 gate skin (DESIGN + E01 EXPERIENCE). Winston: placement decision and architecture spine sync. Implementation largely on branch `cursor/sign-in-page-ui`; Amelia cleanup 2026-12-16 (legacy forms removed, tests retargeted, `popstate`).
- Decision: 2026-12-16 — Story **3** records this slice under E01; does not reopen story 1 or 2 requirements. Owner epic re-acceptance optional if only this story is new since last epic approval.
- Cross-ref: Story 1 (registration UI chrome) and story 2 (login/recovery UI chrome) — behaviour unchanged; gate UI owned here.
- Verification 2026-12-16 (local Windows): typecheck/lint OK; auth unit **7/7**; e2e auth **18/18** `signup-company-mobile` + **8/8** `login-recovery-role-switcher` (trainer-mobile, Supabase env). Full prepush blocked (dirty git); full e2e suite not a local gate — **CI Linux** before merge.