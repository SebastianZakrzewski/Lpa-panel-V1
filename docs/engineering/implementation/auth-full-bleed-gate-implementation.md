# Auth full-bleed gate — implementation brief (Amelia)

Owner- and UX-approved **2026-12-16**. Architecture sync **2026-12-16** (Winston). **Do not change gate visual design** — Sally sign-off; exceptions live in DESIGN.md § Auth gate.

**Status (2026-12-16):** Code cleanup delivered by Amelia — legacy `*-form.tsx` removed, unit tests on `signup-page.tsx`, `popstate` sync in `auth-split-shell`. Gate files renamed to match routes (`login-page`, `signup-page`, `forgot-password-page`) per decision § Naming. Remaining before merge: visual preview QA, touched e2e on CI, optional `CheckMailPanel` gate chrome (UX only).

## Goal

Finish the swap from legacy `features/account/components/*-form.tsx` to gate UI in `lib/ui/components/ui/` for SCR-01, SCR-02, and SCR-11. Logic stays in `features/account/actions/` and shared widgets (`TurnstileField`, `CheckMailPanel`).

## Source of truth

| Topic | Document |
| --- | --- |
| Story (E01 id 3) | `_bmad-output/initiative-panel-lpa-v1/tickets/epic-konto-i-profil-trenera/tickets/story-brama-auth-full-bleed.md` |
| Visual exception | `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md` § Auth gate |
| Flows and copy | `_bmad-output/initiative-panel-lpa-v1/tickets/epic-konto-i-profil-trenera/ux-epic-konto-i-profil-trenera/EXPERIENCE.md` (SCR-01, SCR-02, SCR-11, SCR-16) |
| Routes and layering | `_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md` § Structure, directory tree, E01 row |
| Placement decision | `_bmad-output/initiative-panel-lpa-v1/tickets/epic-konto-i-profil-trenera/decision-auth-full-bleed-ui-placement-2026-12-16.md` |

## Production entry points (already wired)

- `app/(auth-full)/layout.tsx` → `AuthSplitShell`
- Routes `/login`, `/signup`, `/forgot-password` → `page.tsx` returns `null`; forms render in shell
- `app/(auth)/reset-password` → SCR-12/13 unchanged (base `Input` / `Button`, yellow primary per spec)

## Code map

| Role | Path |
| --- | --- |
| Shell + view switch | `lib/ui/components/ui/auth-split-shell.tsx`, `auth-view.tsx` |
| SCR-01 / 02 / 11 pages | `login-page.tsx`, `signup-page.tsx`, `forgot-password-page.tsx` |
| Ribbon, Google (01/02 only) | `ribbon-field-gradient.tsx`, `google-oauth-button.tsx` (see [google-oauth.md](./google-oauth.md)) |
| Server Actions | `features/account/actions/*` |
| Legacy (removed 2026-12-16) | ~~`login-form.tsx`, `signup-form.tsx`, `forgot-password-form.tsx`~~ |

## Implementation checklist

1. **Delete or stop exporting** legacy `*-form.tsx` once nothing imports them.
2. **Unit tests** — retarget DOM/tab-order/Turnstile tests from `signup-form.tsx` to `sign-up-page.tsx` (and paths in `turnstile-tab-order.test.ts`). Update `docs/engineering/implementation/req-test-matrix.md` file paths if test files are renamed.
3. **Return path** — update `docs/engineering/implementation/e05-1-przypomnienie-design.md` reference from `login-form.tsx` to `sign-in-page.tsx` (or `proxy.ts` only if that is the sole consumer).
4. **Client navigation** — verify login ↔ signup ↔ forgot-password: `showAuthView`, direct URL load, refresh; consider `popstate` if browser back desyncs view from URL.
5. **SCR-13 → SCR-11** — reset dead-link flow must reach `/forgot-password` full-bleed.
6. **No design drift** — do not replace gate native inputs with base `Input`/`Button`; do not add Google to forgot-password.
7. **Optional follow-up (out of scope unless quick)** — `CheckMailPanel` still uses base Button inside gate; do not restyle without UX.

## Verification

```bash
npm run typecheck
npm run lint
npm run test:unit
# touched e2e: signup + login-recovery-role-switcher + google oauth gate
npm run test:e2e -- --grep "signup|recovery|forgot|google oauth"
```

Visual on Vercel preview: `/login`, `/signup`, `/forgot-password` at 1280 and 390 px.

## Risk

`medium` — auth UI and UJ-7; no DB migrations. No new architecture without owner sign-off.

## PR body

Use or extend `prepush-pr-body.md` in repo root.