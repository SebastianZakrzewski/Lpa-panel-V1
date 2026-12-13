# Life Plan Academy — panel (LPA)

Platforma edukacyjna dla **Fundacji Kamińskiego**, realizowana przez **SellGenius**.

To repozytorium zawiera **przenośne środowisko inżynierskie BMad Method v7** (oficjalna metoda [BMAD](https://docs.bmad-method.org/)) pod planowanie, wymagania, architekturę i delivery — **bez jeszcze zaimplementowanej aplikacji**.

## Szybki start

### Wymagania

| Narzędzie | Wersja / uwagi |
|-----------|----------------|
| Node.js | 22+ |
| npm | do instalatora `npx bmad-method` |
| [uv](https://docs.astral.sh/uv/) | skrypty BMad (`uv run`) |
| Git | — |

### Narzędzia AI

Skille są zainstalowane dla:

- **Cursor** — `.agents/skills/`
- **OpenAI Codex** — `.agents/skills/`
- **Claude Code** — `.claude/skills/` (symlinki)

W czacie wywołaj skill **`bmad`** lub zapytaj „uruchom bmad setup/status”.

### Komendy

```bash
npx bmad-method@7.2.1 status
npx bmad-method@7.2.1 update   # po aktualizacji: bmad setup w IDE
```

## Struktura

| Ścieżka | Opis |
|---------|------|
| `AGENTS.md` | Zasady projektu i użycie BMad dla agentów AI |
| `_bmad/` | Runtime BMad (config, skrypty) |
| `_bmad/custom/` | Nadpisania zespołowe (język PL, nazwa projektu) |
| `_bmad-output/` | Dokumentacja i artefakty planistyczne |
| `.agents/skills/` | Zainstalowane skille BMad |
| `skills-lock.json` | Pin wersji skilli (Skills CLI) |

## Moduły BMad

- **Core Tools** 7.2.1 — agent `bmad`, facilitation, review, ingest, customize
- **Method (BMM)** 7.2.1 — agenci SDLC, `bmad-build`, QA, project context

## Licencja projektu

Kod aplikacji LPA — do ustalenia przez właściciela. Komponenty BMad Method: [MIT](https://github.com/bmad-code-org/BMAD-METHOD/blob/main/LICENSE).