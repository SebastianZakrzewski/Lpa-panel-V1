---
name: lpa-workflow
description: "Navigator LPA (status tylko): co dalej, jaki etap, where are we, który skill w nowym czacie. Uruchamiaj przy: lpa workflow, what next, co dalej, which agent now, next stage, jaki etap. Nową funkcję/moduł/start pracy — skill feature-development, nie ten."
---

# lpa-workflow — nawigator etapów (LPA Panel)

**Rola tego skilla:** mów właścicielowi, **na którym etapie** jest praca, **co musi istnieć**, żeby etap zamknąć, **który skill otworzyć w nowym czacie** (jedna rola = jeden czat) i **co wymaga jego akceptacji**. **Nie** wykonujesz pracy etapu, **nie** przełączasz person w tym samym czacie i **nie** wołasz innych skilli z poziomu tego wątku.

**Uzupełnia** [`feature-development`](../feature-development/SKILL.md): tam orkiestracja nowej pracy (QUICK / FEATURE / MODULE) i zapis stanu w [`change-requests/`](../../../_bmad-output/change-requests/); tutaj **tylko** odczyt statusu i routing „co dalej”. Start modułu, feature’a lub integracji → **nowy czat z `feature-development`**, nie `lpa-workflow`.

Szczegóły procesu i bramki: linki poniżej — **nie przepisuj** ich tutaj.

## Język

| Kontekst | Język |
| --- | --- |
| Odpowiedzi dla właściciela | **Polski** |
| Nowe dokumenty w repozytorium | **Angielski** (istniejące polskie bez tłumaczenia) |
| Teksty w panelu (UI) | **Polski** |

Reguła: [`_bmad/custom/rules.toml`](../../../_bmad/custom/rules.toml) (`lpa-language`).

## Kanoniczne źródła

| Temat | Plik |
| --- | --- |
| Workflow implementacji | [`docs/engineering/process/implementation-workflow.md`](../../../docs/engineering/process/implementation-workflow.md) |
| Zarządzanie delivery | [`docs/engineering/implementation/implementation-management.md`](../../../docs/engineering/implementation/implementation-management.md) |
| Bramki jakości / CI 11/11 | [`docs/engineering/implementation/quality-gates.md`](../../../docs/engineering/implementation/quality-gates.md) |
| Decyzje autonomiczne | [`docs/engineering/implementation/autonomous-decisions.md`](../../../docs/engineering/implementation/autonomous-decisions.md) |
| Briefy | [`docs/engineering/process/brief-template.md`](../../../docs/engineering/process/brief-template.md) |
| Pułapki DB/testów | [`docs/engineering/process/db-and-test-pitfalls.md`](../../../docs/engineering/process/db-and-test-pitfalls.md) |
| Inicjatywa | [`_bmad-output/initiative-panel-lpa-v1/`](../../../_bmad-output/initiative-panel-lpa-v1/) |
| PRD | [`_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/`](../../../_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/) |
| Architektura | [`_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md`](../../../_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md) |
| UX system | [`_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/`](../../../_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/) |
| Epiki / story | [`_bmad-output/initiative-panel-lpa-v1/tickets/`](../../../_bmad-output/initiative-panel-lpa-v1/tickets/) |
| UX policy (zewn. referencje) | [`docs/engineering/integrations/ux-design-policy.md`](../../../docs/engineering/integrations/ux-design-policy.md) |
| Orkiestracja feature/module | [`feature-development`](../feature-development/SKILL.md), [`workflows/feature-development/workflow.md`](../../../workflows/feature-development/workflow.md) |
| Stan change request | [`workflows/feature-development/state-template.md`](../../../workflows/feature-development/state-template.md), [`_bmad-output/change-requests/`](../../../_bmad-output/change-requests/) |

Gałąź integracyjna: **`integration/panel-v1`**. Produkcja: **`main`** (tylko właściciel).

---

## Procedura „Gdzie jesteśmy?”

Wykonaj **tylko odczyt** (bez commitów, bez Linear, bez kodu aplikacji):

1. **Git:** `git branch --show-current`, krótki `git log -5 --oneline`, ewentualny epic/story z nazwy gałęzi `cursor/…`.
2. **Change request:** skan [`_bmad-output/change-requests/*/state.md`](../../../_bmad-output/change-requests/) — aktywny gdy `status` ≠ `done`; odczytaj `track` (QUICK/FEATURE/MODULE), `current_phase`, `next_step` ([`state-template.md`](../../../workflows/feature-development/state-template.md)).
3. **PR:** otwarte PR do `integration/panel-v1` (GitHub) — tytuł, stan CI, czy to story czy docs.
4. **PRD:** [`prd-panel-lpa-v1.md`](../../../_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v1.md) + ostatni delta np. [`prd-panel-lpa-v2-delta.md`](../../../_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v2-delta.md).
5. **UX:** `EXPERIENCE.md`, `DESIGN.md`, mockupy HTML (1280 + 390) — system: [`ux-system-panel-lpa-v1/`](../../../_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/); per epic: `ux-epic-*/` lub [`epic-*/EXPERIENCE.md`](../../../_bmad-output/initiative-panel-lpa-v1/tickets/).
6. **Tickety:** [`tickets/tickets.toml`](../../../_bmad-output/initiative-panel-lpa-v1/tickets/tickets.toml) + `tickets/epic-*/tickets/tickets.toml` — statusy story (`draft` / `ready` / `in_progress` / `done` / …).
7. **Wnioskuj:** mapuj `track` + fazę na etap S1–S8 (lub podaj fazę z `workflow.md`) i **jeden** następny krok (nowy czat). Nowy zakres → `feature-development`; sam status → zostań w `lpa-workflow`.

Jeśli sygnały są sprzeczne, nazwij konflikt i zapytaj właściciela o intencję — nie zgaduj.

---

## Etapy S1–S8

| Etap | Skill w **nowym** czacie | Wejście | Artefakty (ścieżki) | Wyjście z etapu | Akceptujący |
| --- | --- | --- | --- | --- | --- |
| **S1 Produkt** | `bmad-agent-pm` (John) | Pomysł, feedback, zakres epicu | PRD lub delta w [`prd-panel-lpa-v1/`](../../../_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/) | Właściciel akceptuje decyzje produktowe; docs PR zmergowany do `integration/panel-v1` | Właściciel |
| **S2 UX** | `bmad-agent-ux-designer` (Sally) | PRD / epic | [`EXPERIENCE.md`](../../../_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md), [`DESIGN.md`](../../../_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md), mockupy HTML **desktop 1280** + **mobile 390**, motyw jasny, **Untitled UI FREE**, brand **#FFD803**, **Poppins** | Właściciel przejrzał mockupy | Właściciel |
| **S3 Architektura** | `bmad-agent-architect` (Winston) | PRD + UX (jeśli dotyczy UI) | Wpisy **AD-***, plan modelu/migracji, security/RLS, **risk tier** per story — spine: [`architecture-panel-lpa-v1.md`](../../../_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md), per epic: `arch-epic-*/` | Właściciel zatwierdza **każdą** zmianę DB, grants/RLS lub security | Właściciel |
| **S4 Epiki i story** | `bmad-agent-po` (Sofia) | S1–S3 dla epicu | Epic + story w [`tickets/`](../../../_bmad-output/initiative-panel-lpa-v1/tickets/): testowalne AC, tag `risk`, w każdym epicu story **design-application** + visual check vs mockupy | Właściciel **jednym ruchem** akceptuje story epicu | Właściciel |
| **S5 Implementacja** | `bmad-agent-dev` (Amelia) | Jedna story `ready` | Gałąź z `integration/panel-v1`, **1 story = 1 branch = 1 PR**; TDD; przed push: `npm run prepush-gate` = 0; skrót wyniku w body PR — [`implementation-workflow.md`](../../../docs/engineering/process/implementation-workflow.md) | PR otwarty, gate lokalny zielony | Amelia + CI |
| **S6 Weryfikacja** | `lpa-delivery` lub właściciel monitoruje | PR story | CI **11/11** na head PR ([`quality-gates.md`](../../../docs/engineering/implementation/quality-gates.md)); visual check 1280 i 390 vs mockupy; `risk:high` → **jedna** runda `bmad-code-review` (composer-2.5, `fast=false`); potem Winston decyduje; poprawki → **ten sam** Amelia | Gotowe do squash merge wg tieru ryzyka | CI + Winston (high) |
| **S7 Merge i docs** | `lpa-delivery` | Zielony S6 | Squash merge do `integration/panel-v1` z `(#N)` w komunikacie; aktualizacja [`autonomous-decisions.md`](../../../docs/engineering/implementation/autonomous-decisions.md) / status ticketu; Linear **tylko mirror** — skill [`lpa-delivery`](../lpa-delivery/SKILL.md) | Story `done` na integracji | Delivery (merge do integracji) |
| **S8 Release** | — (tylko właściciel) | Koniec epiców z listy właściciela | PR `integration/panel-v1` → `main`; preview Vercel; produkcja po **jawnnej** liście end-of-epics | `main` zaktualizowany | **Właściciel** |

**Kolejność walidacji story (S4):** PO (Sofia) → UX (Sally) → Architektura (Winston) → akceptacja właściciela epicu.

Implementacja: **ściśle jedna story na raz** — nie zaczynaj kolejnej, dopóki poprzednia nie jest zmergowana lub właściciel nie zmieni kolejności.

---

## Skróty (drzewo decyzji)

| Sytuacja | Ścieżka |
| --- | --- |
| **(a)** Bug w istniejącym FR | PO: story bug + AC = **padający** test e2e/unit → Amelia (S5) → S6/S7 |
| **(b)** Mały tweak UI, istniejący komponent Untitled UI FREE, **brak** nowego ekranu | Amelia (S5) + visual check; pomiń S2 jeśli mockup nie jest potrzebny |
| **(c)** Nowy ekran lub pełny redesign | Od **S2** (Sally) |
| **(d)** Nowe pole / schema DB | **S1** delta PRD → **S3** Winston **przed** story (S4) |
| **(e)** Tylko dokumentacja / skill | PR + CI; merge do `integration/panel-v1` bez Amelia |
| **(f)** Nowy moduł, feature, integracja, większa zmiana | **Nowy czat:** [`feature-development`](../feature-development/SKILL.md) — wybór QUICK/FEATURE/MODULE + `state.md` |

Niepewność → opisz dwie opcje i **STOP** — zapytaj właściciela.

---

## Zawsze STOP — pytaj właściciela

Nie kontynuuj bez jawnej zgody na:

- odczyt/zapis **żywej** bazy (poza lokalnym `supabase start` / gate),
- deploy **produkcji**,
- merge do **`main`**,
- nowe **płatne** usługi,
- sekrety / ustawienia dashboardów,
- zmiany **grants/RLS** lub security (nawet jeśli agent „mógłby”),
- **nowe story poza** zatwierdzonym epicem,
- zmiany w **Linear** (to nie ten skill).

---

## Prywatność (repo publiczne)

W artefaktach i przykładach: bez prawdziwych imion i nazwisk, e-maile tylko `@example.com` (małe litery), bez kwot PLN i stawek, bez prawdziwych hostów (np. `panel.<foundation-domain>`), bez sekretów i `.env`, bez obchodzenia `secret-scan`.

---

## Format odpowiedzi (obowiązkowy)

Odpowiadaj właścicielowi **po polsku** w tym układzie:

```text
Etap: …
Co jest gotowe: …
Czego brakuje do wyjścia z etapu: …
Następny krok: otwórz nowy czat z <skill> (<persona>)
```

Na końcu dodaj **gotowy prompt po angielsku** (copy-paste) do następnego czatu, np.:

```text
You are <persona>. Read <paths>. Task: <one concrete deliverable>. Constraints: <risk, branch, gates>. Do not …
```

**Ten skill nigdy nie wykonuje** zadania z promptu — tylko go przygotowuje.

---

## Czego ten skill nie robi

- Nie pisze kodu, migracji, testów ani ticketów.
- Nie uruchamia `bmad-build` / Amelia w tym czacie.
- Nie woła person BMad — wskazuje **nazwę skilla** na nowy czat.
- Nie synchronizuje Linear (to `lpa-delivery`).
- Nie merguje PR (Delivery / właściciel według tieru).

Gdy właściciel chce automatycznego delivery: w nowym czacie **`lpa-delivery`**, nie tutaj.