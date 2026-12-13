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
| Poza szkicem | stos, baza, hosting, stawka (OQ-8), osadzenie panelu, mechanizm konta administratora, czas życia linku hasła |

Nie ma tu funkcji spoza PRD. Epiki E01–E06 i inwarianty INV-1–INV-11 zostają bez zmian.

## Visual identity and tokens

Decyzja właściciela z 2026-12-13: panel jest spójny ze stroną `https://kaminskifoundation.life/`. Tło jest jasnym cyjanem strony, tekst jest granatem `#081A33`, akcja jest żółcią `#FFD803` z granatowym napisem. Krój to Poppins (OFL). Surowy cyjan zestawu `#54C0DA` nie jest tekstem: z bielą ma 2,11:1. Odnośnik używa wariantu `#32758F` (5,15:1 na bieli). Szczegóły i selektory są w [`DESIGN.md`](DESIGN.md).

Biblioteka komponentów nie jest wybrana. Osadzenie (subdomena, ścieżka albo iframe) jest wejściem dla Winstona.

## Information architecture

Mapa powierzchni, szyna trenera (Miesiące, Placówki, Profil firmy) i szyna administratora (Macierz, Placówki) są w [`EXPERIENCE.md` — Information architecture](EXPERIENCE.md#information-architecture). Eksport .xlsx jest regionem macierzy.

Każda potrzeba systemu z PRD ma powierzchnię: konto (SCR-01, SCR-02, SCR-04, SCR-11–SCR-13), placówki (SCR-05, SCR-06, SCR-10), raport (SCR-03, SCR-07, SCR-09), terminy (chipy na SCR-03 i SCR-08), licencja (wiersz na SCR-07), e-mail (MSG-01, MSG-02, MSG-03), eksport (region SCR-08).

## Component and state patterns

Chip trzech wymiarów, plik, licencja bez stawki, lista braków i stany pusty / ładowanie / błąd / walidacja / szkic / złożony / uprawnienia / offline są w [`EXPERIENCE.md` — Component patterns](EXPERIENCE.md#component-patterns) oraz [State patterns](EXPERIENCE.md#state-patterns).

## Interaction and accessibility

Zapis szkicu bez pliku, blokada złożenia bez pliku albo przy niekompletnej placówce, brak blokady przy spóźnieniu i cel WCAG 2.2 AA są w [`EXPERIENCE.md` — Interaction primitives](EXPERIENCE.md#interaction-primitives) oraz [Accessibility floor](EXPERIENCE.md#accessibility-floor).

## Key system flows

Podróże mają bohatera, kroki, punkt kulminacyjny i porażkę: [Key flows](EXPERIENCE.md#key-flows).

| Podróż | Ekrany | Epiki |
| --- | --- | --- |
| UJ-1 Konto gotowe do pracy | SCR-02, SCR-04, SCR-03 | E01 |
| UJ-2 Miesiąc z warsztatami | SCR-05, SCR-06, SCR-07 | E02, E03, E04 |
| UJ-3 Miesiąc bez warsztatów | SCR-07 | E03, E04 |
| UJ-4 Miesiące 2026 przed rejestracją | SCR-03, SCR-07 | E03, E04 |
| UJ-5 Miesiąc po stronie Fundacji | SCR-08, SCR-09, SCR-10 | E02, E03, E04, E06 |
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
| [mockups/logowanie.html](mockups/logowanie.html) | SCR-01 oraz SCR-11, SCR-12, SCR-13 |

Następny krok to architektura (Winston), nie kod UI. Dla Winstona, bez rozstrzygnięcia w tym szkicu:

- osadzenie panelu w stronie: subdomena, ścieżka albo iframe;
- ręczne dodanie konta administratora;
- czas życia jednorazowego linku hasła;
- skąd bierze się stawka (OQ-8 w PRD).

Epiki UX (`ux-epic`) mogą doprecyzować pola jednego epiku bez kopiowania tokenów.

Strona Fundacji nie jest w katalogu Screenrove (zapytanie `kaminski`, 2026-12-13, zero produktów). WebFetch do strony nie zdążył. HTML i CSS odczytano curlem tego samego dnia: `post-9.css` (zestaw `.elementor-kit-9`) i `post-16.css` (strona główna) oraz style inline sekcji `.lp-*`. Pliku logo nie skopiowano.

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

## Owner decisions

Decyzje właściciela z 2026-12-13. Nie są już pytaniami.

| ID | Decyzja |
| --- | --- |
| D-UX-1 | Trener składa raport na telefonie. Panel trenera jest mobile-first, z formularzem, warsztatami i plikiem. Administrator jest używalny na mniejszym ekranie. Desktop zostaje jego układem głównym. |
| D-UX-2 | Konto to e-mail i hasło. Nazwa firmy, NIP i adres są w osobnym profilu. |
| D-UX-3 | Konto administratora dodaje się ręcznie. Publiczna rejestracja tworzy tylko trenera. Mechanizm dodania jest dla architektury. |
| D-UX-4 | Najwyżej jeden plik na warsztat. Typ i rozmiar zostają [Z] do potwierdzenia. |
| D-UX-5 | „Nie pamiętam hasła” jest w v1: żądanie, e-mail z linkiem, nowe hasło, link wygasły lub błędny. |
| D-UX-6 | Panel jest wizualnie spójny ze stroną Fundacji i ma być w nią wbudowany. Sposób osadzenia jest dla architektury. |
| D-UX-7 | Opcja A. E-mail z 1. dnia przypomina o raporcie za poprzedni miesiąc, z terminem do 5. dnia bieżącego. Przykład: 1 marca, raport za luty, termin 5 marca. |

## Open questions

Zostaje jedno pytanie do potwierdzenia. Właściciel: Sebastian.

1. **Plik potwierdzenia [Z].** Czy zostają PDF, JPG i PNG do 10 MB? Liczba plików jest już decyzją: najwyżej jeden na warsztat. Do potwierdzenia szkic pokazuje te typy i ten limit w błędzie wgrywania.

## Assumptions

Założenia, które nie są decyzją z 2026-12-13.

- Z1. Plik potwierdzenia: PDF, JPG albo PNG, do 10 MB. To jest pytanie 1.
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
