# Google OAuth (Supabase PKCE)

Engineering note for Life Plan Academy panel Google sign-in. Panel UI copy stays Polish; this document is English only.

**Scope:** Stories 1–3 delivered `lpa.provision_google_trainer()`, `/auth/callback`, and gate Google buttons. Story 4 covers local Supabase provider config and operational checklists. Application behavior lives in the repo; **agents do not apply live database migrations** (AD-44: local ephemeral Supabase only via `scripts/local-db-guard.mjs`).

## End-to-end PKCE flow

1. **Entry (SCR-01 `/login` or SCR-02 `/signup`)** — User clicks the Google secondary button (`google-oauth-button.tsx`). The client may set `lpa_oauth_return_path` when `returnPath` is a safe relative path (AD-72 / `isSafeRelativeReturnPath`).
2. **Supabase OAuth** — `signInWithOAuth({ provider: "google", options: { redirectTo: <site>/auth/callback } })` starts PKCE. The browser visits Google, then Supabase Auth (`/auth/v1/callback` on the project), then the panel at `/auth/callback` with `?code=`.
3. **Callback (`GET /auth/callback`)** — Server route exchanges the code for a session, loads roles, and provisions first-time Google users when appropriate.
4. **First-time Google trainers** — When the user has a Google identity (`auth.identities` provider `google`) and no `lpa.user_roles` yet, the route calls RPC `lpa.provision_google_trainer()`. On result `created`, the user is redirected to **`/company`** (company profile onboarding).
5. **Returning users** — Redirect target is `resolveSafeReturnPath` over the OAuth cookie (role-appropriate shell only), else `resolveRoleHomePath` (`/pulpit` for trainers, `/admin` for admins with dual-role rules as implemented).

SCR-11 **forgot-password** does not show Google OAuth (E01-REQ-99).

## Security invariants

| Phase | Behavior |
| --- | --- |
| **Pre-exchange** (OAuth `error`, missing `code`, PKCE exchange failure) | Clear `lpa_oauth_return_path`; redirect to `/login?reason=oauth_cancelled` or `oauth_failed`; **no** `signOut` (no session yet). |
| **Post-exchange** (no user, role load failure, provision failure, empty roles after provision) | `signOut({ scope: "local" })`; clear cookie; redirect to `/login?reason=oauth_failed` or `no_access`. |
| **Return paths** | `isRoleAppropriateReturnPath` allowlists trainer shell prefixes (`/company`, `/facilities`, `/months`, `/pulpit`, `/reports`, `/settlements`) and admin shell `/admin`; gate and `/auth` paths are rejected. |
| **Provisioner** | RPC requires `auth.identities` row with `provider = 'google'` before creating trainer rows; idempotent for existing roles or trainer rows. |
| **Revoked / inactive trainers** | Users with trainer row but no roles (e.g. revoked) get `existing` from provision and remain without roles → callback treats as **no access**. |
| **Repository / DB** | No agent-driven changes to hosted Supabase; schema via committed migrations tested locally only. |

## Local development setup

1. **Panel env** — Copy `.env.example`; keep `NEXT_PUBLIC_SITE_URL` aligned with the browser host (`http://127.0.0.1:3000` or `http://localhost:3000`).
2. **Enable Google provider locally** — In `supabase/config.toml`, set `[auth.external.google] enabled = true` when testing OAuth (default **`enabled = false`** so CI and clones without Google credentials start cleanly).
3. **Secrets** — Export (do not commit):
   - `SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID`
   - `SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET`
4. **Google Cloud Console** — OAuth client authorized redirect URI for local Supabase:
   - `http://127.0.0.1:54321/auth/v1/callback`
5. **Supabase redirect allow-list** — `supabase/config.toml` `[auth] additional_redirect_urls` includes:
   - `http://127.0.0.1:3000/auth/callback`
   - `https://127.0.0.1:3000/auth/callback`
6. **Start stack** — `supabase start` / `npm run prepush-gate` (ephemeral local DB per AD-44).

## Production / staging checklist

Use placeholders only in docs and tickets; never commit real hostnames, emails, or OAuth client IDs.

| Step | Placeholder |
| --- | --- |
| Supabase Auth → Google provider enabled | Dashboard on project `<project-ref>` |
| Google authorized redirect | `https://<project-ref>.supabase.co/auth/v1/callback` |
| Supabase additional redirect URLs | `https://<app-domain>/auth/callback` |
| Env on host (Vercel / secrets store) | `SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID`, `SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET` |
| Panel site URL | `NEXT_PUBLIC_SITE_URL=https://<app-domain>` |

Verify login and signup Google buttons, callback redirects, and first-time `/company` onboarding on a preview before production.

## Automated test coverage (Stories 1–3)

| Layer | Path | Focus |
| --- | --- | --- |
| pgTAP | `supabase/tests/019_provision_google_trainer.sql` | RPC privileges, create/idempotent/existing/ineligible, Google identity guard |
| Unit | `tests/unit/auth-callback-route.test.ts` | Callback errors, provision, redirects, post-exchange sign-out |
| Unit | `tests/unit/google-oauth-button.test.tsx` | OAuth redirect URL, return-path cookie, button behavior |
| Unit | `tests/unit/login-page-oauth-reason.test.tsx` | Login banners for `oauth_cancelled`, `oauth_failed`, `no_access` |
| Unit | `tests/unit/safe-return-path.test.ts` | Safe return resolution (shared with password login, AD-72) |
| E2E | `e2e/google-oauth-gate.spec.ts` | Gate visibility: Google on login/signup, not forgot-password; reason banners |

Cross-story REQ citation matrix: see [req-test-matrix.md](./req-test-matrix.md) § Google OAuth test inventory. Gate UI placement: [auth-full-bleed-gate-implementation.md](./auth-full-bleed-gate-implementation.md).