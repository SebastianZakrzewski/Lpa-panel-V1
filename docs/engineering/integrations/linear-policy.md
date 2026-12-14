---
title: Polityka integracji BMAD ↔ Linear
status: aktywna
updated: 2026-12-14
audience: właściciel projektu, agenci BMAD, zespół inżynierski
---

# Polityka integracji BMAD ↔ Linear

Dokument jest niezależny od konkretnego modelu AI i środowiska agenta (Cursor, Claude Code, Codex itd.). Nie zakłada Grok Bot ani żadnego innego pojedynczego runtime’u.

## Status bieżący projektu

| Obszar | Stan (2026-12-14) |
| --- | --- |
| Faza projektowa (PRD, UX, architektura, epiki E01–E06) | **Zamknięta** — artefakty scalone na `main` (m.in. PR [#9](https://github.com/SebastianZakrzewski/Lpa-panel-V1/pull/9)–[#13](https://github.com/SebastianZakrzewski/Lpa-panel-V1/pull/13)) |
| Tabela trace PRD (BR, markery, mapowanie Linear) | Źródło prawdy dla markerów i kart BR — [`prd-panel-lpa-v1.md` → Traceability](../../../_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v1.md#traceability) |
| Karty story implementacyjne | **12** kart (**SEL-200** … **SEL-211**), status workflow Linear: **Backlog** |
| Indeks artefaktów BMad | [`_bmad-output/README.md`](../../../_bmad-output/README.md) |

---

## BR label sync with PRD trace table

After every **owner approval** or **marker change** in the repository (for example `[Z]`→`[F]`), and **once per merged design phase**, an agent or operator shall—**with owner approval before any Linear write**—reconcile BR cards against the PRD trace table:

1. Open the authoritative trace table: [`prd-panel-lpa-v1.md` → Traceability](../../../_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v1.md#traceability).
2. For each BR row that has a Linear issue, compare the card’s **LPA-Status** labels (`fakt`, `zalozenie`, `poza-v1`) and the narrative marker **[F]** / **[Z]** / **[OD]** with the trace table.
3. When Linear drifts from the trace table, prepare label or description updates; apply them in Linear only after the owner confirms.
4. The **PRD trace table is authoritative for markers**; the historical BR register draft is not.

Do not modify Linear without explicit owner approval for that sync pass.

---

## 1. Cel

Zintegrować **Linear** jako operacyjną warstwę zarządzania projektem, wspierającą istniejącą metodologię **BMAD**, bez zastępowania ani modyfikacji oryginalnej metodyki BMAD.

Projekt zakończył fazę Business Discovery (Mary) i przechodzi w stronę Product Requirements Engineering. Integracja ma wspierać **cały cykl życia oprogramowania**.

---

## 2. Źródło prawdy

| Linear — rejestr operacyjny | GitHub + artefakty BMAD — dokumentacja merytoryczna |
| --- | --- |
| Rejestr wymagań biznesowych (operacyjnie) | Kontekst biznesowy, PRD, wymagania funkcjonalne i niefunkcjonalne |
| Feedback interesariuszy | Architektura systemu, decyzje techniczne (ADR) |
| Prośby o funkcje, zmiany | Specyfikacje UX/UI |
| Zgłoszenia błędów, ryzyka projektu | Kryteria akceptacji, standardy inżynierskie |
| Zadania implementacyjne, priorytety, zależności | Trwała wiedza projektowa |
| Statusy operacyjne, przypisania | |

**Zasada:** szczegółowa dokumentacja projektu pozostaje w repozytorium i artefaktach `_bmad-output/`. Linear służy do **zarządzania operacyjnego i śledzenia postępu**. Unikaj niepotrzebnej duplikacji treści — Linear nie zastępuje dokumentacji.

---

## 3. Konfiguracja integracji

1. Zweryfikuj połączenie Linear (np. MCP lub API) i uprawnienia dostępne agentom i ludziom.
2. Zidentyfikuj właściwy workspace Linear, **zespół** i **projekt** (zespół i workspace potwierdza właściciel — patrz sekcja propozycji poniżej).
3. Sprawdź, czy dedykowany projekt już istnieje, zanim utworzysz nowy.
4. Powiąż projekt Linear z repozytorium GitHub tego repozytorium.
5. Skonfiguruj etykiety i statusy workflow zgodnie z niniejszą polityką (po akceptacji propozycji).
6. Zachowaj istniejącą konfigurację Linear, o ile zmiana nie jest konieczna i **zatwierdzona**.
7. Ustal śledzalność między issue w Linear a artefaktami BMAD (identyfikatory, linki, kotwice sekcji).

---

## 4. Odpowiedzialności agentów BMAD

| Rola / agent | Odpowiedzialność w Linear |
| --- | --- |
| **Business Analyst (Mary)** | Rejestrowanie wymagań biznesowych; zbieranie feedbacku interesariuszy; zapisywanie celów biznesowych, ryzyk, założeń i otwartych pytań; powiązanie wymagań z artefaktami BMAD. |
| **Product Manager (John)** | Przegląd wymagań biznesowych w Linear; analiza próśb o funkcje i zmian; powiązanie wymagań biznesowych z produktowymi; śledzalność issue ↔ PRD; wykrywanie braków i konfliktów. |
| **UX Designer (Sally)** | Przegląd wymagań użytkownika i feedbacku; rejestracja zadań projektowych UX/UI; śledzenie problemów użyteczności i otwartych pytań projektowych; linki do specyfikacji UX i zatwierdzonych decyzji projektowych. |
| **System Architect (Winston)** | Przegląd zatwierdzonych wymagań i ograniczeń technicznych; rejestracja ryzyk architektonicznych i zależności; issue wymagające dalszej analizy; linki do dokumentacji architektury i ADR; identyfikacja ryzyk wpływających na implementację. |
| **Product Owner** | Tworzenie issue implementacyjnych na podstawie zatwierdzonych epików i story BMAD; zależności i priorytety; wystarczający kontekst i odwołania w issue; zgodność roadmapy implementacji z Linear. |
| **Developer (Amelia)** | Pobieranie przypisanych zadań; wczytanie artefaktów BMAD przed implementacją; aktualizacja statusów i postępu; blokery i ustalenia techniczne; linki do commitów, PR i wyników weryfikacji. |
| **Quality Assurance** | Rejestracja defektów i regresji; wyniki weryfikacji; nierozwiązane problemy jakości i bezpieczeństwa; linki do testów i kryteriów akceptacji. |

---

## 5. Rejestracja wymagań biznesowych

Po zakończeniu Business Discovery:

1. Przeanalizuj artefakty discovery (np. `_bmad-output/discovery/`).
2. Wyekstrahuj **jawnie udokumentowane** wymagania biznesowe — **nie wymyślaj** brakujących.
3. Zarejestruj pojedyncze wymagania w Linear (po akceptacji właściciela i według szkicu rejestru).
4. Nadaj spójne identyfikatory (`BR-001`, `BR-002`, …).
5. Uwzględnij cele biznesowe, uzasadnienie, oczekiwane efekty i interesariuszy (**rolę**, nie nazwisko).
6. Każde wymaganie linkuj do autorytatywnego źródła w BMAD.
7. Odróżniaj wymagania zatwierdzone **[F]** od założeń **[Z]** i pozycji świadomie odłożonych poza v1 **[OD]**.
8. Przed utworzeniem issue **wyszukaj** istniejące — unikaj duplikatów (patrz **Status workflow** i **Wyszukiwanie duplikatów** poniżej).
9. **Na tym etapie nie twórz** zadań implementacyjnych.

### Status workflow (rejestr wymagań biznesowych)

Wszystkie issue **rejestru wymagań biznesowych** (markery **[F]**, **[Z]**, **[OD]**; typ `wymaganie-biznesowe` lub `pytanie-otwarte` dla [OD]) mają **status workflow Linear: Backlog**.

Statusy **Todo** i **In Progress** są zarezerwowane wyłącznie dla **zadań implementacyjnych** (`zadanie-implementacyjne`), tworzonych dopiero po zatwierdzeniu PRD i architektury.

**Zatwierdzenie merytoryczne** wymagania (fakt vs założenie vs poza v1) widać w **etykiecie grupy Status-BMAD** (`fakt`, `zalozenie`, `poza-v1` — w workspace współdzielonym z prefiksem `LPA-Status:…`), **nie** w statusie workflow zespołu SEL (workflow jest współdzielony z innymi projektami — **nie zmieniaj** definicji statusów zespołu).

### Wyszukiwanie duplikatów

Przed utworzeniem issue BR:

1. Wyszukaj po **prefiksie tytułu** z identyfikatorem, np. `[BR-003]` (zgodnie z konwencją z sekcji 9).
2. **Nie używaj** `includeArchived: true` w zapytaniach wyszukiwania (w konektorze Linear psuje trafność wyników i prowadzi do fałszywych duplikatów — patrz SEL-199).

Szkic rejestru (archiwum): [`linear-br-register-draft.md`](./linear-br-register-draft.md) — **nie jest** źródłem prawdy dla markerów; patrz tabela trace PRD.

---

## Story implementation cards

Story cards in Linear (for example **SEL-200**–**SEL-211** and later IDs) track **implementation work** against the ticket tree on `main`. They are not a substitute for story files in `_bmad-output/`.

| Field | Rule |
| --- | --- |
| **Title** | `[Exx.n]` + story title (aligned with the ticket file name / heading). |
| **Description** | Two to three sentences; **epic name**; **repo status** (e.g. not started, in PR); **dependencies**; **links** to the story markdown on `main` and to the PR that introduces or completes that story. |
| **Labels** | `zadanie-implementacyjne` and `implementacja` (plus workspace `LPA-Typ` / `LPA-Faza` when applicable). |
| **Workflow status** | **Backlog** until the owner or team moves a card to Todo / In Progress. |
| **Priority / assignee** | Do **not** set in automated agent workflows unless the owner explicitly requests it. |

---

## 6. Śledzalność wymagań

Łańcuch (każdy poziom linkuje poprzedni i artefakt w repo):

```text
Wymaganie biznesowe (BR)
  → Wymaganie produktowe (FR/NFR z PRD BMAD)
    → Decyzja architektoniczna (ADR-NNN)
      → Epik (E01…)
        → User story
          → Zadanie implementacyjne (Linear)
            → Weryfikacja (QA)
              → Wdrożenie
```

Issue w Linear na dowolnym poziomie powinno zawierać stabilne identyfikatory i link do odpowiedniego pliku w GitHub (z kotwicą sekcji, gdy to możliwe).

---

## 7. Zasady operacyjne

### Checklista przed utworzeniem lub aktualizacją issue w Linear

- [ ] Zweryfikuj **aktualną fazę BMAD** projektu (discovery / PRD / UX / architektura / implementacja / QA).
- [ ] Wczytaj kontekst projektu (`AGENTS.md`, niniejszą politykę, relevantne artefakty `_bmad-output/`).
- [ ] **Wyszukaj** istniejące issue (prefiks tytułu `[BR-NNN]` / `[FR-…]`; bez `includeArchived: true`; etykiety, identyfikator).
- [ ] Określ **kategorię** issue (typ z grupy `Typ` — patrz propozycja struktury).
- [ ] Zweryfikuj **źródło informacji** w repo (marker [F]/[Z]/[OD]).
- [ ] Zastosuj właściwe **etykiety** (w tym `Status-BMAD` i `Faza`).
- [ ] Utrzymaj **odwołania** do dokumentacji autorytatywnej (link + kotwica).
- [ ] Oceń, czy issue daje **realną wartość operacyjną** — nie konwertuj automatycznie całej dokumentacji na issue.

**Zasada:** twórz issue tylko wtedy, gdy wnoszą sens planowania, śledzenia lub komunikacji operacyjnej.

---

## 8. Nadzór i guardrails

### Checklista guardrails

- [ ] Zachowaj oryginalną metodologię BMAD, skille, agentów i workflow.
- [ ] **Nie generuj** zadań implementacyjnych przedwcześnie.
- [ ] **Nie traktuj** próśb klienta jako zatwierdzonych wymagań bez akceptacji właściciela projektu.
- [ ] **Nie rozpoczynaj** implementacji bez zatwierdzonych wymagań i wystarczającego kontekstu technicznego.
- [ ] **Nie modyfikuj** samodzielnie zatwierdzonych wymagań biznesowych ani decyzji architektonicznych.
- [ ] **Nie zatwierdzaj, odrzucaj ani nie priorytetyzuj** samodzielnie nowych próśb klienta.
- [ ] **Nie twórz** zduplikowanych projektów ani issue.
- [ ] **Nie ujawniaj** poufnych informacji projektu (dane osobowe, stawki, numery kont, treść umów — szczególnie w publicznym repo).
- [ ] **Wymagaj akceptacji człowieka** przy zmianach krytycznych (architektura, bezpieczeństwo, produkcja — zgodnie z `AGENTS.md`).

### Mapowanie markerów BMAD na Linear (propozycja — do akceptacji właściciela)

| Marker w artefakcie BMAD | Znaczenie | Etykieta Linear (`Status-BMAD`) | Uwaga |
| --- | --- | --- | --- |
| **[F]** | Fakt / zatwierdzone przez właściciela lub klienta | `fakt` | Może być kandydatem do rejestru wymagań biznesowych |
| **[Z]** | Założenie do potwierdzenia | `zalozenie` | **Nigdy** nie traktować jako zatwierdzone wymaganie |
| **[OD]** | Świadomie odłożone poza zakresem v1 | `poza-v1` | **Nigdy** nie traktować jako zatwierdzone wymaganie na v1; issue typu pytanie / ryzyko / prośba o funkcję |

Każdy marker **[Z]** i **[OD]** na issue powinien być widoczny w etykiecie `Status-BMAD`, niezależnie od typu issue.

---

## 9. Identyfikatory (propozycja — do akceptacji właściciela)

| Klasa | Format | Przykład | Gdzie źródło prawdy |
| --- | --- | --- | --- |
| Wymaganie biznesowe | `BR-NNN` | `BR-003` | Discovery, brief, później PRD (trace) |
| Wymaganie produktowe | ID z szablonu PRD BMAD | `FR-…`, `NFR-…` | `_bmad-output/…prd…` |
| Epik | `E01`, `E02`, … | `E01` | PRD / plan epików BMAD |
| Decyzja architektoniczna | `ADR-NNN` | `ADR-001` | `docs/` lub `_bmad-output/` (po ustaleniu ścieżki) |

**Tytuł issue w Linear:** identyfikator na początku, np. `[BR-003] Raport zerowy obowiązkowy`.

Wymagania produktowe w tytule issue: np. `[FR-012] …` po nadaniu ID w PRD.

---

## 10. Proponowana struktura Linear (propozycja — do akceptacji właściciela)

- **Jeden projekt** dla Panelu LPA w **istniejącym zespole** Linear (nazwa zespołu i workspace — do potwierdzenia przez właściciela; **nie zakładamy** nowego zespołu).
- Powiązanie projektu z repozytorium GitHub: `SebastianZakrzewski/Lpa-panel-V1` (lub aktualny remote organizacji).

### Grupy etykiet

**Typ** (jedna główna etykieta typu na issue):

| Wartość | Zastosowanie |
| --- | --- |
| `wymaganie-biznesowe` | Rejestr BR |
| `wymaganie-produktowe` | FR/NFR z PRD |
| `feedback` | Opinia interesariusza |
| `prosba-o-funkcje` | Nowa funkcja — wymaga akceptacji |
| `zmiana` | Change request |
| `bug` | Defekt |
| `ryzyko` | Ryzyko projektu |
| `pytanie-otwarte` | Pytanie / zakres poza v1 [OD] |
| `zadanie-implementacyjne` | Praca developerska (dopiero po zatwierdzeniu zakresu) |

**Status-BMAD** (marker merytoryczny, można łączyć z Typ):

- `fakt`, `zalozenie`, `poza-v1` (deliberately deferred outside v1)

**Faza** (faza życia projektu BMAD):

- `discovery`, `prd`, `ux`, `architektura`, `implementacja`, `qa`

### Workspace współdzielony

Jeśli workspace Linear obsługuje wiele projektów, **zalecany prefiks** etykiet lub grupy, np. `LPA-Typ:wymaganie-biznesowe`, `LPA-Faza:prd`, `LPA-Status:fakt` — aby uniknąć kolizji z innymi produktami. Dokładna konwencja nazewnictwa do zatwierdzenia przez właściciela.

---

## 11. Treść issue w Linear

Issue ma być **krótkie i operacyjne**. Szczegóły pozostają w repo.

**Minimalny szablon:**

1. **Krótki opis** (1–3 zdania).
2. **Cel biznesowy** — po co to istnieje.
3. **Oczekiwany efekt** — co ma być prawdą po spełnieniu.
4. **Interesariusz** — rola (np. trener, administrator panelu, właściciel projektu), bez nazwisk i danych osobowych.
5. **Źródło** — link do pliku w GitHub z kotwicą sekcji + marker [F]/[Z]/[OD].
6. **Śledzalność** — link do nadrzędnego BR / FR / epiku / ADR (gdy dotyczy).

**Nie duplikuj** w Linear pełnych tabel domenowych, specyfikacji warsztatu ani treści umowy — odwołuj się do artefaktu.

---

## 12. Trwała polityka integracji

- Niniejszy plik: `docs/engineering/integrations/linear-policy.md`.
- Odwołanie w `AGENTS.md` — każdy agent kompatybilny powinien móc odkryć i stosować politykę.
- **Nie modyfikuj** oryginalnych plików BMAD poza dozwolonymi nadpisaniami (`_bmad/custom/`, skille w `.agents/skills/`).

---

## 13. Weryfikacja integracji

Przed włączeniem zautomatyzowanych workflow wykonaj **kontrolowany test** (ręczny lub z agentem pod nadzorem):

### Checklista testu kontrolnego

- [ ] Agent / operator potrafi **odnaleźć** właściwy projekt Linear Panelu LPA.
- [ ] Działa **wyszukiwanie** istniejących issue po prefiksie `[BR-NNN]` (bez `includeArchived: true`; brak duplikatów przy ponownej rejestracji).
- [ ] Tworzenie i aktualizacja issue odbywa się **w granicach uprawnień**.
- [ ] Etykiety z grup `Typ`, `Status-BMAD`, `Faza` (lub prefiks LPA) są **stosowane poprawnie**.
- [ ] Issue zawierają **linki** do dokumentacji BMAD w GitHub.
- [ ] Oddzielenie odpowiedzialności Linear (operacje) vs GitHub (prawda merytoryczna) jest **zachowane**.
- [ ] Markery **[Z]** i **[OD]** nie są promowane do statusu „zatwierdzone wymaganie” bez decyzji właściciela.

---

## 14. Wykonanie początkowe (plan)

1. Zweryfikować integrację Linear (po akceptacji właściciela).
2. Przeanalizować artefakty Business Discovery.
3. Zaproponować strukturę projektu Linear i wymagane etykiety (**ten dokument + sekcje „propozycja”**).
4. Przedstawić wyekstrahowane wymagania biznesowe do przeglądu (**szkic rejestru BR**).
5. Zarejestrować **zatwierdzone** wymagania biznesowe w Linear (po akceptacji — poza tym zadaniem, jeśli właściciel nie zleci).
6. Ustanowić odwołania do dokumentacji BMAD.
7. Zapisać politykę integracji w repozytorium GitHub (**wykonane tym PR**).
8. Przygotować środowisko pod Product Requirements Engineering z Johnem.

**Nie przechodzić** do implementacji oprogramowania na tym etapie.

---

## 15. Powiązane dokumenty

| Dokument | Ścieżka |
| --- | --- |
| Instrukcje agentów | [`AGENTS.md`](../../../AGENTS.md) |
| Discovery sesja 01 | `_bmad-output/discovery/discovery-sesja-01.md` |
| Brief panelu LPA | `_bmad-output/brief-panel-lpa/brief-panel-lpa.md` |
| Szkic rejestru BR (archiwum) | [`linear-br-register-draft.md`](./linear-br-register-draft.md) — authoritative markers: [PRD trace table](../../../_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v1.md#traceability) |
| Tabela trace PRD | [`prd-panel-lpa-v1.md` → Traceability](../../../_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v1.md#traceability) |