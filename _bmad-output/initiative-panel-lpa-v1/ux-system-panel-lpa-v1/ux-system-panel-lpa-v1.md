---
title: "System UX — Panel LPA v1"
template: ux-system
status: accepted
created: 2026-12-13
updated: 2026-12-16
accepted: 2026-12-14
sources:
  - ../prd-panel-lpa-v1/prd-panel-lpa-v1.md
  - ../../brief-panel-lpa/brief-panel-lpa.md
  - ../../discovery/discovery-sesja-01.md
  - ../../../docs/engineering/integrations/ux-design-policy.md
companions:
  - DESIGN.md
  - EXPERIENCE.md
---

# System UX — Panel LPA v1

Umowa UX dla inicjatywy `initiative-panel-lpa-v1`. Status: **accepted** (zaakceptowany przez właściciela 2026-12-14). Czytelnik: właściciel projektu, architekt i epiki UX.

Wybrany szablon to `ux-system`, bo kontener jest inicjatywą, a nie pojedynczym epikiem. Wspólne tokeny są w [`DESIGN.md`](DESIGN.md). Wspólne nawigacja, stany, dostępność i przepływy są w [`EXPERIENCE.md`](EXPERIENCE.md). Inwentarz ekranów jest w systemie, bo właściciel zamówił jeden szkic przed cięciem `ux-epic`. Pole jednego epiku nie dostaje tu osobnej makiety produkcyjnej.

Nagłówki są po angielsku, tak jak w PRD i w szablonie, żeby cytat `EXPERIENCE.md#<section>` był stabilny. Treść jest po polsku.

Przy konflikcie z plikiem w `mockups/` wygrywają `DESIGN.md` i `EXPERIENCE.md`.

## Table of Contents

- [Design brief and foundation](#design-brief-and-foundation)
- [Visual identity and tokens](#visual-identity-and-tokens)
- [Information architecture](#information-architecture)
- [Component and state patterns](#component-and-state-patterns)
- [Interaction and accessibility](#interaction-and-accessibility)
- [Key system flows](#key-system-flows)
- [Artifacts and handoffs](#artifacts-and-handoffs)
- [Decyzja: Untitled UI jako fundament](#decyzja-untitled-ui-jako-fundament)
- [Inspiracje właściciela (2026-12-13)](#inspiracje-właściciela-2026-12-13)
- [Wzorzec a ekran](#wzorzec-a-ekran)
- [Propozycje poza zakresem v1](#propozycje-poza-zakresem-v1-do-decyzji-właściciela)
- [PRD delta](#prd-delta)
- [Owner decisions](#owner-decisions)
- [Open questions](#open-questions)
- [Assumptions](#assumptions)

## Design brief and foundation

Źródła rozstrzygnięte: [PRD zaakceptowany 2026-12-13](../prd-panel-lpa-v1/prd-panel-lpa-v1.md), [brief](../../brief-panel-lpa/brief-panel-lpa.md), [discovery sesja 01](../../discovery/discovery-sesja-01.md), [polityka UX](../../../docs/engineering/integrations/ux-design-policy.md).

| Ustalone | Wartość |
| --- | --- |
| Forma | Przeglądarka. Trener: mobile-first. Administrator: używalny wąsko, stół od 1024 px |
| Język interfejsu | polski |
| Marka | strona publiczna Fundacji, odczyt 2026-12-13. Biblioteka komponentów nadal nie wybrana |
| Konto | e-mail i hasło; profil firmy osobno; administrator dodawany ręcznie |
| Dostępność | cel WCAG 2.2 AA; podłoga PRD to klawiatura (NFR-05) |
| Poza szkicem | stos, baza, hosting, stawka (OQ-8), mechanizm konta administratora |

Nie ma tu funkcji spoza PRD. Epiki E01–E06 i inwarianty INV-1–INV-11 zostają bez zmian.

## Visual identity and tokens

Decyzja właściciela z 2026-12-13: fundament tokenów i komponentów to Untitled UI, warstwa FREE. Marka Fundacji wchodzi w skale `brand` i `neutral`: żółć `#FFD803` jest `brand-500` i `bg-brand-solid`, granat `#081A33` jest `neutral-900` i `text-primary`, krój jest Poppins. Linear, Attio i Stripe nie dostają własnych tokenów. Szczegóły i odstępstwa od domyślnego `theme.css` są w [`DESIGN.md`](DESIGN.md).

Osadzenie panelu i wybór stosu zostają u Winstona. Wymagania techniczne Untitled UI są niżej, bez rozstrzygnięcia.

## Information architecture

Mapa powierzchni jest w [`EXPERIENCE.md` — Information architecture](EXPERIENCE.md#information-architecture). Szyna trenera (propozycja spike): Pulpit, Raporty (`/reports`), Moje warsztaty (`/months`), Placówki, Profil. Na telefonie te cele są w dolnej belce. Szyna administratora: Przegląd, Macierz, Trenerzy, Placówki. Eksport .xlsx jest na przeglądzie i na macierzy i obejmuje cały miesiąc. Wizualna referencja: gałąź `cursor/visual-ui`; szczegóły w [`visual-ui-spike-review.md`](../../../docs/engineering/implementation/visual-ui-spike-review.md).

Każda potrzeba systemu z PRD ma powierzchnię: konto (SCR-01, SCR-02, SCR-04, SCR-11–SCR-13), placówki (SCR-05, SCR-06, SCR-10), raport (SCR-03, SCR-07, SCR-09), terminy (chipy na SCR-03, SCR-08, SCR-14, SCR-15), licencja (wiersz na SCR-07 i karta na SCR-14), e-mail (MSG-01, MSG-02, MSG-03), eksport (SCR-14 i SCR-08).

## Component and state patterns

Chip trzech wymiarów, plik, licencja bez stawki, lista braków i stany pusty / ładowanie / błąd / walidacja / szkic / złożony / uprawnienia / offline są w [`EXPERIENCE.md` — Component patterns](EXPERIENCE.md#component-patterns) oraz [State patterns](EXPERIENCE.md#state-patterns).

## Interaction and accessibility

Zapis szkicu bez pliku, blokada złożenia bez pliku albo przy niekompletnej placówce, brak blokady przy spóźnieniu i cel WCAG 2.2 AA są w [`EXPERIENCE.md` — Interaction primitives](EXPERIENCE.md#interaction-primitives) oraz [Accessibility floor](EXPERIENCE.md#accessibility-floor).

## Key system flows

Podróże mają bohatera, kroki, punkt kulminacyjny i porażkę: [Key flows](EXPERIENCE.md#key-flows).

| Podróż | Ekrany | Epiki |
| --- | --- | --- |
| UJ-1 Konto gotowe do pracy | SCR-02, „Sprawdź skrzynkę”, link otwiera sesję i SCR-04, potem SCR-03 | E01 |
| UJ-2 Miesiąc z warsztatami | SCR-05, SCR-06, SCR-07 | E02, E03, E04 |
| UJ-3 Miesiąc bez warsztatów | SCR-07 | E03, E04 |
| UJ-4 Miesiące 2026 przed rejestracją | SCR-03, SCR-07 | E03, E04 |
| UJ-5 Miesiąc po stronie Fundacji | SCR-14, SCR-08, SCR-15, SCR-09, SCR-10 | E02, E03, E04, E06 |
| UJ-6 Przypomnienie i spóźnienie | MSG-01, MSG-02, SCR-07 | E04, E05 |
| UJ-7 Nie pamiętam hasła | SCR-01, SCR-11, SCR-12, SCR-13, MSG-03 | E01 |

Inwentarz stanów: [Screen inventory](EXPERIENCE.md#screen-inventory).

## Artifacts and handoffs

Makiety są statycznym HTML, bez sieci i bez bibliotek. Pokazują stan, nie produkcyjny ekran.

| Plik | Co pokazuje |
| --- | --- |
| [mockups/miesiace-trenera.html](mockups/miesiace-trenera.html) | SCR-03: trzy wymiary statusu, zaległy i spóźniony osobno |
| [mockups/raport-szkic.html](mockups/raport-szkic.html) | SCR-07: szkic, brak pliku, złożenie wyłączone, kwota niedostępna |
| [mockups/placowka.html](mockups/placowka.html) | SCR-06: niekompletna placówka da się zapisać |
| [mockups/macierz-administratora.html](mockups/macierz-administratora.html) | SCR-08: szkic bez treści, dwa eksporty .xlsx |
| [mockups/raport-odczyt.html](mockups/raport-odczyt.html) | SCR-09: złożony raport tylko do odczytu |
| [mockups/raport-szkic-mobile.html](mockups/raport-szkic-mobile.html) | SCR-07 na telefonie: szkic i cztery stany pliku |
| [mockups/logowanie.html](mockups/logowanie.html) | SCR-01 oraz SCR-11, SCR-12, SCR-13. Brama na `{colors.brand-wash}`, bez szyny |
| [mockups/admin-przeglad.html](mockups/admin-przeglad.html) | SCR-14: karty miesiąca, wybór miesiąca, drill-down, dwa .xlsx, wariant wykresu poza v1 |
| [mockups/admin-trenerzy.html](mockups/admin-trenerzy.html) | SCR-15: filtry, kolumny sesji, menu wiersza, podgląd z boku, menu poleceń w v1 |

Następny krok to architektura (Winston), nie kod UI. Dla Winstona, bez rozstrzygnięcia w tym szkicu:

- osadzenie panelu w stronie: subdomena, ścieżka albo iframe;
- ręczne dodanie konta administratora;
- czas życia jednorazowego linku hasła;
- skąd bierze się stawka (OQ-8 w PRD);
- wymagania techniczne Untitled UI FREE (React, Tailwind CSS 4, React Aria) i zakaz kodu PRO w tym publicznym repozytorium. Szczegóły w decyzji o fundamencie.

Epiki UX (`ux-epic`) mogą doprecyzować pola jednego epiku bez kopiowania tokenów.

Strona Fundacji nie jest w katalogu Screenrove (zapytanie `kaminski`, 2026-12-13, zero produktów). WebFetch do strony nie zdążył. HTML i CSS odczytano curlem tego samego dnia: `post-9.css` (zestaw `.elementor-kit-9`) i `post-16.css` (strona główna) oraz style inline sekcji `.lp-*`. Pliku logo nie skopiowano.

### Referencje użyte

Zapytania do Screenrove i Untitled UI były ogólne. Nie zawierały danych Fundacji. Wnioski, nie zrzuty surowej odpowiedzi:

- Z Linear bierzemy szynę obok treści, status w wierszu, podgląd obok listy i puste zdanie zamiast ilustracji. Tekst 12 px z pomiaru odrzucamy. Formularz zostaje przy 17 px, tabela przy 15 px. Ciemnego wyszukiwania nie bierzemy.
- Attio i Stripe nie mają w katalogu Screenrove widoku zalogowanego produktu. Wzorzec tabeli i przeglądu bierzemy z ich publicznej pomocy, nie ze stron cenowych.
- Untitled UI, warstwa free, ma nazwy `table` i `file-upload-base`. To słownik, nie instalacja.

Cytowania:

```text
Screenrove: screen/linear-product-issues | produkt: linear | przechwycono: 2026-09-20 | https://screenrove.com/linear/product/linear-product-issues
Screenrove: screen/linear-product-issue-detail | produkt: linear | przechwycono: 2026-09-20 | https://screenrove.com/linear/product/linear-product-issue-detail
Screenrove: screen/linear-product-search | produkt: linear | przechwycono: 2026-09-20 | https://screenrove.com/linear/product/linear-product-search
Screenrove: screen/linear-product-my-issues | produkt: linear | przechwycono: 2026-09-20 | https://screenrove.com/linear/product/linear-product-my-issues
Screenrove: get_design productId=linear context=product | produkt: linear | pomiar produktu: 2026-09-20 | szyna 244 px, narożnik 8 px, krój produktu Inter; panel zostawia Poppins
Screenrove: screen/attio-marketing-home | produkt: attio | przechwycono: 2026-10-02 | https://screenrove.com/attio/marketing/attio-marketing-home
Screenrove: screen/attio-marketing-pricing | produkt: attio | przechwycono: 2026-10-02 | https://screenrove.com/attio/marketing/attio-marketing-pricing
Screenrove: screen/stripe-start-building | produkt: stripe | przechwycono: 2026-09-24 | https://screenrove.com/stripe/flows#stripe-start-building
```

Zapytanie Screenrove `product=attio` o tabelę (2026-12-13) zwróciło tylko strony marketingowe. Zapytanie `product=stripe` o dashboard zwróciło `stripe-start-building`, nie pulpit. Tych braków nie obchodzono zrzutem. Pomoc publiczna, odczyt 2026-12-13:

```text
Linear changelog, Command Menu, fuzzy search, wpis w zestawie z 3 września 2026 | https://linear.app/changelog
Attio Help Center, Introduction to navigating Attio | https://attio.com/help/reference/attio-101/navigating-attio
Attio Help Center, Filter and sort views | https://attio.com/help/reference/managing-your-data/views/filter-and-sort-views
Attio Help Center, Create and view records, zakładka Activity | https://attio.com/help/reference/managing-your-data/records/create-and-view-records
Stripe Documentation, Web Dashboard | https://docs.stripe.com/dashboard
Stripe Documentation, Stripe reporting | https://docs.stripe.com/reports
```

Z pomocy Attio bierzemy filtr nad tabelą i podgląd rekordu. Nie bierzemy zapisu widoku dla całego zespołu ani osi Activity. Z pomocy Stripe bierzemy karty liczb, filtr okresu i eksport. Nie bierzemy wykresu Home ani ról zespołu. Z changelogu Linear bierzemy istnienie menu poleceń. Nie kopiujemy skrótów produktu.

### Referencje do weryfikacji w Screenrove

Te zapytania nie były podstawą tokenów. Warto je obejrzeć przed statusem final, nadal bez danych projektu:

| Po co | Zapytanie |
| --- | --- |
| Pusta macierz | `pattern=table-view`, `state=empty`, `component=status-badge` |
| Pusta lista Linear | ekran `linear-product-my-issues` (przechwycono 2026-09-20) |
| Pole pliku | `component=file-upload`, `pattern=create-flow` |
| Błąd formularza | `state=error`, `pattern=settings` albo `create-flow` |
| Stripe, statusy | publiczna dokumentacja Stripe; w Screenrove brak dashboardu |
| Attio, tabela rekordów | brak w katalogu; nie brać strony cenowej za wzorzec tabeli |

`pick_reference` i `wait_for_pick` pominięto, bo sesja jest bez człowieka w pętli.

## Decyzja: Untitled UI jako fundament

Decyzja właściciela z 2026-12-13. Jeden system, nie trzy.

Untitled UI daje strukturę tokenów (`brand`, `neutral`, `error`, `warning`, `success` i role semantyczne tekstu, tła, obramowania) oraz komponenty warstwy FREE na React Aria. Strona Fundacji daje żółć, granat i Poppins. Linear daje szynę, gęstość i menu wiersza. Attio daje filtr i podgląd rekordu. Stripe daje karty miesiąca i eksport. Zachowanie z tych trzech produktów malujemy tokenami LPA, nie ich paletą.

Warstwa FREE jest w publicznym repozytorium `untitleduico/react` na licencji MIT (plik `LICENSE`, copyright 2025, odczyt 2026-12-13). Umowa PRO z 14 czerwca 2026 (`https://www.untitledui.com/license`) zabrania wystawiania kodu źródłowego PRO w otwartym repozytorium. To repozytorium jest publiczne, więc kod PRO tu nie wchodzi. PRO wymaga osobnej zgody właściciela.

MCP Untitled UI bez klucza, 2026-12-13, pokazał 108 wpisów publicznych i ukrył resztę (`has_pro_access: false`). `alerts` i `command-menu` odpowiedziały `pro_access_required`. Nie składano ich od zera i nie uruchamiano `npx untitledui add`.

| Komponent Untitled UI | FREE albo PRO | Ekran LPA | FR |
| --- | --- | --- | --- |
| `button` | FREE | akcje na każdym ekranie | NFR-05 |
| `input`, `textarea`, `form` | FREE | SCR-01, SCR-02, SCR-04, SCR-06, SCR-07, SCR-11, SCR-12 | FR-01, FR-03, FR-05 |
| `select` | FREE | SCR-07, SCR-14, SCR-15 | FR-17, FR-41 |
| `checkbox` | FREE | kolumny SCR-15 na czas sesji | FR-41 |
| `date-picker` | FREE | data warsztatu na SCR-07 | FR-25 |
| `file-upload-base` | FREE | plik na SCR-07 | FR-22, FR-62, FR-63 |
| `table` | FREE | SCR-03, SCR-08, SCR-10, SCR-15 | FR-41, FR-70 |
| `badges` | FREE | status na listach | FR-38, FR-42 |
| `sidebar-simple` | FREE | powłoka po zalogowaniu | D-UX-1 |
| `slideout-menu` | FREE | podgląd SCR-15 i SCR-10 | FR-44, FR-69, FR-70 |
| `modal` | FREE | usunięcie warsztatu | FR-11 |
| `dropdown-context-menu-simple` | FREE | menu wiersza | FR-44 |
| `empty-state` | FREE | puste listy | — |
| `loading-indicator` | FREE | ładowanie | — |
| baner na skalach `error` / `warning` | złożenie FREE, nie `alerts` | błąd zapisu, spóźnienie, złożenie | FR-32, FR-56 |
| `modal` + `input` | złożenie FREE, nie `command-menu` | menu poleceń administratora, od 1024 px | nawigacja i FR-67 |

Dostępność: komponenty FREE stoją na React Aria Components. Dają fokus, klawiaturę i powiązanie etykiety z polem. Cel WCAG 2.2 AA zostaje przy tokenach LPA, bo domyślny pierścień `brand-500` i biały tekst na marce żółtej go nie spełniają. Trener zostaje mobile-first.

Zgodność z PRD: inwentarz nie dodaje edycji, akceptacji, blokady, stawki ani roli księgowości. Publiczne repo wyklucza wklejenie PRO. Płatnej licencji nie kupowano.

### Wejście dla architektury

Winston wybiera stos. To nie jest wybór w tym szkicu. Jeśli komponenty FREE mają wejść bez przepisywania, dokumentacja instalacji Untitled UI (odczyt 2026-12-13, `https://www.untitledui.com/react/docs/installation`) podaje:

- React 19.3, TypeScript 6.0, Tailwind CSS 4.3, React Aria Components 1.21;
- pakiety wspólne: `@untitledui/icons`, `react-aria-components`, `tailwindcss-react-aria-components`, `tailwind-merge`, `tailwindcss-animate`;
- `date-picker` dokłada `@internationalized/date`, `@react-stately/utils`, `react-aria`;
- model „kopiuj do repo”: CLI `npx untitledui add` albo wklejenie z dokumentacji komponentu. Wolno to zrobić dla MIT. Dla PRO umowa tego zabrania w otwartym repo;
- model pakietu: komponenty nie są jedną zależnością npm z całym zestawem. Wchodzą jako pliki w repozytorium plus pakiety wyżej;
- tokeny są w `theme.css` i da się ich użyć bez React, w projekcie z Tailwind CSS 4. Same komponenty są pod React.

Ryzyka: publiczne repo i licencja PRO; domyślne kolory `theme.css` nie przechodzą AA na żółci Fundacji; Inter w pliku trzeba podmienić na Poppins; `alerts` i `command-menu` są PRO. Alternatywa, gdy stos nie będzie React: zostawić tokeny z `DESIGN.md` i złożyć kontrolki od nowa, nadal bez kopiowania PRO. To jest awaryjna ścieżka, nie decyzja.

## Inspiracje właściciela (2026-12-13)

Wejście projektowe właściciela. To wzorce wyglądu i zachowania, nie nowe wymagania. Zakres funkcji wyznacza PRD.

1. **Linear** jest fundamentem wyglądu i zachowania całej aplikacji: stała szyna, jedna powłoka, hierarchia typu, status słowem, menu wiersza, podgląd z boku, gęstość bez chaosu. Zasady: minimalizm, reakcja bez przeładowania widoku, kontekst zostaje, przewidywalne komponenty, kreska zamiast ciężkiego cienia, ograniczona paleta, stałe odstępy. Menu poleceń administratora (Ctrl+K lub Cmd+K) jest w v1. Mikrointerakcje szanują `prefers-reduced-motion`.
2. **Attio** jest wzorcem organizacji danych administratora: tabele, filtr okresu i statusu, kolumny na czas sesji, karta i podgląd rekordu, powiązane rekordy. Zapisany widok i oś czasu są poza v1.
3. **Stripe** jest wzorcem przeglądu i raportu: karty liczb, wybór miesiąca, przejście do listy, dwa pliki .xlsx całego miesiąca, pusty stan słowem. Wykres w czasie jest propozycją.

Paleta i krój z rundy strony Fundacji zostają tożsamością. Linear daje strukturę. Żółć jest akcją, nie tłem powłoki.

## Wzorzec a ekran

| Wzorzec | Inspiracja | Ekran LPA | FR |
| --- | --- | --- | --- |
| Stała szyna i jedna powłoka | Linear, lista i szyna | wszystkie po zalogowaniu | NFR-05 |
| Dolna belka trenera | ta sama szyna, zwinięta | SCR-03, SCR-05, SCR-07 | D-UX-1 |
| Status słowem w wierszu | Linear, status na liście | SCR-03, SCR-08, SCR-15 | FR-38, FR-42 |
| Menu wiersza | Linear, akcja bez wyjścia z listy | SCR-03, SCR-15 | FR-44, FR-11 |
| Podgląd z boku | Linear, szyna właściwości; Attio, karta rekordu | SCR-15, SCR-10 | FR-43, FR-44, FR-69, FR-70 |
| Tabela, filtr miesiąca i statusu, kolumny sesji | Attio, filtr widoku | SCR-15 | FR-41, FR-42, FR-69 |
| Powiązane placówki i warsztaty | Attio, rekordy powiązane | podgląd SCR-15 | FR-44, FR-70 |
| Karty liczb i wybór miesiąca | Stripe, przegląd | SCR-14 | FR-46–FR-52 |
| Drill-down z karty | Stripe, ze wskaźnika do listy | SCR-14 → SCR-08, SCR-15 | FR-41, FR-44 |
| Dwa pliki .xlsx całego miesiąca | Stripe, eksport; granica PRD | SCR-14, SCR-08 | FR-46, FR-48, FR-51, FR-52, FR-67, NFR-06 |
| Pusty stan jednym zdaniem | Linear i Stripe, pusty widok | SCR-03, SCR-08, SCR-14, SCR-15 | — |
| Menu poleceń | Linear, command menu | administrator, od 1024 px | nawigacja, FR-67 |

## Propozycje poza zakresem v1: do decyzji właściciela

Na makiecie co najwyżej w ramce „Poza v1”. Nie wchodzą do inwentarza stanów.

| Propozycja | Czego brakuje w PRD | Złożoność |
| --- | --- | --- |
| Edycja w wierszu i akcje masowe | FR-45 zabrania edycji. FR-12 i FR-13: brak akceptacji i odesłania. FR-41–FR-55 nie dają akcji na wielu wierszach | duża |
| Zapisane widoki filtrów | PRD nie ma widoku zapisanego dla zespołu. Kolumny w v1 żyją tylko do końca sesji | średnia |
| Oś czasu aktywności | PRD nie ma historii zdarzeń rekordu | średnia |
| Przegląd finansowy i status płatności | FR-55: brak roli księgowości. Stawka jest poza repo (FR-54, OQ-8) | duża |
| Historia rozliczeń | Brak wymagania historii opłat | duża |
| Moduł umów | BR-OD08 jest poza v1 w PRD | duża |
| Dodanie trenera przez administratora | Rejestracja jest publiczna (FR-01). D-UX-3 dodaje ręcznie tylko administratora | średnia |
| Blokada konta | FR-53 tego zabrania | średnia |
| Wykres w czasie | PRD daje liczby jednego miesiąca (FR-49–FR-52), nie serię miesięcy | mała |
| Eksport zawężony filtrem statusu | FR-51 i FR-52 wymagają w pliku wiersza zerowego i braku. Filtr ekranu ich nie wycina | mała |

## Owner decisions

Decyzje właściciela z 2026-12-13. Nie są już pytaniami.

| ID | Decyzja |
| --- | --- |
| D-UX-1 | Trener składa raport na telefonie. Panel trenera jest mobile-first, z formularzem, warsztatami i plikiem. Administrator jest używalny na mniejszym ekranie. Desktop zostaje jego układem głównym. |
| D-UX-2 | Konto to e-mail i hasło. Nazwa firmy, NIP i adres są w osobnym profilu. |
| D-UX-3 | Konto administratora dodaje się ręcznie. Publiczna rejestracja tworzy tylko trenera. Mechanizm dodania jest dla architektury. |
| D-UX-4 | One confirmation file per workshop. PDF, JPG, or PNG, up to 10 MB. |
| D-UX-5 | „Nie pamiętam hasła” jest w v1: żądanie, e-mail z linkiem, nowe hasło, link wygasły lub błędny. |
| D-UX-6 | Panel jest wizualnie spójny ze stroną Fundacji i ma być w nią wbudowany. Sposób osadzenia jest dla architektury. |
| D-UX-7 | Opcja A. E-mail z 1. dnia przypomina o raporcie za poprzedni miesiąc, z terminem do 5. dnia bieżącego. Przykład: 1 marca, raport za luty, termin 5 marca. |
| D-UX-8 | Hierarchia inspiracji: Linear jako fundament zachowania, Attio dla danych administratora, Stripe dla przeglądu. Marka Fundacji zostaje. To nie są osobne design systemy. |
| D-UX-9 | Untitled UI, warstwa FREE, jest fundamentem tokenów i komponentów. PRO tylko za zgodą. Publiczne repo nie dostaje kodu PRO. |
| D-UX-10 | The admin command menu is in v1. Ctrl+K or Cmd+K. FREE `modal` and `input` only. Navigation and the two .xlsx exports. No add-trainer and no block-account. |

## PRD delta

The merged PRD is not edited in this pull request. On 2026-12-13 the owner added the admin command menu to v1. Architecture and epics must include it. It does not add a new business record. It only reaches screens and exports the PRD already requires.

## Open questions

None. The file format and the admin command menu were decided on 2026-12-13.

## Assumptions

Założenia, które nie są decyzją z 2026-12-13.

- A6. NIP to 10 cyfr po usunięciu spacji i myślników, bez sumy kontrolnej i bez unikalności. Puste pole jest dozwolone. Błąd brzmi „NIP ma 10 cyfr.”
- A7. Kod pocztowy ma format NN-NNN.
- A8. Liczba godzin i liczba dzieci to liczby całkowite od 1.
- A9. Adres firmy to jedno pole, nie schemat placówki.
- A10. Nazwa na liście i w eksporcie to nazwa firmy. Pusty profil pokazuje „Profil bez nazwy firmy”.
- A11. Brak kwoty licencji nie blokuje złożenia. Pole pokazuje „Kwota niedostępna”. Stawki nie ma w tym folderze. Mechanizm zostaje przy OQ-8 w PRD.
- A12. Administrator ogląda placówki tylko do odczytu.
- A13. Trybu ciemnego nie ma w v1.
- A14. E-mail i interfejs są po polsku.
- A15. Po złożeniu trener widzi własny raport tylko do odczytu. Poprawka zostaje poza panelem.
- A16. „Brak warsztatów w tym miesiącu” widać tylko przy pustej liście warsztatów.
- A17. Data spoza miesiąca raportu nie zapisuje się także w szkicu.
- A18. Niekompletny profil firmy nie blokuje raportu. Lista miesięcy przypomina o uzupełnieniu.
- A19. Sygnał spóźnienia wychodzi raz, gdy miesiąc staje się spóźniony, i tylko gdy miesiąc nie jest zaległy.

## Changelog

2026-12-14, owner. D1 wins. UJ-1 now includes „Sprawdź skrzynkę” and the email link before the company profile. The 2026-12-13 command-menu delta is unchanged.

2026-12-14, owner. S1 and W2: UJ-1 always ends registration on „Sprawdź skrzynkę”, and the confirmation link starts the session and opens the company profile. S2: new passwords are at least 8 characters. A6 now allows an empty NIP and strips spaces and dashes. Detail is in the E01 ux-epic.

2026-12-14, owner. Confirmation and recovery links both last 1 hour. A spent or expired confirmation link is the login screen plus „Wyślij nowy link”.
