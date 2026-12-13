---
document: discovery-plan
project: Life Plan Academy (LPA)
author-persona: Mary (bmad-agent-analyst)
created: 2026-12-13
status: draft
scope: plan-discovery-biznesowy (bez projektowania systemu i implementacji)
---

# Plan discovery biznesowego — Life Plan Academy (LPA)

**Cel tego dokumentu:** zaplanować, jak zebrać i sformalizować wymagania biznesowe LPA, mając dziś wyłącznie kontekst repozytorium inżynierskiego BMad. Dokument **nie** zawiera decyzji produktowych ani projektu rozwiązania — tylko to, co wynika z repo, pytania do interesariuszy, ryzyka i proponowaną ścieżkę BMAD.

**Odbiorcy:** właściciel projektu, Fundacja Kamińskiego, zespół SellGenius, agenci planistyczni BMad.

---

## 1. Co wiemy na pewno (ze źródłem w repozytorium)

| # | Fakt | Źródło |
|---|------|--------|
| 1 | Projekt nazywa się **Life Plan Academy (LPA)**. | `_bmad/custom/config.toml`, `AGENTS.md`, `README.md` |
| 2 | LPA jest opisane jako **platforma** dla **Fundacji Kamińskiego**, realizowana przez **SellGenius**. | `AGENTS.md`, `_bmad/custom/rules.toml`, `README.md` |
| 3 | W `README.md` LPA określono jako **platformę edukacyjną**. | `README.md` |
| 4 | Repozytorium GitHub: **Lpa-panel-V1** (nazwa sugeruje wariant „panel”, lecz repo nie opisuje zakresu funkcjonalnego panelu). | `README.md`, nazwa repozytorium (kontekst zewnętrzny względem plików) |
| 5 | Stan techniczny: **faza bootstrapu inżynierskiego** — środowisko BMad v7, **brak zaimplementowanej aplikacji** LPA. | `AGENTS.md`, `README.md` |
| 6 | Zainstalowano **BMad Method 7.2.1** (Core Tools + Method/BMM); wersja przypięta w `skills-lock.json`. | `README.md`, `skills-lock.json`, `AGENTS.md` |
| 7 | Artefakty planistyczne mają trafiać do `_bmad-output/`; język dokumentów planistycznych: **polski**. | `_bmad/config.toml`, `_bmad-output/README.md`, `_bmad/custom/rules.toml`, `AGENTS.md` |
| 8 | Topologia repo: **monorepo** — `_bmad/` i `_bmad-output/` w korzeniu. | `_bmad/config.toml`, `AGENTS.md` |
| 9 | Skille agentów (m.in. analyst, pm, architect, po, ux-designer, dev) są zainstalowane pod `.agents/skills/` (oraz `.claude/skills/`). | `README.md`, `AGENTS.md`, `skills-lock.json` |
| 10 | Wymagania narzędziowe dla pracy z BMad: Node.js 22+, npm, uv, Git. | `AGENTS.md`, `README.md` |
| 11 | Gałąź domyślna: `main`; prace funkcjonalne na gałęziach `cursor/<opis>-1aaf` i PR do `main` (chyba że właściciel ustali inaczej). | `AGENTS.md` |
| 12 | Krytyczne zmiany (architektura, bezpieczeństwo, schemat bazy, produkcja) wymagają **wyraźnej zgody właściciela** przed realizacją. | `AGENTS.md`, `_bmad/custom/rules.toml` |
| 13 | Repozytorium git jest **źródłem prawdy**; dokumentacja planistyczna ma być zsynchronizowana z decyzjami i kodem. | `AGENTS.md`, `_bmad/custom/rules.toml` |
| 14 | Licencja kodu aplikacji LPA: **do ustalenia przez właściciela**; komponenty BMad: MIT. | `README.md` |
| 15 | W `_bmad-output/` poza tym planem **nie ma** jeszcze innych artefaktów discovery, PRD ani drzewa ticketów (`tickets/`). | `_bmad-output/README.md`, stan katalogu w repo |

---

## 2. Pytania do interesariuszy (z priorytetem)

Skala priorytetów: **P0** — blokuje sensowny product brief / PRD; **P1** — wysokie; **P2** — średnie; **P3** — można odłożyć na późniejszą iterację discovery.

Legenda adresata: **FK** = Fundacja Kamińskiego, **SG** = SellGenius, **Właściciel** = właściciel projektu (repo / produkt).

### 2.1 Cel, wizja i kontekst strategiczny

| Priorytet | Pytanie | Adresat |
|-----------|---------|---------|
| P0 | Jaki **problem organizacyjny lub społeczny** ma rozwiązać LPA i dla kogo (w jednym akapicie, językiem fundacji)? | FK |
| P0 | Jaka jest **różnica** między „Life Plan Academy” a innymi programami edukacyjnymi fundacji (jeśli istnieją)? | FK |
| P0 | Czy „panel” w nazwie repozytorium (**Lpa-panel-V1**) oznacza konkretny zakres (np. panel administracyjny, panel uczestnika, oba), czy to nazwa robocza? | Właściciel / SG |
| P1 | Jakie **cele mierzalne** fundacja chce osiągnąć w horyzoncie 12–24 miesięcy (np. liczba uczestników, ukończenia, wpływ programowy)? | FK |
| P1 | Czy istnieje **mandat formalny** (umowa, grant, strategiczny dokument fundacji) definiujący LPA? Jeśli tak — gdzie jest dostępny materiał źródłowy (poza repo)? | FK, SG |
| P2 | Czy LPA ma być **flagowym** produktem cyfrowym fundacji, czy elementem szerszego ekosystemu (strona WWW, CRM, LMS zewnętrzny)? | FK, SG |

### 2.2 Użytkownicy, role i uprawnienia (perspektywa biznesowa)

| Priorytet | Pytanie | Adresat |
|-----------|---------|---------|
| P0 | Kto są **główni użytkownicy końcowi** (np. uczestnik kursu, mentor, koordynator programu, administrator fundacji, partner zewnętrzny)? | FK |
| P0 | Jakie **role** muszą istnieć w produkcie z perspektyki fundacji (bez technicznych nazw kont — opis czynności i odpowiedzialności)? | FK |
| P1 | Czy użytkownicy to wyłącznie **personel i beneficjenci fundacji**, czy także osoby spoza organizacji (np. trenerzy zewnętrzni, absolwenci jako społeczność)? | FK |
| P1 | Czy przewidziano **wielojęzyczność** lub dostępność (WCAG) jako wymaganie biznesowe od dnia pierwszego? | FK, SG |
| P2 | Jak wygląda **onboarding** użytkownika dziś (poza systemem) i co ma się zmienić po wdrożeniu LPA? | FK |

### 2.3 Procesy i scenariusze (to-be)

| Priorytet | Pytanie | Adresat |
|-----------|---------|---------|
| P0 | Jakie **3–5 kluczowych ścieżek** („od rejestracji do certyfikatu”, „od publikacji kursu do raportu”) muszą działać w pierwszym sensownym wydaniu produktu (MVP / faza 1)? | FK, SG |
| P0 | Czy LPA obejmuje wyłącznie **naukę online**, także **blended**, czy też wyłącznie **zarządzanie programem** bez treści lekcyjnych w systemie? | FK |
| P1 | Jak dziś przebiega **rekrutacja uczestników**, **ocena postępów**, **certyfikacja** lub **raportowanie do grantodawców** — co ma zostać zdigitalizowane? | FK |
| P1 | Czy są **procesy zatwierdzania** (np. treść kursu, dane osobowe juniorów) wymagające ścieżek akceptacji? | FK |
| P2 | Jak wygląda **obsługa wyjątków** (rezygnacja, przeniesienie między grupami, powtarzanie modułu)? | FK |

### 2.4 Dane osobowe, RODO i zgodność

| Priorytet | Pytanie | Adresat |
|-----------|---------|---------|
| P0 | Jakie **kategorie danych osobowych** będą przetwarzane (dorośli, młodzież, dane wrażliwe, pliki medyczne/psychologiczne — jeśli dotyczy programu)? | FK |
| P0 | Kto jest **administratorem danych** (fundacja vs wykonawca) i czy istnieje / będzie **umowa powierzenia** z SellGenius? | FK, SG |
| P0 | Jakie są **wymagania prawne** specyficzne dla fundacji (statut, polityki wewnętrzne, raportowanie)? | FK |
| P1 | Jak długo dane mają być **przechowywane** i jakie są wymagania co do **eksportu / usunięcia** na żądanie? | FK |
| P1 | Czy potrzebne są **zgody** (marketing, kontakt z rodzicem, badania ewaluacyjne) — jakie scenariusze? | FK |
| P2 | Czy planowane jest **logowanie audytowe** działań administratorów z perspektywy compliance (tak/nie, zakres)? | FK, SG |

### 2.5 Integracje i ekosystem (poziom biznesowy)

| Priorytet | Pytanie | Adresat |
|-----------|---------|---------|
| P0 | Czy LPA ma **zastąpić** istniejące narzędzia, czy **integrować się** z nimi (lista systemów: strona, płatności, wideokonferencje, LMS, CRM, księgowość, e-mail)? | FK, SG |
| P1 | Czy fundacja ma **preferowanych dostawców** (np. hosting, płatności, newsletter) wynikających z polityki IT lub umów ramowych? | FK |
| P1 | Czy wymagane jest **logowanie jednokrotne (SSO)** z istniejącą infrastrukturą fundacji? | FK, SG |
| P2 | Czy dane mają być **eksportowane** do BI / raportów grantowych w określonym formacie? | FK |

### 2.6 Budżet, terminy, governance i współpraca

| Priorytet | Pytanie | Adresat |
|-----------|---------|---------|
| P0 | Jaki jest **docelowy termin** pierwszego użycia produkcyjnego lub pilotażu (nawet przybliżony kwartał)? | FK, SG |
| P0 | Jaki jest **model współpracy** SG ↔ FK (fixed scope, time & materials, fazy z bramkami akceptacji)? | SG, FK |
| P1 | Kto po stronie FK jest **product ownerem** / osobą decyzyjną w sprawie zakresu i priorytetów? | FK |
| P1 | Jaki **budżet lub sufit kosztów** obowiązuje na fazę discovery + MVP (zakres kwotowy lub „do ustalenia” jako jawna luka)? | FK, SG |
| P1 | Jak często planowane są **cykle feedbacku** (np. comiesięczne demo, komitet sterujący)? | FK, SG |
| P2 | Kto zatwierdza **zmiany zakresu** po zamknięciu discovery (fundacja, grantodawca, rada)? | FK |

### 2.7 Kryteria sukcesu i ewaluacja

| Priorytet | Pytanie | Adresat |
|-----------|---------|---------|
| P0 | Jak fundacja **zmierzy sukces** LPA po 6–12 miesiącach (KPI jakościowe i ilościowe)? | FK |
| P1 | Czy sukces obejmuje **satysfakcję uczestników**, **obciążenie administracji**, **zgodność z RODO**, **koszt utrzymania** — które wymiary są najważniejsze? | FK |
| P1 | Czy planowana jest **ewaluacja zewnętrzna** programu wpływająca na wymagania systemowe (ankiety, badania)? | FK |
| P2 | Co uznamy za **porażkę pilotażu** i wymuszający pivot zakresu? | FK, SG |

---

## 3. Wstępne hipotezy i założenia do weryfikacji

Poniższe punkty **nie wynikają** z materiałów biznesowych w repo — służą jako hipotezy robocze do potwierdzenia lub odrzucenia na warsztatach discovery.

| ID | Hipoteza / założenie | Podstawa w repo (jeśli jest) | Weryfikacja |
|----|----------------------|------------------------------|-------------|
| H1 | **[ZAŁOŻENIE DO WERYFIKACJI]** Pierwszy sensowny zakres LPA obejmuje zarówno **doświadczenie uczestnika**, jak i **panel operacyjny** fundacji (stąd „panel” w nazwie repo). | Nazwa repozytorium; brak opisu funkcjonalnego | Pytania P0 w §2.1, §2.2 |
| H2 | **[ZAŁOŻENIE DO WERYFIKACJI]** Produkt jest na etapie **greenfield** — brak migracji z legacy LPA w tym repo. | `AGENTS.md`, `README.md` | FK/SG: czy istnieje stary system lub Excel-e do migracji |
| H3 | **[ZAŁOŻENIE DO WERYFIKACJI]** SellGenius dostarcza **produkt pod klucz** z iteracyjnym planowaniem w BMad, a fundacja dostarcza treść i decyzje merytoryczne. | Relacja wykonawca–zleceniodawca w `AGENTS.md` | Umowa / RACI |
| H4 | **[ZAŁOŻENIE DO WERYFIKACJI]** Ze względu na fundację i edukację, **RODO i ochrona małoletnich** (jeśli dotyczy) będą wymaganiami bramkowymi przed PRD. | Brak — wnioskowanie kontekstowe | §2.4 |
| H5 | **[ZAŁOŻENIE DO WERYFIKACJI]** Język UI i dokumentów użytkowych będzie **polski** (spójnie z artefaktami planistycznymi). | `_bmad/custom/rules.toml` | FK: czy przewidziano inne języki |
| H6 | **[ZAŁOŻENIE DO WERYFIKACJI]** Zakres MVP będzie ograniczony do **jednej inicjatywy** (`initiative-*`) w drzewie BMad, a nie pełnego programu wieloletniego. | Praktyka BMad greenfield (`greenfield-vs-brownfield.md`) | FK: horyzont roadmapy |

---

## 4. Ryzyka i luki

| Ryzyko / luka | Wpływ | Mitygacja w discovery |
|---------------|-------|------------------------|
| **Brak materiałów biznesowych w repo** — wszystkie decyzje produktowe są poza git. | Wysoki — ryzyko budowy niewłaściwego produktu mimo poprawnego procesu BMad. | Warsztat discovery + ingest notatek do `_bmad-output/`; nie rozpoczynać PRD przed P0. |
| **Niejednoznaczna nazwa „panel”** vs „platforma edukacyjna”. | Średni — rozjechanie zakresu między FK a SG. | Jednoznaczna definicja produktu w product brief (Mary → `brief`). |
| **Nieznany właściciel produktu i RACI** po stronie fundacji. | Wysoki — paraliż decyzyjny, scope creep. | Ustalenie PO i ścieżki eskalacji (P1 §2.6). |
| **RODO / dane wrażliwe** niezdefiniowane przed planowaniem wymagań. | Wysoki — prawny i reputacyjny. | Sekcja §2.4 jako bramka przed PRD; ewentualnie konsultacja prawna FK. |
| **Brak KPI sukcesu** — niemożność priorytetyzacji epików. | Średni | §2.7 przed slicingiem (Sofia / PO). |
| **Zależność od integracji zewnętrznych** niezidentyfikowanych. | Średni–wysoki | Mapa ekosystemu (biznesowa) w brief lub `opportunity`. |
| **Termin i budżet nieujawnione** | Wysoki — złe dobranie głębokości MVP. | Jawne „unknown” w charterze / brief, nie maskować w PRD. |
| **Wyłącznie proces AI/BMad bez udziału merytorycznych FK** | Średni — artefakty technicznie poprawne, biznesowo obce. | `template-discovery-workshop`, wywiady (`template-user-interview`), ingest spotkań. |

---

## 5. Proponowana kolejność dalszych kroków BMAD

Projekt jest w fazie **greenfield** (brak aplikacji w repo). Zgodnie z orientacją BMad Method dla niepewnego pomysłu / wysokich stawk: najpierw discovery u Mary, potem kontrakt produktowy u Johna/Sofii, dopiero później architektura i build.

### Faza A — Zorganizowanie discovery (1–2 tygodnie kalendarzowe zależnie od dostępności FK)

| Krok | Skill / agent BMad | Artefakt | Potrzebne materiały wejściowe |
|------|-------------------|----------|------------------------------|
| A1 | `bmad` + ingest | Notatki ze spotkań w `_bmad-output/` (`discovery-workshop`, `user-interview`) | Terminy warsztatów, uczestnicy FK + SG |
| A2 | **Mary** — `bmad-facilitate` → **`brief`** (product brief) | `_bmad-output/brief.md` (lub w podfolderze po adopcji inicjatywy) | Odpowiedzi na **P0** z §2 |
| A3 | (Opcjonalnie) Mary — **`prfaq`** | Wersja PR/FAQ dla wewnętrznej walidacji wizji | Zatwierdzony szkic brief |
| A4 | (Opcjonalnie) Mary — **`opportunity`** lub **`business-case`** | Gdy decyzja „czy w ogóle” nie jest oczywista | Dane o kosztach status quo, alternatywach (SaaS LMS) |

**Bramka wyjścia z Fazy A:** Product brief zaakceptowany przez właściciela produktu FK; lista otwartych pytań P1/P2 świadomie odłożona lub zaplanowana.

### Faza B — Kontrakt produktowy i struktura pracy

| Krok | Skill / agent | Artefakt | Materiały |
|------|---------------|----------|-----------|
| B1 | **John** (`bmad-agent-pm`) — **`prd`** (thin PRD) | PRD w `_bmad-output/` | Brief, KPI, procesy P0 |
| B2 | **Sofia** (`bmad-agent-po`) — **`initiative-*`** + cienkie epiki | `tickets/` pod `_bmad-output/` | PRD, priorytety FK |
| B3 | (Po potrzebie) **Sally** — **`trigger-map`** / **`ux-system`** | Mapa triggerów / DESIGN + EXPERIENCE | Ścieżki użytkownika z brief |

**Bramka:** PRD zwalidowany (John); slicing zaakceptowany (Sofia). Dopiero wtedy sensowne wejście Winstona w `arch-spine` — **poza zakresem niniejszego planu discovery**.

### Faza C — Przygotowanie repo pod delivery (gdy pojawi się kod)

| Krok | Skill | Uwagi |
|------|-------|--------|
| C1 | `bmad-project-context` | Odświeżenie bloku kontekstu w `AGENTS.md` po ustaleniu stacku i komend |
| C2 | `bmad-build` | Pierwsza mała, ograniczona zmiana w kodzie aplikacji |

### Materiały do zebrania przed Fazą B (checklist)

- [ ] Opis wizji i problemu (FK, 1–2 strony lub nagranie)
- [ ] Lista ról użytkowników i przykładowe persony (nawet szkice)
- [ ] Opis procesów „jak jest” i „jak ma być” dla 3–5 ścieżek P0
- [ ] Informacja RODO: kategorie danych, administrator, wymagania retencji
- [ ] Mapa systemów zewnętrznych (jeśli są)
- [ ] Termin pilotażu / MVP i model budżetowy (nawet widełki)
- [ ] KPI sukcesu i definicja pilotażu
- [ ] Kontakt do product ownera i harmonogram dostępności zespołu FK

---

## 6. Następne działanie (rekomendacja Mary)

1. Umówić **warsztat discovery 2–3h** z FK i SG z agendą opartą o §2 (najpierw P0).
2. Zapisać wyniki przez **ingest** BMad do `_bmad-output/discovery/`.
3. Na podstawie odpowiedzi P0 uruchomić **`brief`** (Mary / `bmad-agent-analyst`).
4. Nie rozpoczynać implementacji ani dokumentów architektonicznych do czasu zamknięcia bramki z §5 Faza A.

---

*Dokument wygenerowany w ramach testu porównawczego modeli; persona: Mary (Business Analyst), BMad Method 7.2.1.*