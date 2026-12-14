# Linear sync (one-way, operational)

Read [`docs/engineering/integrations/linear-policy.md`](../../../docs/engineering/integrations/linear-policy.md) before creating or updating issues.

## Scope

| Field | Value |
| --- | --- |
| Team | **SEL** |
| Project | **Panel LPA v1** |
| Direction | **Repo → Linear** only. Linear status reflects progress; requirements stay in git. |

Do not search with `includeArchived: true` (per policy).

## Implementation story cards

Operational mapping for v1 stories (build order). Repo story file is authoritative; Linear issue holds short summary, links, and status.

| Linear issue | Epic | Story id | Repo entry (under `tickets/`) |
| --- | --- | --- | --- |
| SEL-200 | E01 Konto | 1 | `epic-konto-i-profil-trenera/tickets/story-rejestracja-potwierdzenie-i-profil-firmy` |
| SEL-201 | E01 Konto | 2 | `epic-konto-i-profil-trenera/tickets/story-logowanie-odzyskiwanie-hasla-i-przelacznik-rol` |
| SEL-202 | E02 Placówki | 1 | `epic-placowki-trenera/tickets/story-trener-prowadzi-wlasne-placowki` |
| SEL-203 | E02 Placówki | 2 | `epic-placowki-trenera/tickets/story-administrator-czyta-wszystkie-placowki` |
| SEL-204 | E03 Raport | 1 | `epic-raport-miesiaca-i-warsztaty/tickets/story-miesiac-bez-warsztatow` |
| SEL-205 | E03 Raport | 2 | `epic-raport-miesiaca-i-warsztaty/tickets/story-miesiac-z-warsztatami` |
| SEL-206 | E04 Terminy | 1 | `epic-terminy-i-statusy/tickets/story-okno-obowiazku-i-zalegle` |
| SEL-207 | E04 Terminy | 2 | `epic-terminy-i-statusy/tickets/story-spoznienie-nie-blokuje` |
| SEL-208 | E05 Powiadomienia | 1 | `epic-powiadomienia/tickets/story-przypomnienie-i-spoznienie` |
| SEL-209 | E05 Powiadomienia | 2 | `epic-powiadomienia/tickets/story-kopia-nocna-i-wartownik` |
| SEL-210 | E06 Admin | 1 | `epic-panel-administratora-i-eksporty/tickets/story-administrator-czyta-miesiac` |
| SEL-211 | E06 Admin | 2 | `epic-panel-administratora-i-eksporty/tickets/story-administrator-pobiera-miesiac` |

If an issue id is already taken or diverges in Linear, stop and align with the owner before duplicating.

## When to update Linear

On delivery milestones (after repo `mark` or owner confirmation):

- **Start** → In Progress (or team-equivalent in Started group)
- **PR open + in review** → In Review
- **CI green + review pass** → ready for owner merge (operational comment; not Done until owner merges and confirms)
- **Blocked** → comment + blocked state per team workflow
- **Dropped / descoped** → only on owner instruction

Issue body template: policy section 11 (short operational text + link to story file on GitHub).

Labels: include `zadanie-implementacyjne`, `LPA-Faza:implementacja`, and story `risk` / `hitl` labels when present in repo metadata.