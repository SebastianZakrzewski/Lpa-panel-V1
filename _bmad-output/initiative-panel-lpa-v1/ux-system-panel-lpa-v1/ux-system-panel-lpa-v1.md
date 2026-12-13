---
title: "System UX — Panel LPA v1"
template: ux-system
status: draft
created: 2026-12-13
updated: 2026-12-13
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

Szkic umowy UX dla inicjatywy `initiative-panel-lpa-v1`. Status: **draft**. Czytelnik: właściciel projektu, potem architekt i epiki UX.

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
- [Open questions](#open-questions)
- [Assumptions](#assumptions)

## Design brief and foundation

Źródła rozstrzygnięte: [PRD zaakceptowany 2026-12-13](../prd-panel-lpa-v1/prd-panel-lpa-v1.md), [brief](../../brief-panel-lpa/brief-panel-lpa.md), [discovery sesja 01](../../discovery/discovery-sesja-01.md), [polityka UX](../../../docs/engineering/integrations/ux-design-policy.md).

| Ustalone | Wartość |
| --- | --- |
| Forma | Przeglądarka. Dwie role: trener i administrator |
| Język interfejsu | polski |
| Marka zastana | brak `branding/` i brak `design_system` w konfiguracji |
| Postawa UI | propozycja tokenów, bez biblioteki komponentów |
| Dostępność | cel WCAG 2.2 AA w tym szkicu; podłoga PRD to klawiatura (NFR-05) |
| Poza szkicem | stos, baza, hosting, mechanizm stawki (OQ-8 w PRD) |

Nie ma tu funkcji spoza PRD. Epiki E01–E06 i inwarianty INV-1–INV-11 zostają bez zmian.

## Visual identity and tokens

Kierunek: jasny rejestr. Tło jest ciepłym papierem, tekst jest atramentem, akcja jest ciemną zielenią. Jeden krój wolny, Inter, bo ma polskie znaki. Status jest słowem i kolorem. Spóźnienie nie jest błędem. Zaległość nie jest spóźnieniem. Stawka nie ma koloru ani pola.

Tokeny, pary kontrastu i trzy warianty biblioteki są w [`DESIGN.md`](DESIGN.md). Wariant A to te tokeny. Wariant B to słownik Untitled UI (free). Wariant C to system neutralny w typie shadcn. Żaden nie jest wybrany.

## Information architecture

Mapa powierzchni, szyna trenera (Miesiące, Placówki, Profil firmy) i szyna administratora (Macierz, Placówki) są w [`EXPERIENCE.md` — Information architecture](EXPERIENCE.md#information-architecture). Eksport .xlsx jest regionem macierzy.

Każda potrzeba systemu z PRD ma powierzchnię: konto (SCR-01, SCR-02, SCR-04), placówki (SCR-05, SCR-06, SCR-10), raport (SCR-03, SCR-07, SCR-09), terminy (chipy na SCR-03 i SCR-08), licencja (wiersz na SCR-07), e-mail (MSG-01, MSG-02), eksport (region SCR-08).

## Component and state patterns

Chip trzech wymiarów, plik, licencja bez stawki, lista braków i stany pusty / ładowanie / błąd / walidacja / szkic / złożony / uprawnienia / offline są w [`EXPERIENCE.md` — Component patterns](EXPERIENCE.md#component-patterns) oraz [State patterns](EXPERIENCE.md#state-patterns).

## Interaction and accessibility

Zapis szkicu bez pliku, blokada złożenia bez pliku albo przy niekompletnej placówce, brak blokady przy spóźnieniu i cel WCAG 2.2 AA są w [`EXPERIENCE.md` — Interaction primitives](EXPERIENCE.md#interaction-primitives) oraz [Accessibility floor](EXPERIENCE.md#accessibility-floor).

## Key system flows

Sześć podróży z PRD ma tu bohatera, kroki, punkt kulminacyjny i porażkę: [Key flows](EXPERIENCE.md#key-flows).

| Podróż | Ekrany | Epiki |
| --- | --- | --- |
| UJ-1 Konto gotowe do pracy | SCR-02, SCR-04, SCR-03 | E01 |
| UJ-2 Miesiąc z warsztatami | SCR-05, SCR-06, SCR-07 | E02, E03, E04 |
| UJ-3 Miesiąc bez warsztatów | SCR-07 | E03, E04 |
| UJ-4 Miesiące 2026 przed rejestracją | SCR-03, SCR-07 | E03, E04 |
| UJ-5 Miesiąc po stronie Fundacji | SCR-08, SCR-09, SCR-10 | E02, E03, E04, E06 |
| UJ-6 Przypomnienie i spóźnienie | MSG-01, MSG-02, SCR-07 | E04, E05 |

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

Następny krok po akceptacji kierunku to architektura (Winston), nie kod UI. Epiki UX (`ux-epic`) mogą doprecyzować pola jednego epiku bez kopiowania tokenów.

### Referencje użyte

Zapytania do Screenrove i Untitled UI były ogólne. Nie zawierały danych Fundacji. Wnioski, nie zrzuty surowej odpowiedzi:

- Z jasnego narzędzia bierzemy osobną nawigację i listę ze statusem w wierszu. Tekst 12 px z pomiaru Linear odrzucamy, bo formularz trenera zostaje przy 16 px.
- Z tabeli z filtrem bierzemy chip ze słowem statusu. Nie bierzemy ciemnej szyny ani zestawu kolumn.
- Z pustej listy bierzemy jedno zdanie i jedną akcję. Ilustracji nie ma.
- Untitled UI, warstwa free, ma nazwy `table` i `file-upload-base`. To słownik wariantu B, nie instalacja.

Cytowania:

```text
Screenrove: screen/linear-product-issues | produkt: linear | przechwycono: 2026-09-20 | https://screenrove.com/linear/product/linear-product-issues
Screenrove: get_design productId=linear context=product | produkt: linear | pomiar produktu: 2026-09-20 | krój wolny: Inter
Screenrove: screen/wrike-filtered | produkt: wrike | przechwycono: 2026-10-21 | https://screenrove.com/wrike/flows#wrike-filtered
Screenrove: screen/ticktick-list-empty | produkt: ticktick | przechwycono: 2026-10-21 | https://screenrove.com/ticktick/flows#ticktick-list-empty
```

Stripe: zapytanie o dashboard produktu nie zwróciło ekranów Stripe. Attio w katalogu ma strony marketingowe, nie tabelę rekordów (`attio-marketing-home`, `attio-marketing-pricing`, 2026-10-02). Polityka UX mówi o tym wprost. Tych braków nie obchodzono.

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

## Open questions

Tylko pytania blokujące status `final`. Właściciel: Sebastian. Wrócić przy przeglądzie tego szkicu.

1. **Telefon trenera.** PRD nie mówi, czy trener składa raport na telefonie. Od odpowiedzi zależy, czy pasmo do 639 px jest pełną ścieżką trenera. Do odpowiedzi szkic tak zakłada. Macierz administratora jest tabelą od 1024 px.
2. **Konto.** PRD mówi „rejestracja i logowanie”, nie nazywa pól. Czy konto to e-mail i hasło, a nazwa firmy, NIP i adres są osobnym profilem?
3. **Wejście administratora.** PRD nie opisuje nadania roli. Czy rejestracja publiczna tworzy tylko trenera, a administrator wchodzi tą samą bramą logowania?
4. **Plik potwierdzenia.** Jaki typ, jaki maksymalny rozmiar i czy jest dokładnie jeden plik na warsztat realizacji własnej?
5. **Odzyskanie dostępu.** PRD nie ma „Nie pamiętam hasła”. Czy v1 ma taką ścieżkę? Szkic jej nie rysuje.
6. **Kierunek wizualny.** Czy tokeny z `DESIGN.md` (wariant A) idą dalej, czy właściciel wskaże wariant B, C albo inny? To nie jest wybór biblioteki w kodzie.
7. **List z 1. dnia.** Który miesiąc wskazuje przypomnienie: raport miesiąca poprzedniego, należny do 5. dnia, czy start bieżącego miesiąca? Do odpowiedzi obowiązuje miesiąc poprzedni, a miesiąc zaległy i tak nie dostaje listu (FR-65).

## Assumptions

Założenia szkicu do czasu odpowiedzi wyżej. Nie są faktami PRD.

- A1. Ścieżki trenera działają od 360 px. Poniżej 1024 px macierz administratora układa miesiące w karty, żeby nie uciąć statusu.
- A2. Konto to e-mail i hasło. Profil firmy jest osobnym ekranem. Rejestracja nie zbiera imienia.
- A3. Rejestracja tworzy tylko trenera. Administrator używa tej samej bramy. Nadanie roli jest poza szkicem.
- A4. Jeden plik na warsztat realizacji własnej. Do pytania 4 komunikat brzmi „Dodaj jeden plik potwierdzenia”.
- A5. Ekran logowania nie ma odzyskania hasła, dopóki pytanie 5 nie powie inaczej.
- A6. NIP w tym szkicu to 10 cyfr, bez wymogu sumy kontrolnej.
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
