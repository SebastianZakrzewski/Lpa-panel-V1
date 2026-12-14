# Integrations backlog

Status: empty. Autonomous mode from 2026-12-14. The owner wires every row after the twelve stories are on `integration/panel-v1`, as part of the one review of that branch. Delivery, coding agents, and review agents do not call a real external service and do not commit credentials.

Each story that introduces an external seam appends one row before its pull request merges. Dev and CI use the local or fake adapter in the row. The live Supabase project stays untouched. Migrations run only in the CI or local Supabase stack.

| Service | Adapter path | Local or fake behavior | Env vars the owner supplies | Story |
| --- | --- | --- | --- | --- |

No seam exists yet. The first story that adds an adapter appends the row.

Services the owner still wires at the end, once a story has added the adapter: Resend (email DNS), Cloudflare Turnstile, Sentry EU, n8n, Cloudflare R2 and the age backup key, GitHub environment secrets, and the live Supabase Auth settings. A service with no adapter in the tree has no row.

Local stand-ins the adapters use until that wiring: email to a console or local mailbox (Supabase Inbucket), Turnstile test keys or a verify-always fake, a Sentry no-op, and a backup job that writes to a local directory.
