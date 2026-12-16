# Decision: auth full-bleed UI placement (SCR-01, SCR-02, SCR-11)

**Date:** 2026-12-16  
**Status:** Accepted (owner UX decision; architecture recorded Winston)  
**Deciders:** Owner, Sally (UX), Winston (architecture)

## Context

Login, signup, and password-recovery **request** screens use a dedicated 1:1 gate skin (not panel `Input` / yellow primary). Implementation replaced legacy forms under `features/account/components/`.

## Decision

1. **Routes:** `/login`, `/signup`, `/forgot-password` live in `app/(auth-full)/` with a shared `AuthSplitShell`.
2. **Gate UI:** `lib/ui/components/ui/` — `auth-split-shell`, `login-page`, `signup-page`, `forgot-password-page`, `auth-view`, `ribbon-field-gradient`, `google-oauth-button` (login/signup only).
3. **Account feature:** `features/account/` keeps Server Actions, domain, repositories, and shared widgets (`TurnstileField`, `CheckMailPanel`). Gate pages call actions; they do not own business rules.
4. **Reset after mail link:** SCR-12 and SCR-13 remain on `app/(auth)/reset-password` with parent design-system components.
5. **Legacy forms** (`login-form`, `signup-form`, `forgot-password-form`) were removed **2026-12-16** after unit tests pointed at gate pages.

## Naming (mandatory)

Gate screen files **mirror public route segments** under `lib/ui/components/ui/`:

| Route | File (kebab-case) | Export (PascalCase + `Page`) |
| --- | --- | --- |
| `/login` | `login-page.tsx` | `LoginPage` |
| `/signup` | `signup-page.tsx` | `SignupPage` |
| `/forgot-password` | `forgot-password-page.tsx` | `ForgotPasswordPage` |

Shell and shared gate pieces keep descriptive names: `auth-split-shell.tsx`, `auth-view.tsx`, `ribbon-field-gradient.tsx`, `google-oauth-button.tsx`. Do not use `sign-in` / `sign-up` file prefixes when routes are `login` / `signup`. Do not place gate pages back in `features/account/components/` (use `*-form` only for non–full-bleed account UI if ever reintroduced).

## Consequences

- Agents must not “normalize” gate markup to base components without a new owner decision.
- Architecture spine and E01 capability map reference `(auth-full)` plus `lib/ui/components/ui/` for the gate.
- Implementation handoff: [`docs/engineering/implementation/auth-full-bleed-gate-implementation.md`](../../../../docs/engineering/implementation/auth-full-bleed-gate-implementation.md).
- Story: [`story-brama-auth-full-bleed.md`](tickets/story-brama-auth-full-bleed.md) (E01 id 3).

## Alternatives rejected

- Keeping gate forms in `features/account/components/` — couples feature module to a non-standard visual system and invites token drift.
- Moving reset (SCR-12/13) into full-bleed — would mix two visual systems on one recovery journey without UX ask.