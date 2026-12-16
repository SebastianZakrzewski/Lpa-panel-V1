# Life Plan Academy — instrukcje dla agentów AI

Ten plik uzupełnia oficjalne skille BMad Method zainstalowane w repozytorium. **Nie zastępuje** skilli — jest kontekstem repozytorium i zasadami projektu.

## Orientacja

**Life Plan Academy (LPA)** to platforma budowana przez SellGenius dla Fundacji Kamińskiego. Repozytorium jest w fazie inżynierskiego bootstrapu: środowisko BMad v7 (Core Tools + Method), bez jeszcze zaimplementowanej aplikacji.

- **Planowanie i dokumentacja:** `_bmad-output/` (domyślny output BMad)
- **Konfiguracja BMad:** `_bmad/` (runtime), nadpisania zespołowe: `_bmad/custom/`
- **Skille agentów:** `.agents/skills/` (Cursor, Codex); `.claude/skills/` (symlinki do `.agents/skills/` dla Claude Code)

## Zasady projektu

- **Language:** new and later repo documents are English. Existing Polish documents in this file are not translated. Panel UI copy stays Polish. The rule is `lpa-language` in `_bmad/custom/rules.toml`.
- **Repozytorium jest źródłem prawdy** — decyzje zapisuj w artefaktach `_bmad-output/` i utrzymuj zgodność z kodem.
- **Bez zbędnej złożoności** — minimalny poprawny zakres zmian.
- **Krytyczne zmiany** (architektura, bezpieczeństwo, schemat bazy, produkcja) **tylko po wyraźnej zgodzie właściciela** projektu.
- **Nie commituj** sekretów, plików `.env` ani `node_modules/`.
- To repozytorium **nie zależy od Grok Bot** — używaj skilli BMad w dowolnym wspieranym narzędziu (Cursor, Claude Code, Codex).

## Jak korzystać z BMad

1. **Pierwsze kroki:** w czacie agenta wywołaj skill **`bmad`** i poproś o pomoc lub tour (`bmad setup` już wykonano w tym repo).
2. **Status instalacji:** `npx bmad-method@7.2.1 status` lub zapytaj `bmad` o status.
3. **Aktualizacja:** `npx bmad-method update`, potem ponownie `bmad setup` w narzędziu.
4. **Planowanie:** agenci specjalistyczni (np. `bmad-agent-analyst`, `bmad-agent-pm`, `bmad-agent-architect`, `bmad-agent-po`, `bmad-agent-ux-designer`, `bmad-agent-dev`).
5. **Mała zmiana w kodzie (gdy aplikacja powstanie):** `bmad-build` z opisem zakresu.
6. **Kontekst repozytorium:** skill `bmad-project-context` (adopt/refresh bloku poniżej).

### Wymagania narzędziowe (BMad v7)

- **Node.js 22+** i npm (instalator skilli)
- **uv** — [https://docs.astral.sh/uv/](https://docs.astral.sh/uv/) (skrypty `_bmad/scripts/`, `uv run …`)
- **Git**

## Engineering rules

These rules apply to every agent (Cursor, Codex, Claude Code). The detail is in [Implementation patterns and consistency rules](_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md#implementation-patterns-and-consistency-rules) and [Testing standard](_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md#testing-standard). Follow those sections. Do not copy a second version of them here.

- Layering (V-02): see [Implementation patterns](_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md#implementation-patterns-and-consistency-rules) — Server Action, then Zod, repository read, pure domain, repository write. Only repositories talk to Supabase.
- Naming: database `snake_case` and plural tables; TypeScript `camelCase`; components `PascalCase`; files `kebab-case`. Database types come from `supabase gen types`, never from a hand-written file.
- The service-role client is importable only from the reminder-cron module.
- Unit tests are mandatory for every business rule. pgTAP is mandatory for every RLS or policy change. The Quality Gates in the Testing Standard are required before merge to `main`.
- Tests run on a clean ephemeral Supabase (`supabase start`) and the deterministic seed. They never use the shared test project or production. Seed and test scripts refuse the production project ref.
- Do not commit secrets, `.env` files, or dependency directories.
- This repository is public. Do not commit personal data or rate values.

## Implementation

Owner workflow entry points (one role per chat): **`lpa-workflow`** (status: co dalej / jaki etap) i **`feature-development`** (start i orkiestracja nowej pracy) w `.agents/skills/`; proces w `workflows/feature-development/`.

LPA Delivery (Sofia plus `.agents/skills/lpa-delivery/`) manages implementation: [`docs/engineering/implementation/implementation-management.md`](docs/engineering/implementation/implementation-management.md).

## Policy

- Gałąź domyślna: `main`. Prace funkcjonalne na gałęziach `cursor/<krótki-opis>` (dowolny sufiks) i PR do `main`, o ile właściciel nie ustali inaczej.
- Nie zmieniaj widoczności repozytorium ani uprawnień bez polecenia właściciela.

## Integracja Linear (BMAD)

Przy każdej pracy dotyczącej **Linear**, **rejestracji wymagań biznesowych lub produktowych**, zgłoszeń (feedback, zmiany, błędy, ryzyka) oraz **zadań implementacyjnych** — przed utworzeniem lub aktualizacją issue przeczytaj [`docs/engineering/integrations/linear-policy.md`](docs/engineering/integrations/linear-policy.md). Szczegółowa treść wymagań, PRD, architektury i UX pozostaje w repozytorium (`_bmad-output/` i `docs/`); **repozytorium jest źródłem prawdy**, Linear służy warstwie operacyjnej i śledzeniu.

## Badania UX/UI (BMAD)

Przy pracy nad **UX/UI** (Sally, skill `bmad-agent-ux-designer` lub pokrewne workflow badawcze, nie implementacja) — przed użyciem zewnętrznych bibliotek referencyjnych przeczytaj [`docs/engineering/integrations/ux-design-policy.md`](docs/engineering/integrations/ux-design-policy.md). Wnioski z badań zapisuj w artefaktach `_bmad-output/` aktywnej inicjatywy; MCP w repo służy odkrywaniu wzorców, nie zastępuje dokumentacji projektowej.

## Running and verifying

Required PR gates before merge to `main` are listed in the architecture spine [Quality gates](_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md#quality-gates). Locally: `npm run typecheck`, `npm run lint`, `npm run test:unit`, `npm run test:integration`, `npm run test:pgtap`, `npm run test:migrations`, `npm run test:e2e`, `npm run build`, `npm run secret-scan`, `npm run test:types-drift`.

```bash
# Status BMad
npx bmad-method@7.2.1 status

# Walidacja konfiguracji centralnej
uv run _bmad/scripts/resolve_config.py --project-root . --check
```

## Conventions that differ from defaults

- Nazwa projektu w BMad: **Life Plan Academy** (`_bmad/custom/config.toml`), nie nazwa katalogu roboczego.
- Topologia repo: **monorepo** — `_bmad/` i `_bmad-output/` w korzeniu tego repozytorium.

<!-- bmad:context -->
<!-- Verified 2026-12-13 against bmad-setup. Managed by bmad-project-context; edits inside markers may be replaced on refresh. -->

## Kontekst zarządzany przez BMad

- Planowanie: folder `_bmad-output/`; aktywna inicjatywa ustawiana przez skill `bmad` / `bmad-agent-po`.
- Language: new and later repo documents are English. Existing Polish documents are not translated. Panel UI copy stays Polish (`_bmad/custom/rules.toml`, rule `lpa-language`).

<!-- /bmad:context -->

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
