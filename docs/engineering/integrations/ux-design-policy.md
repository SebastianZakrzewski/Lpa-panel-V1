---
title: Polityka badań UX/UI (BMAD ↔ narzędzia zewnętrzne)
status: aktywna
updated: 2026-12-13
audience: właściciel projektu, Sally (UX Designer), agenci BMAD, zespół inżynierski
---

# Polityka badań UX/UI

Dokument jest niezależny od konkretnego modelu AI i środowiska agenta (Cursor, Claude Code, Codex itd.). Nie zakłada Grok Bot ani żadnego innego pojedynczego runtime’u.

## Status bieżący projektu

| Element | Stan |
| --- | --- |
| Faza UX/UI (Sally) | **nie rozpoczęta** — niniejszy dokument to wyłącznie przygotowanie środowiska badań |
| Implementacja UI / design system w kodzie | brak — dopiero po zatwierdzeniu przez właściciela |
| Artefakty wymagań i briefu | w repozytorium (`_bmad-output/`); źródło prawdy dla kontekstu produktowego |

---

## 1. Cel i zakres

**Cel:** umożliwić agentom (przede wszystkim **Sally**, `bmad-agent-ux-designer`) i ludziom prowadzenie **badań i eksploracji UX/UI** w ramach metodyki BMAD, z dostępem do zewnętrznych bibliotek referencyjnych przez MCP — **bez implementacji** interfejsu i **bez wyboru** docelowego design systemu.

**W zakresie:**

- odkrywanie wzorców (layout, nawigacja, tabele, filtry, statusy, onboardings);
- porównywanie produktów referencyjnych;
- zapisywanie wniosków i cytatów w artefaktach BMAD aktywnej inicjatywy;
- konfiguracja MCP na poziomie repozytorium (tylko publiczne URL-e).

**Poza zakresem (zakaz w tej fazie):**

- projektowanie finalnych ekranów Panelu LPA „na produkcję” bez polecenia właściciela;
- instalacja bibliotek komponentów (`npx untitledui init`, CLI z poleceń MCP);
- modyfikacja `_bmad/`, skilli w `.agents/` / `.claude/`, `skills-lock.json`;
- tworzenie lub nadpisywanie treści discovery/PRD w `_bmad-output/` poza workflow Sally i bez polecenia.

---

## 2. Zasady projektowe

1. **Inspiracja, nie wymagania** — zrzuty i przepływy z Screenrove oraz komponenty z Untitled UI służą do rozumienia wzorców; **nie kopiuj** layoutów, copy ani marek.
2. **Brak decyzji o design systemie** — Untitled UI, Linear, Stripe, Attio to **źródła odniesienia**, nie wybór techniczny. Ostateczny design system i stack UI wynikają z decyzji architektury/UX **zatwierdzonych przez właściciela**.
3. **Repozytorium jest źródłem prawdy** — trwałe wnioski z badań zapisuj w artefaktach BMAD, nie polegaj wyłącznie na ponownym odpytywaniu MCP.
4. **Progresywne ujawnianie kontekstu** — nie ładuj pełnego katalogu narzędzi ani dziesiątek obrazów naraz; patrz sekcja 5.

---

## 3. Narzędzia zewnętrzne

### 3.1 Screenrove (główne narzędzie badań)

| Aspekt | Opis |
| --- | --- |
| MCP | `https://screenrove.com/mcp` (Streamable HTTP; OAuth przy pierwszym użyciu) |
| Profil „ekrany” (zalecany domyślnie) | `https://screenrove.com/mcp?tools=screens` — mniejszy kontekst narzędzi |
| Inne profile | `?tools=names`, `logos`, `motion`, `all` — tylko gdy zadanie tego wymaga |
| Dokumentacja | https://screenrove.com/agents |
| Uwierzytelnienie | konto per użytkownik (darmowy start); opcjonalnie nagłówek `Authorization: Bearer sr_…` — **klucz nigdy w repozytorium** |
| Koszt | darmowe konto; plany płatne — tylko za zgodą właściciela |

**Narzędzia (27):** m.in. `search_screens`, `get_screen`, `get_screen_image`, `build_recipe`, `get_design`, `list_flows`, `get_flow`, `compare_screens`, `compare_pricing`, `search_emails`, `get_motion`, `suggest_polish`, `build_handoff`, oraz `pick_reference` / `wait_for_pick` (interakcja z człowiekiem).

**Zasady dla agentów autonomicznych:**

- **Pomijaj** `pick_reference` i `wait_for_pick`, gdy nie ma człowieka w pętli decyzyjnej.
- Przed propozycją konkretnego UI obejrzyj **1–3** wybrane ekrany przez `get_screen_image` lub `build_recipe` (2–6 id).
- W artefaktach **cytuj** id ekranu, produkt, datę przechwycenia i URL (sekcja 6).
- Zapytania do Screenrove mają być **generyczne** (np. „tabela z filtrem statusu”), bez danych projektu/klienta (sekcja 7).

### 3.2 Untitled UI MCP (referencja komponentów, warstwa free)

| Aspekt | Opis |
| --- | --- |
| MCP | `https://www.untitledui.com/react/api/mcp` |
| Dokumentacja MCP | https://www.untitledui.com/react/integrations/mcp |
| Dokumentacja designu (publiczna) | https://www.untitledui.com/react/docs — typografia, spacing, tokeny (MCP ich wprost nie eksponuje) |
| Uwierzytelnienie | brak konta = **tylko darmowe komponenty** |
| PRO | szablony stron i rozszerzony katalog — **nie włączać bez zgody właściciela** |

**Narzędzia (7):** `search_components`, `list_components`, `get_component`, `get_component_bundle`, `get_page_templates`, `get_page_template_files`, `search_icons`.

**W tej fazie dozwolone:** `search_components`, `list_components`, `search_icons` — jako **referencja nazw i wzorców**.

**Zakaz:** wykonywania poleceń instalacji zwracanych przez `get_component*` / `get_page_template_files` (CLI React); brak `package.json` i bibliotek komponentów w repozytorium.

### 3.3 Źródła referencyjne (produkty) — rola i dostępność w Screenrove

| Źródło | Czego szukać w badaniach | Dostępność w Screenrove (stan 2026-12-13) | Fallback |
| --- | --- | --- | --- |
| **Linear** | hierarchia wizualna, minimalizm, nawigacja, efektywność interakcji | UI po zalogowaniu + onboarding (np. przepływy rejestracji) | publiczna strona WWW — tylko inspiracja |
| **Stripe** | dashboardy, wizualizacja danych, raportowanie, komunikacja statusów | **głównie dokumentacja** — brak dashboardu w katalogu | dokumentacja Stripe + ogólne wzorce z innych produktów w Screenrove |
| **Attio** | zarządzanie danymi, tabele/rekordy, filtrowanie, wyszukiwanie, interakcje kontekstowe | **strony marketingowe** — brak UI tabel/rekordów | Screenrove: inne CRM/PM z tabelami; WWW Attio — inspiracja |
| **Untitled UI** | design system, spójność komponentów, typografia/spacing, dostępność | **brak w katalogu Screenrove** | MCP free + dokumentacja publiczna Untitled UI |

---

## 4. Gdzie zapisywać wyniki badań

Wnioski z badań UX/UI zapisuj w artefaktach BMAD **aktywnej inicjatywy**, zgodnie z workflow Sally (`bmad-agent-ux-designer`), np.:

`_bmad-output/initiative-panel-lpa-v1/…`

Konwencję podfolderów (wireframes, research notes, decision log) ustala Sally w ramach inicjatywy — **niniejsza polityka nie tworzy plików UX** i nie zastępuje skilli BMAD.

Powiązanie z Linear (issue UX, linki) — według [`linear-policy.md`](./linear-policy.md), bez duplikowania pełnej specyfikacji w issue.

---

## 5. Progresywne ujawnianie i selektywne ładowanie

| Kiedy | Co robić |
| --- | --- |
| Praca **nie** dotyczy UX/UI | **Nie** wczytuj tej polityki ani nie rejestruj pełnego zestawu narzędzi Screenrove w kontekście. |
| Start sesji UX/UI (Sally lub `bmad-agent-ux-designer`) | Przeczytaj ten dokument; używaj MCP skonfigurowanego w repo (sekcja 8). |
| Większość zadań badawczych | Profil MCP `?tools=screens`; `search_screens` z wąskimi filtrami zamiast szerokich zapytań. |
| Potrzeba typografii/kolorów produktu | `get_design` dla **jednego** `productId` na raz. |
| Potrzeba przepływu | `list_flows` → `get_flow` dla wybranego przepływu, nie całej listy do notatek. |
| Obrazy | `get_screen_image` / `build_recipe` — **maks. kilka** ekranów na iterację; podsumowanie zapisz w repo. |
| Nazwy, motion, logo | Profile `?tools=names`, `motion` itd. — tylko przy konkretnym zadaniu. |

---

## 6. Format cytowania referencji (Screenrove)

W artefaktach BMAD stosuj jednolity zapis, np.:

```text
Screenrove: screen/<id> | produkt: <nazwa lub productId> | przechwycono: <YYYY-MM-DD> | <url ekranu lub produktu>
```

Przykład (fikcyjny format id):

```text
Screenrove: screen/abc123 | produkt: linear | przechwycono: 2026-11-20 | https://…
```

Przy propozycjach UI agent podaje **co najmniej** id ekranu i datę przechwycenia, aby weryfikacja i audyt były możliwe bez ponownego szukania.

---

## 7. Ochrona danych i prywatność zapytań

**Zakaz** wysyłania do Screenrove, Untitled UI lub innych usług zewnętrznych:

- danych Fundacji, uczestników, trenerów, placówek;
- treści umów, stawek, maili, nazwisk;
- wewnętrznych nazw modułów Panelu LPA opisujących realnych klientów;
- jakichkolwiek sekretów, tokenów, `.env`.

Zapytania mają być **ogólne** (wzorce UI/UX, kategorie produktów). Kontekst produktowy LPA pozostaje w repozytorium i w rozmowie lokalnej, nie w treści requestów MCP.

---

## 8. Konfiguracja klientów MCP (bez sekretów)

W repozytorium (version control):

| Plik | Klient | Zawartość |
| --- | --- | --- |
| [`.cursor/mcp.json`](../../../.cursor/mcp.json) | **Cursor** | `screenrove`, `untitledui` — URL-e jak poniżej |
| [`.mcp.json`](../../../.mcp.json) | **Claude Code** | `"type": "http"` + te same URL-e |

**URL-e serwerów:**

- Screenrove (profil ekrany): `https://screenrove.com/mcp?tools=screens`
- Untitled UI: `https://www.untitledui.com/react/api/mcp`

**Codex** — brak pliku projektowego w repo; każdy użytkownik dodaje serwery lokalnie:

```bash
codex mcp add screenrove --url 'https://screenrove.com/mcp?tools=screens'
codex mcp add untitledui --url 'https://www.untitledui.com/react/api/mcp'
```

(Pierwsze użycie Screenrove: OAuth w przeglądarce lub token konta poza repozytorium.)

**Cursor / Claude Code:** po sklonowaniu repo zatwierdź serwery MCP w UI klienta, jeśli pojawi się monit.

---

## 9. Ograniczenia narzędzi (fakty weryfikacyjne)

- Ekrany Screenrove odzwierciedlają stan z **daty przechwycenia** — produkt mógł się zmienić.
- Interfejsy należą do właścicieli produktów — wyłącznie inspiracja; własny copy i branding LPA.
- Fonty licencjonowane w referencjach (np. Berkeley Mono) — w projekcie LPA używaj **darmowych zamienników** podanych w `get_design`.
- Untitled UI: `get_page_templates` w warstwie free może zwracać pusty wynik; szablony PRO wymagają licencji.
- Zapytania wychodzą do usług zewnętrznych — stosuj sekcję 7.

---

## 10. Procedura weryfikacji po konfiguracji

Po dodaniu MCP wykonaj krótki test (bez danych projektu):

1. **Screenrove:** `search_screens` (np. zapytanie o widok tabeli z filtrami) — oczekiwany wynik: lista ekranów z id i datą; opcjonalnie `get_design` z `productId=linear` i `context=product`.
2. **Untitled UI:** `search_components` (np. „table”) oraz `list_components` z kategorią `foundations` — oczekiwany wynik: lista komponentów free.

Nie zapisuj w repo wyników surowych odpowiedzi MCP — tylko potwierdzenie, że połączenie działa.

---

## 11. Governance

| Reguła | Szczegół |
| --- | --- |
| BMAD | Nie modyfikuj `_bmad/`, `.agents/`, `.claude/`, `skills-lock.json`. |
| Artefakty planistyczne | Nie edytuj discovery/PRD/briefu w `_bmad-output/` w ramach „setupu UX” — tylko Sally/workflow UX za poleceniem właściciela. |
| Kod aplikacji | Brak `package.json`, brak instalacji bibliotek UI. |
| Linear | Polityka Linear bez zmian — [`linear-policy.md`](./linear-policy.md). |
| Start UX | Projektowanie UX Panelu LPA **dopiero na wyraźne polecenie właściciela** po przeczytaniu tej polityki i artefaktów wymagań. |

---

## 12. Powiązane dokumenty

- [`linear-policy.md`](./linear-policy.md) — warstwa operacyjna issue i śledzenie zadań UX.
- [`AGENTS.md`](../../../AGENTS.md) — skrócone odwołanie dla wszystkich agentów w repozytorium.