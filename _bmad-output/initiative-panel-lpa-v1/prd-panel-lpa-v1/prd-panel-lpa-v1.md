---
title: "PRD — Panel LPA v1"
template: prd
status: accepted
created: 2026-12-13
updated: 2026-12-14
accepted: 2026-12-13
sources:
  - ../../brief-panel-lpa/brief-panel-lpa.md
  - ../../discovery/discovery-sesja-01.md
---

# PRD — Panel LPA v1

> v2 delta (2026-12-16): changes after this v1 contract are listed in [prd-panel-lpa-v2-delta.md](./prd-panel-lpa-v2-delta.md). Sections below stay the v1 contract.

Umowa produktowa dla pierwszej wersji panelu, do przeglądu właściciela. Czytelnik: właściciel projektu, architekt i agenci, którzy będą ciąć epiki. Status: **accepted** (zaakceptowany przez właściciela 2026-12-13). Źródła faktów: [brief zaakceptowany 2026-12-13](../../brief-panel-lpa/brief-panel-lpa.md), [discovery sesja 01](../../discovery/discovery-sesja-01.md) oraz odpowiedzi właściciela z 2026-12-13 zapisane niżej. Założenie staje się **[F]** tylko po tym potwierdzeniu; ID `BR-Zxx` zostaje. **[OD]** zostaje poza v1.

Szablon `prd` trzyma ten dokument cienki (wynik, inwarianty, mapa epików) i zabrania prefiksów `FR` oraz `REQ`. Zlecenie tego PRD i [polityka Linear, sekcja 9](../../../docs/engineering/integrations/linear-policy.md) wymagają testowalnych wymagań produktowych `FR` / `NFR` oraz śledzalności do `BR`. Sekcje Functional requirements, Quality requirements, Traceability i Pytania do właściciela są tym odchyleniem. Nie ma tu decyzji o stosie, bazie ani hostingu.

## Table of Contents

- [Problem and users](#problem-and-users)
- [OKRs](#okrs)
- [Scope and non-goals](#scope-and-non-goals)
- [Invariants](#invariants)
- [Shared nouns and seams](#shared-nouns-and-seams)
- [Journeys](#journeys)
- [Capabilities Matrix](#capabilities-matrix)
- [Epic map](#epic-map)
- [Functional requirements](#functional-requirements)
- [Quality requirements](#quality-requirements)
- [Traceability](#traceability)
- [Deferred decisions and risks](#deferred-decisions-and-risks)
- [Pytania do właściciela](#pytania-do-właściciela)
- [Assumptions](#assumptions)

## Problem and users

Panel zastępuje ręczne pilnowanie warsztatów, potwierdzeń, raportów miesięcznych i rozliczeń [F]. Ma dowieźć kompletność i terminy raportów oraz materiał do rozliczeń [F]. Czytelnik buduje v1 na dwóch plikach źródłowych wymienionych wyżej; rejestr BR jest tylko mapą identyfikatorów, nie trzecim źródłem faktów.

| Kto | Praca w v1 | Poza v1 |
| --- | --- | --- |
| Trener | Konto, profil firmy, własne placówki, raport miesięczny [F] | Dane wrażliwe w profilu [F] |
| Administrator panelu | Odczyt przesłanych raportów, statusy, dwa eksporty [F] | Akceptacja raportu, blokada konta, stawka [F]/[OD] |
| Księgowość | Brak roli [F] | Rola odłożona [OD] |
| Placówka | Nie loguje się [F], potwierdzone 2026-12-13 (BR-Z03) | Konto placówki |

Najmocniej boli administrator: zbiera raporty i składa rozliczenie ręcznie [F]. Koszt, którego źródła nie podają liczbą, to zaległe miesiące i zestawienie składane z maili.

## OKRs

Brief podaje trzy kryteria sukcesu i zdanie „bez dodatkowych progów” [F]. Właściciel 2026-12-13 potwierdził: pasma liczbowe zostają puste do czasu listy trenerów (BR-OD09). Mierzenie KS-1 czeka na tę listę.

| ID | Miara | Dziś | Passable | Good | Excellent | Jak mierzyć | Kiedy | Epiki |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 | Udział trenerów z listy Fundacji, którzy złożyli raport miesiąca (zerowy albo z warsztatami) | Raporty poza panelem | Brak progu w źródle | Wszyscy z listy (KS-1) | Źródło nie daje progu ponad Good | Macierz administratora kontra lista | Po miesiącu, gdy lista jest | E01, E02, E03, E04, E05; E06 jest przyrządem (macierz) |
| OKR-2 | Czy administrator zbiera raporty miesięczne mailem | Tak [F] | Brak progu w źródle | Nie zbiera (KS-2) | Jak Good | Brak maila jako kanału raportu miesiąca | Po wdrożeniu v1 | E03, E04, E06 |
| OKR-3 | Czy zestawienie do rozliczeń powstaje jednym kliknięciem | Ręczna praca [F] | Brak progu w źródle | Tak (KS-3) | Jak Good | Eksport miesiąca w E06 | Po wdrożeniu v1 | E03, E06 |

Kontrmiary, żeby wynik nie był pusty:

- OKR-1 nie rośnie przez blokadę spóźnionego raportu. Spóźnienie nie blokuje przesłania [F].
- OKR-3 nie powstaje przez pominięcie raportu zerowego ani trenera bez raportu [F].
- Żaden OKR nie usprawiedliwia PESEL ani danych osobowych dziecka w panelu [F].

## Scope and non-goals

**W v1 [F]:** rejestracja i logowanie; profil firmy (nazwa, NIP, adres); placówki z kontaktem i kodem pocztowym; jeden raport na trenera na miesiąc; warsztat bez przenosin na inny miesiąc; raport zerowy; trzy modele warsztatu; plik przy realizacji własnej wymagany do przesłania; wersja robocza i oznaczenie braków; licencja tylko przy odpłatnej realizacji własnej; powiadomienie e-mail 1. dnia miesiąca, bez miesięcy zaległych; panel administratora (macierz, data rejestracji, wszystkie placówki, treść po przesłaniu, dwa eksporty .xlsx). Potwierdzenia założeń: 2026-12-13, ID `BR-Zxx` bez zmian.

**Później, nie w v1 [OD]:**

| Temat | Co weszłoby | ID |
| --- | --- | --- |
| Aktywacja konta przez administratora | Osobna decyzja; v1 nie czeka na administratora. Pierwsze logowanie czeka na link z e-maila (2026-12-14) | BR-OD01 |
| Blokada konta | Osobna decyzja; w v1 jej nie ma | BR-OD02 |
| Konfiguracja stawki w panelu | Osobna decyzja; wartość stawki i tak zostaje poza repo | BR-OD03 |
| Rola księgowości | Osobna decyzja o dostępie | BR-OD04 |
| Edycja przesłanego raportu | Dziś poprawka jest poza panelem | BR-OD05 |
| Zlecenie zakładane przez administratora | Plan od stycznia 2027; wraca ryzyko duplikatu | BR-OD06, BR-OD11 |
| Integracje (Bitrix, KSeF i inne) | Dziś dane wychodzą eksportem | BR-OD07 |
| Moduł umów | Cel gotowości koniec 2026, poza briefem v1; 13.12.2026 do końca roku zostaje mniej niż 3 tygodnie | BR-OD08 |
| Raport merytoryczny, koszty podróży, listy obecności, ankiety | Tematy nieomówione | BR-OD10 |

**Nigdy w tym PRD:** stack, schemat bazy, hosting, kształt uwierzytelnienia ponad słowo „logowanie”, próg milisekund, norma dostępności nazwana z zewnątrz źródeł.

Z umowy w v1 zostają tylko reguły już zapisane jako [F]: raport do 5. dnia następnego miesiąca, godzina 45-minutowa, trzy modele, licencja od dziecka przy odpłatnej realizacji własnej. Wartość stawki nie wchodzi do tego repozytorium.

## Invariants

Reguły binarne dla każdego epiku. Jedno `shall` na zdanie. Źródło przy identyfikatorze.

- **INV-1 — Brak PESEL:** Panel shall nie przechowywać PESEL trenera. (BR-005)
- **INV-2 — Liczba dzieci:** Panel shall przechowywać liczbę dzieci bez danych osobowych uczestnika. (BR-034)
- **INV-3 — Izolacja trenera:** Panel shall nie pokazywać trenerowi placówki innego trenera. (BR-010)
- **INV-4 — Niekompletna placówka:** IF warsztat wskazuje niekompletną placówkę, THEN panel shall zablokować przesłanie raportu. (BR-009)
- **INV-5 — Licencja tylko odpłatna:** Panel shall naliczać licencję tylko dla odpłatnej realizacji własnej. (BR-021)
- **INV-6 — Brak akceptacji:** Administrator shall nie akceptować raportu. (BR-013)
- **INV-7 — Treść robocza:** IF raport jest wersją roboczą, THEN panel shall ukryć jego treść przed administratorem. (BR-028)
- **INV-8 — Spóźnienie:** IF raport jest spóźniony, THEN panel shall nie blokować przesłania. (BR-022)
- **INV-9 — Brak księgowości:** Panel shall nie tworzyć roli księgowości. (BR-033)
- **INV-10 — Jeden raport:** Panel shall trzymać jeden raport trenera na jeden miesiąc. (BR-Z04, [F] 2026-12-13)
- **INV-11 — Miesiąc warsztatu:** Panel shall nie przenosić warsztatu między miesiącami raportu. (BR-Z05, [F] 2026-12-13)

## Shared nouns and seams

Rzeczowniki, których dotyka więcej niż jeden epik. Rekordem v1 jest panel. System zewnętrzny nie jest wybrany — to nie jest decyzja architektoniczna, tylko granica produktu.

| Rzeczownik | Co to jest | Stany istotne dla wielu epików | Kto trzyma rekord w v1 |
| --- | --- | --- | --- |
| Konto trenera | Wejście po potwierdzeniu linku z e-maila; status konta bez decyzji administratora [F] | aktywne po linku; brak blokady administratora w v1 [OD] | Panel |
| Profil firmy | Nazwa, NIP, adres [F] | uzupełniony / nie | Panel |
| Placówka | Miejsce warsztatu trenera [F]; ma kod pocztowy [F] (BR-Z10, 2026-12-13) | kompletna / oznaczona brakami; bez konta [F] (BR-Z03) | Panel |
| Raport miesięczny | Jeden na trenera na miesiąc [F] (BR-Z04); zerowy albo z warsztatami [F] | brak / roboczy / przesłany; rodzaj i termin obok etapu [F] | Panel |
| Warsztat | Pozycja raportu w jednym z trzech modeli [F] | tylko w miesiącu tego raportu [F] (BR-Z05) | Panel |
| Potwierdzenie | Plik przy realizacji własnej; przy zleceniu KF generuje je Fundacja [F] | brak pliku: robocza tak, przesłanie nie [F] (BR-Z06) | Panel albo Fundacja poza panelem |
| Licencja | Dzieci × stawka, tylko model odpłatny [F] | naliczona / nie dotyczy | Panel liczy; stawka poza repo |
| Miesiąc obowiązku | Od miesiąca rejestracji; zaległy tylko wcześniejszy miesiąc 2026 [F] | zwykły / spóźniony / zaległy | Panel |
| Powiadomienie | Przypomnienie o obowiązku i sygnał spóźnienia [F] | e-mail, 1. dzień miesiąca [F] (BR-Z07); miesiąc zaległy bez powiadomienia [F] (BR-Z08 odrzucone) | Panel |
| Eksport | Dwa pliki za wybrany miesiąc [F] | Excel .xlsx [F] (BR-Z09) | Administrator pobiera |

```mermaid
erDiagram
  KONTO ||--|| PROFIL : ma
  KONTO ||--o{ PLACOWKA : prowadzi
  KONTO ||--o{ RAPORT : sklada
  RAPORT ||--o{ WARSZTAT : zawiera
  WARSZTAT }o--|| PLACOWKA : wskazuje
  WARSZTAT ||--o| POTWIERDZENIE : przy-realizacji-wlasnej
  WARSZTAT ||--o| LICENCJA : przy-odplatnej
```

Etap raportu. Termin (w terminie / spóźniony / zaległy) nie zmienia etapu i nie blokuje przesłania [F].

```mermaid
stateDiagram-v2
  [*] --> Brak
  Brak --> Robocza
  Robocza --> Przeslany
```

Szwy poza panelem. Mechanizmu (plik, skrzynka, konfiguracja) ten PRD nie wybiera.

| Szew | Co przechodzi | Kto trzyma drugą stronę | Gdy drugiej strony nie ma |
| --- | --- | --- | --- |
| Potwierdzenie zlecenia KF | Fundacja generuje potwierdzenie; trener nie wgrywa pliku [F] | Fundacja | Trener i tak nie wgrywa pliku |
| Umowa zlecenia KF | Godziny i liczba dzieci zostają w panelu; dane wrażliwe zbiera Fundacja poza panelem [F] | Fundacja | Panel nie dopytuje PESEL |
| Stawka licencji | Panel liczy dzieci × stawka; wartości nie ma w repo; administrator jej nie ustawia [F]/[OD] | Wdrożenie, po zgodzie właściciela na architekturę | Brak ekranu stawki i tak zostaje |
| Lista trenerów | Mianownik KS-1 [OD] | Właściciel, poza repo | OKR-1 zostaje niepoliczalny |
| Powiadomienie | E-mail: przypomnienie 1. dnia miesiąca i sygnał spóźnienia; bez miesiąca zaległego [F] | Panel | Miesiąc zaległy i tak wymaga raportu, tylko bez powiadomienia |
| Eksport | Dwa zestawienia w pliku .xlsx [F] | Administrator | — |

```mermaid
flowchart LR
  trener[Trener]
  panel[Panel v1]
  admin[Administrator]
  fundacja[Fundacja poza panelem]
  trener -->|raport, placówka, profil| panel
  admin -->|odczyt i eksport| panel
  fundacja -->|potwierdzenie KF, dane wrażliwe, stawka poza repo| panel
```

## Journeys

Kroki są zdolnościami, nie ekranami. Epik przy kroku.

### UJ-1 — Konto gotowe do pracy

Trener bez konta kończy profilem firmy dopiero po pierwszym logowaniu. Rejestracja pokazuje „Sprawdź skrzynkę” i link da się wysłać ponownie (E01). Link z e-maila jest pierwszym logowaniem i otwiera profil firmy (E01). Profil przyjmuje tylko dane firmy (E01).

### UJ-2 — Miesiąc z warsztatami

Trener z kontem kończy jednym przesłanym raportem za miesiąc (E03). Placówka z własnej listy, z kodem pocztowym (E02). Warsztat zostaje w tym miesiącu (E03). Licencja tylko przy modelu odpłatnym (E03). Oznaczenie terminu (E04). Przy realizacji własnej brak pliku zostawia wersję roboczą i blokuje przesłanie (E03).

```mermaid
flowchart TD
  start[Raport roboczy] --> model{Model warsztatu}
  model -->|Zlecenie KF| kf[Godziny i dzieci, bez pliku trenera]
  model -->|Realizacja własna nieodpłatna| own1[Dzieci i plik potwierdzenia]
  model -->|Realizacja własna odpłatna| own2[Dzieci, plik, licencja]
  kf --> send[Przesłanie]
  own1 --> send
  own2 --> send
```

### UJ-3 — Miesiąc bez warsztatów

Trener składa raport zerowy „brak warsztatów” (E03). Terminy i oznaczenia są te same (E04).

### UJ-4 — Miesiące 2026 przed rejestracją

Trener zarejestrowany w 2026 uzupełnia każdy wcześniejszy miesiąc 2026 raportem zerowym albo z warsztatami (E04, E03). Miesiąc rejestracji nie jest zaległy. Trener zarejestrowany w 2027 nie składa raportów za 2026.

### UJ-5 — Miesiąc po stronie Fundacji

Administrator otwiera tabelę trenerzy × miesiące i widzi datę rejestracji (E06). Placówki wszystkich trenerów widzi tylko do odczytu; wymaganie FR-70 zostaje przy E02. W wersji roboczej widzi status, nie treść. Po przesłaniu czyta treść i nie edytuje jej. Jednym kliknięciem bierze dwa pliki .xlsx: listę warsztatów i zestawienie per trener, w tym zerowe i brak (E06, E03).

### UJ-6 — Przypomnienie i spóźnienie

Trener dostaje e-mail: przypomnienie 1. dnia miesiąca i powiadomienie, gdy raport jest spóźniony, a miesiąc nie jest zaległy (E05, E04). Miesiąc zaległy 2026 nadal wymaga raportu i nie dostaje tych powiadomień. Przesłanie po 5. dniu następnego miesiąca dostaje oznaczenie i nie jest blokowane.

## Capabilities Matrix

| ID | Zdolność | Epiki | OKR |
| --- | --- | --- | --- |
| CAP-1 | Konto i profil firmy | E01 | OKR-1 |
| CAP-2 | Placówki trenera | E02 | OKR-1 |
| CAP-3 | Raport miesiąca i trzy modele warsztatu | E03 | OKR-1, OKR-2 |
| CAP-4 | Licencja przy odpłatnej realizacji własnej | E03 | OKR-3 |
| CAP-5 | Statusy, terminy, zaległe 2026 | E04 | OKR-1, OKR-2 |
| CAP-6 | Powiadomienia trenera | E05 | OKR-1 |
| CAP-7 | Macierz administratora i dwa eksporty | E06 | OKR-2, OKR-3 |

CAP-4 zostaje w E03: opłata jest widoczna na warsztacie odpłatnym i nie stanowi osobnej ścieżki bez raportu.

## Epic map

Właściciel 2026-12-13 przyjął epiki E01–E06 i start od **E01**. Każdy epik da się obejrzeć osobno. E01 jest pierwszy, bo pozostałe kroki potrzebują konta trenera.

### E01: Konto i profil trenera

CAP-1. Trener potwierdza e-mail, loguje się po raz pierwszy i uzupełnia profil firmy. Sprawdzenie: przed linkiem nie ma wejścia do profilu, a profil nie przyjmuje PESEL. Rusza OKR-1. Nie potrzebuje innego epiku.

Saved for this epic: rejestracja otwarta; pierwsze logowanie czeka na link z e-maila; status konta nie czeka na administratora; profil to nazwa firmy, NIP i adres; bez PESEL i innych danych wrażliwych; rejestracja nie sprawdza certyfikatu. Wiersze FR-01–FR-04 i FR-58.

### E02: Placówki trenera

CAP-2. Trener prowadzi własne placówki. Sprawdzenie: obca placówka jest niewidoczna, a niekompletna blokuje przesłanie raportu. Rusza OKR-1. Potrzebuje E01.

Saved for this epic: pola i rodzaj placówki; kod pocztowy jest w komplecie (BR-Z10, 2026-12-13); jedno pole e-mail zostaje, bo dopisanie kodu tej części BR-Z10 nie znosi; obowiązkowe nazwa, rodzaj, miejscowość, kod pocztowy i jeden kontakt; ulica, osoba kontaktu, drugi kontakt i notatka nie są obowiązkowe; braki są oznaczone. Brief nie mówi, że sam zapis niekompletnej placówki jest odrzucany — FR-08 idzie za oznaczeniem, a blokada dotyczy przesłania raportu. Trener widzi tylko swoje. Administrator widzi wszystkie placówki. Placówka nie ma konta. Wiersze FR-05–FR-10, FR-57, FR-68, FR-70–FR-72.

### E03: Raport miesiąca i warsztaty

CAP-3 i CAP-4. Trener składa raport z warsztatami albo zerowy, w trzech modelach, z licencją tylko przy modelu odpłatnym. Sprawdzenie: trzy modele różnią się godzinami, dziećmi, plikiem i licencją tak jak tabela w briefie. Rusza OKR-1, OKR-2 i OKR-3. Potrzebuje E01 i E02.

Saved for this epic: jeden raport na trenera na miesiąc; warsztat nie przechodzi na inny miesiąc; etapy roboczy i przesłany bez akceptacji administratora; 1..N warsztatów; raport zerowy; przy realizacji własnej brak pliku zostawia roboczą i blokuje przesłanie; godzina 45 minut; daty w miesiącu raportu; zlecenie KF wpisuje trener; panel ewidencjonuje godziny i dzieci. Wiersze FR-11–FR-30, FR-56, FR-59–FR-63.

### E04: Terminy i statusy

CAP-5. Trener i administrator widzą, czy miesiąc jest zwykły, spóźniony czy zaległy za 2026. Sprawdzenie: po 5. dniu jest „spóźniony” i da się przesłać; miesiąc rejestracji nie jest zaległy. Rusza OKR-1 i OKR-2. Potrzebuje E01 i E03.

Saved for this epic: trzy wymiary statusu naraz; obowiązek od miesiąca rejestracji; zaległe równe miesiącom 2026 sprzed rejestracji; rejestracja w 2027 bez raportów za 2026. Wiersze FR-31–FR-38.

### E05: Powiadomienia

CAP-6. Trener dostaje przypomnienie o obowiązku i sygnał spóźnienia. Sprawdzenie: e-mail wychodzi 1. dnia miesiąca, a miesiąc zaległy go nie dostaje. Rusza OKR-1. Potrzebuje E04.

Saved for this epic: przypomnienie e-mailem 1. dnia miesiąca i powiadomienie o spóźnieniu; miesiące zaległe bez tych powiadomień (BR-Z07 [F], BR-Z08 odrzucone 2026-12-13). Wiersze FR-39, FR-40, FR-64–FR-66.

### E06: Panel administratora i eksporty

CAP-7. Administrator widzi macierz, czyta treść dopiero po przesłaniu i pobiera dwa zestawienia. Sprawdzenie: wersja robocza nie oddaje treści; zestawienie ma wiersz zerowy i wiersz braku. Rusza OKR-2 i OKR-3. Potrzebuje E02 (lista placówek tylko do odczytu), E03 i E04.

Saved for this epic: tabela trenerzy × miesiące; data rejestracji; brak akceptacji i brak edycji; lista warsztatów; zestawienie per trener; oba pliki .xlsx; bez blokady konta i bez konfiguracji stawki. Placówki wszystkich trenerów są tu tylko do odczytu; właścicielem FR-70 zostaje E02. Wiersze FR-41–FR-55, FR-67, FR-69.

## Functional requirements

Każde zdanie w kolumnie „Wymaganie” jest kryterium akceptacji. Jedno `shall`. ID `BR-Zxx` potwierdzone 2026-12-13 mają wiersz FR i marker [F]. [OD] nie mają wiersza wymagania v1.

| ID | Wymaganie | Źródło | Epik |
| --- | --- | --- | --- |
| FR-01 | WHEN trener otworzy link z e-maila, panel shall wykonać pierwsze logowanie na profil firmy. | BR-003, BR-006 | E01 |
| FR-02 | WHEN trener się loguje, panel shall otworzyć konto tego trenera. | BR-003 | E01 |
| FR-03 | Panel shall ograniczyć profil do nazwy firmy, NIP i adresu. | BR-004 | E01 |
| FR-04 | Panel shall odrzucić w profilu PESEL i inne dane wrażliwe trenera. | BR-005 | E01 |
| FR-05 | Panel shall zapisać placówkę: nazwa, rodzaj, miejscowość, kod pocztowy, ulica, kontakt, telefon, e-mail, notatka. | BR-007, BR-Z10 | E02 |
| FR-06 | Panel shall przyjąć rodzaj szkoła lub placówka edukacyjna, albo organizacja lub klub. | BR-007 | E02 |
| FR-07 | Panel shall uznać komplet przy nazwie, rodzaju, miejscowości, kodzie pocztowym i jednym kontakcie. | BR-008, BR-Z10 | E02 |
| FR-08 | IF brakuje pola obowiązkowego placówki, THEN panel shall oznaczyć placówkę. | BR-008, BR-009 | E02 |
| FR-09 | IF warsztat wskazuje niekompletną placówkę, THEN panel shall zablokować przesłanie raportu. | BR-009 | E02 |
| FR-10 | Panel shall pokazać trenerowi tylko placówki tego trenera. | BR-010 | E02 |
| FR-11 | Panel shall prowadzić raport ze stanu roboczego do stanu przesłanego. | BR-013 | E03 |
| FR-12 | Administrator shall nie akceptować raportu trenera. | BR-013 | E03 |
| FR-13 | Administrator shall nie odsyłać raportu trenera. | BR-013 | E03 |
| FR-14 | Panel shall przyjąć w raporcie od 1 do N warsztatów. | BR-011 | E03 |
| FR-15 | WHEN miesiąc nie ma warsztatu, panel shall przyjąć raport zerowy. | BR-012 | E03 |
| FR-16 | Panel shall objąć raport zerowy tymi samymi terminami i oznaczeniami. | BR-012 | E03 |
| FR-17 | Panel shall zapisać wersję roboczą, gdy reguła nie blokuje zapisu. | BR-014 | E03 |
| FR-18 | Panel shall przyjąć model zlecenie KF, realizację nieodpłatną albo odpłatną. | BR-015 | E03 |
| FR-19 | IF model to zlecenie KF, THEN panel shall wymagać liczby godzin. | BR-015, BR-020 | E03 |
| FR-20 | IF model to zlecenie KF, THEN panel shall wymagać liczby dzieci. | BR-015, BR-020 | E03 |
| FR-21 | IF model to realizacja własna, THEN panel shall wymagać liczby dzieci. | BR-015 | E03 |
| FR-22 | IF model to realizacja własna, THEN panel shall wymagać pliku potwierdzenia. | BR-018 | E03 |
| FR-23 | IF model to zlecenie KF, THEN panel shall nie żądać pliku potwierdzenia od trenera. | BR-018 | E03 |
| FR-24 | Panel shall liczyć godzinę warsztatu jako lekcję 45 minut. | BR-016 | E03 |
| FR-25 | Panel shall przyjąć daty warsztatu tylko wewnątrz miesiąca raportu. | BR-017 | E03 |
| FR-26 | Panel shall przyjąć warsztat zlecenia KF wpisany przez trenera. | BR-019 | E03 |
| FR-27 | IF model to odpłatna realizacja własna, THEN panel shall naliczyć licencję. | BR-021 | E03 |
| FR-28 | Panel shall liczyć licencję jako liczba dzieci razy stawka za dziecko. | BR-021 | E03 |
| FR-29 | IF model nie jest odpłatną realizacją własną, THEN panel shall nie naliczać licencji. | BR-021 | E03 |
| FR-30 | Panel shall naliczać licencję bez ekranu konfiguracji stawki. | BR-021, BR-032 | E03 |
| FR-31 | IF przesłanie jest po 5. dniu następnego miesiąca, THEN panel shall oznaczyć spóźnienie. | BR-022 | E04 |
| FR-32 | IF raport jest spóźniony, THEN panel shall nie blokować przesłania. | BR-022 | E04 |
| FR-33 | Panel shall zacząć obowiązek raportu w miesiącu rejestracji. | BR-024 | E04 |
| FR-34 | Panel shall uznać miesiąc rejestracji za zwykły obowiązek, nie za zaległy. | BR-024 | E04 |
| FR-35 | IF rejestracja jest w 2026, THEN panel shall wymagać raportu za każdy wcześniejszy miesiąc 2026. | BR-025 | E04 |
| FR-36 | Panel shall wymagać zaległego raportu jako zerowego albo z warsztatami. | BR-025 | E04 |
| FR-37 | IF rejestracja jest w 2027, THEN panel shall nie wymagać raportów za rok 2026. | BR-025 | E04 |
| FR-38 | Panel shall nadać raportowi naraz etap, rodzaj i termin. | BR-026 | E04 |
| FR-39 | Panel shall wysłać trenerowi przypomnienie o obowiązku raportu. | BR-023 | E05 |
| FR-40 | WHEN raport jest spóźniony i nie jest zaległy, panel shall powiadomić trenera. | BR-023, BR-Z08 | E05 |
| FR-41 | Panel shall pokazać administratorowi tabelę trenerzy na miesiące. | BR-027 | E06 |
| FR-42 | Panel shall wstawić w komórkę tabeli status raportu. | BR-027 | E06 |
| FR-43 | IF raport jest wersją roboczą, THEN panel shall pokazać administratorowi tylko status. | BR-028, BR-036 | E06 |
| FR-44 | IF raport jest przesłany, THEN panel shall pokazać administratorowi treść raportu. | BR-028 | E06 |
| FR-45 | Administrator shall nie edytować raportu trenera. | BR-028 | E06 |
| FR-46 | Panel shall wyeksportować listę warsztatów wybranego miesiąca. | BR-029, BR-002 | E06 |
| FR-47 | Panel shall ująć w wierszu warsztatu trenera, placówkę, daty, model, dzieci, godziny i opłatę. | BR-029 | E06 |
| FR-48 | Panel shall wyeksportować zestawienie miesiąca w wierszu na trenera. | BR-030, BR-002 | E06 |
| FR-49 | Panel shall podać sumę godzin zlecenia KF oraz dzieci i licencję modelu odpłatnego. | BR-030 | E06 |
| FR-50 | Panel shall podać sumę dzieci realizacji nieodpłatnej. | BR-030 | E06 |
| FR-51 | Panel shall dodać wiersz trenera z raportem zerowym i jego statusem. | BR-030 | E06 |
| FR-52 | Panel shall dodać wiersz trenera bez raportu, ze statusem braku. | BR-030 | E06 |
| FR-53 | Panel shall nie dawać administratorowi blokady konta. | BR-032 | E06 |
| FR-54 | Panel shall nie dawać administratorowi konfiguracji stawki. | BR-032 | E06 |
| FR-55 | Panel shall nie tworzyć roli księgowości. | BR-033 | E06 |
| FR-56 | Panel shall pokazać trenerowi brakujące dane wersji roboczej. | BR-036 | E03 |
| FR-57 | Panel shall nie wymagać ulicy, osoby kontaktu, drugiego kontaktu ani notatki. | BR-007, BR-008 | E02 |
| FR-58 | Panel shall przyjąć rejestrację bez sprawdzania certyfikatu LPA. | BR-006 | E01 |
| FR-59 | Panel shall trzymać jeden raport na trenera i miesiąc. | BR-Z04 | E03 |
| FR-60 | IF trener ma już raport tego miesiąca, THEN panel shall odrzucić kolejny. | BR-Z04 | E03 |
| FR-61 | Panel shall nie przenosić warsztatu do innego miesiąca raportu. | BR-Z05 | E03 |
| FR-62 | IF realizacja własna nie ma pliku, THEN panel shall pozwolić zapisać wersję roboczą. | BR-Z06 | E03 |
| FR-63 | IF realizacja własna nie ma pliku, THEN panel shall zablokować przesłanie raportu. | BR-Z06 | E03 |
| FR-64 | Panel shall wysłać przypomnienie e-mailem w 1. dniu miesiąca. | BR-Z07 | E05 |
| FR-65 | Panel shall nie wysyłać przypomnienia za miesiąc zaległy. | BR-Z08 | E05 |
| FR-66 | Panel shall nie wysyłać powiadomienia o spóźnieniu za miesiąc zaległy. | BR-Z08 | E05 |
| FR-67 | Panel shall zapisać oba eksporty miesiąca jako plik .xlsx. | BR-Z09 | E06 |
| FR-68 | Panel shall zapisać kod pocztowy placówki. | BR-Z10 | E02 |
| FR-69 | Panel shall pokazać administratorowi datę rejestracji trenera. | BR-Z01 | E06 |
| FR-70 | Panel shall pokazać administratorowi placówki wszystkich trenerów. | BR-Z02 | E02 |
| FR-71 | Panel shall nie dawać placówce konta użytkownika. | BR-Z03 | E02 |
| FR-72 | Panel shall dać placówce jedno pole e-mail. | BR-Z10 | E02 |

FR-22 łączy realizację nieodpłatną i odpłatną, bo obie wymagają pliku [F]. FR-62 i FR-63 doprecyzowują BR-Z06: brak pliku zostawia wersję roboczą i blokuje przesłanie. FR-72 zostaje, bo właściciel utrzymał jedno pole e-mail; dopisanie kodu pocztowego tej części BR-Z10 nie znosi.

## Quality requirements

Wiersze [F] powtarzają granicę danych i dostępu tak, żeby epik jej nie rozmył. NFR-05 i brak progu czasu nie pochodzą z briefu: zlecenie PRD prosi o dostępność i wydajność bez narastającej złożoności. Norma nazwana i liczba milisekund nie występują w źródłach, więc ich tu nie ma.

| ID | Wymaganie | Źródło | Epik |
| --- | --- | --- | --- |
| NFR-01 | Panel shall przechowywać liczbę dzieci bez danych osobowych uczestnika. | BR-034 | E03, E06 |
| NFR-02 | Panel shall nie przyjąć danych wrażliwych trenera, w tym PESEL. | BR-005 | E01 |
| NFR-03 | Panel shall ograniczyć dane kontaktu placówki do osoby, telefonu i jednego e-maila. | BR-035, BR-007, BR-Z10 | E02 |
| NFR-04 | Panel shall odmówić trenerowi odczytu danych innego trenera. | BR-010 | E01, E02, E03 |
| NFR-05 | Panel shall umożliwić klawiaturą rejestrację, złożenie raportu i odczyt macierzy. | poza briefem | E01, E03, E06 |
| NFR-06 | Panel shall oddać zestawienie rozliczeń jednym kliknięciem. | KS-3, BR-002 | E06 |
| NFR-07 | Panel shall wymagać logowania przed danymi trenera i administratora. | BR-003, BR-032 | E01, E06 |

NFR-06 jest podłogą wydajności ze źródła (jedno kliknięcie zamiast ręcznej pracy), nie budżetem czasu. Skala macierzy zależy od listy trenerów, której nie ma (BR-OD09).

## Traceability

Mapa BR → wymaganie produktowe → epik → Linear. Projekt [Panel LPA v1](https://linear.app/sellgenius-dev/project/panel-lpa-v1-88c336d0abf4). Identyfikatory BR z [rejestru](../../../docs/engineering/integrations/linear-br-register-draft.md). Issue z tej mapy są w statusie Backlog. SEL-199 jest omyłkowym duplikatem i nie jest zmapowany. „tylko repo” = brak issue w przekazanej mapie.

### Fakty [F]

| BR | FR / NFR | Epik | Linear |
| --- | --- | --- | --- |
| BR-001 | OKR-1, OKR-2, FR-31, FR-39, FR-41 | E04, E05, E06 | [SEL-162](https://linear.app/sellgenius-dev/issue/SEL-162) |
| BR-002 | OKR-3, NFR-06, FR-46, FR-48 | E06 | [SEL-163](https://linear.app/sellgenius-dev/issue/SEL-163) |
| BR-003 | FR-01, FR-02, NFR-07 | E01 | [SEL-164](https://linear.app/sellgenius-dev/issue/SEL-164) |
| BR-004 | FR-03 | E01 | [SEL-165](https://linear.app/sellgenius-dev/issue/SEL-165) |
| BR-005 | FR-04, NFR-02, INV-1 | E01 | [SEL-166](https://linear.app/sellgenius-dev/issue/SEL-166) |
| BR-006 | FR-01, FR-58 | E01 | [SEL-167](https://linear.app/sellgenius-dev/issue/SEL-167) |
| BR-007 | FR-05, FR-06, FR-57, NFR-03 | E02 | [SEL-168](https://linear.app/sellgenius-dev/issue/SEL-168) |
| BR-008 | FR-07, FR-08, FR-57 | E02 | tylko repo |
| BR-009 | FR-08, FR-09, INV-4 | E02, E03 | [SEL-169](https://linear.app/sellgenius-dev/issue/SEL-169) |
| BR-010 | FR-10, NFR-04, INV-3 | E02 | tylko repo |
| BR-011 | FR-14 | E03 | [SEL-170](https://linear.app/sellgenius-dev/issue/SEL-170) |
| BR-012 | FR-15, FR-16 | E03 | [SEL-171](https://linear.app/sellgenius-dev/issue/SEL-171) |
| BR-013 | FR-11, FR-12, FR-13, INV-6 | E03 | [SEL-172](https://linear.app/sellgenius-dev/issue/SEL-172) |
| BR-014 | FR-17 | E03 | tylko repo |
| BR-015 | FR-18, FR-19, FR-20, FR-21 | E03 | [SEL-173](https://linear.app/sellgenius-dev/issue/SEL-173) |
| BR-016 | FR-24 | E03 | tylko repo |
| BR-017 | FR-25 | E03 | tylko repo |
| BR-018 | FR-22, FR-23 | E03 | [SEL-174](https://linear.app/sellgenius-dev/issue/SEL-174) |
| BR-019 | FR-26 | E03 | tylko repo |
| BR-020 | FR-19, FR-20 | E03 | [SEL-175](https://linear.app/sellgenius-dev/issue/SEL-175) |
| BR-021 | FR-27, FR-28, FR-29, FR-30, INV-5 | E03 | [SEL-176](https://linear.app/sellgenius-dev/issue/SEL-176) |
| BR-022 | FR-31, FR-32, INV-8 | E04 | [SEL-177](https://linear.app/sellgenius-dev/issue/SEL-177) |
| BR-023 | FR-39, FR-40 | E05 | [SEL-178](https://linear.app/sellgenius-dev/issue/SEL-178) |
| BR-024 | FR-33, FR-34 | E04 | [SEL-179](https://linear.app/sellgenius-dev/issue/SEL-179) |
| BR-025 | FR-35, FR-36, FR-37 | E04 | [SEL-180](https://linear.app/sellgenius-dev/issue/SEL-180) |
| BR-026 | FR-38 | E04 | [SEL-181](https://linear.app/sellgenius-dev/issue/SEL-181) |
| BR-027 | FR-41, FR-42 | E06 | [SEL-182](https://linear.app/sellgenius-dev/issue/SEL-182) |
| BR-028 | FR-43, FR-44, FR-45, INV-7 | E06 | [SEL-183](https://linear.app/sellgenius-dev/issue/SEL-183) |
| BR-029 | FR-46, FR-47 | E06 | [SEL-184](https://linear.app/sellgenius-dev/issue/SEL-184) |
| BR-030 | FR-48, FR-49, FR-50, FR-51, FR-52 | E06 | [SEL-185](https://linear.app/sellgenius-dev/issue/SEL-185) |
| BR-031 | FR-01, FR-03, FR-10, FR-11 | E01, E02, E03 | tylko repo |
| BR-032 | FR-43, FR-53, FR-54, NFR-07 | E06 | [SEL-186](https://linear.app/sellgenius-dev/issue/SEL-186) |
| BR-033 | FR-55, INV-9 | E06 | tylko repo |
| BR-034 | NFR-01, INV-2 | E03, E06 | tylko repo |
| BR-035 | NFR-03 | E02 | tylko repo |
| BR-036 | FR-43, FR-56 | E03, E06 | [SEL-187](https://linear.app/sellgenius-dev/issue/SEL-187) |
| BR-037 | FR-41, FR-46, FR-48 | E06 | tylko repo |

### BR-Zxx po decyzjach 2026-12-13

ID zostają. Marker [F] = potwierdzone przez właściciela 2026-12-13, albo decyzja przeciwna do dawnego założenia (BR-Z08, część BR-Z10 o braku kodu).

| BR | FR / NFR | Epik | Linear |
| --- | --- | --- | --- |
| BR-Z01 | FR-69; [F] data rejestracji widoczna | E06 | [SEL-188](https://linear.app/sellgenius-dev/issue/SEL-188) |
| BR-Z02 | FR-70; [F] wszystkie placówki; odczyt w E06, właściciel E02 (2026-12-14) | E02 | [SEL-189](https://linear.app/sellgenius-dev/issue/SEL-189) |
| BR-Z03 | FR-71; [F] placówka bez konta | E02 | tylko repo |
| BR-Z04 | FR-59, FR-60, INV-10; [F] jeden raport na miesiąc | E03 | [SEL-190](https://linear.app/sellgenius-dev/issue/SEL-190) |
| BR-Z05 | FR-61, INV-11; [F] bez przenosin warsztatu | E03 | tylko repo |
| BR-Z06 | FR-62, FR-63; [F] brak pliku: robocza tak, przesłanie nie | E03 | tylko repo |
| BR-Z07 | FR-64; [F] e-mail, przypomnienie 1. dnia miesiąca | E05 | [SEL-191](https://linear.app/sellgenius-dev/issue/SEL-191) |
| BR-Z08 | FR-40, FR-65, FR-66; [F] powiadomienia nie obejmują miesiąca zaległego (założenie odrzucone) | E05 | tylko repo |
| BR-Z09 | FR-67; [F] eksport .xlsx | E06 | [SEL-192](https://linear.app/sellgenius-dev/issue/SEL-192) |
| BR-Z10 | FR-05, FR-07, FR-68, FR-72, NFR-03; [F] kod pocztowy jest, jedno pole e-mail zostaje (część „brak kodu” odrzucona) | E02 | tylko repo |

### Otwarte decyzje [OD]

Poza zakresem v1. Nie są wymaganiem produktowym.

| BR | FR / NFR | Epik | Linear |
| --- | --- | --- | --- |
| BR-OD01 | poza v1 | — | tylko repo |
| BR-OD02 | poza v1; v1 zapisuje brak funkcji w FR-53 | — | tylko repo |
| BR-OD03 | poza v1; v1 zapisuje brak ekranu w FR-30 i FR-54 | — | tylko repo |
| BR-OD04 | poza v1 | — | [SEL-193](https://linear.app/sellgenius-dev/issue/SEL-193) |
| BR-OD05 | poza v1 | — | [SEL-194](https://linear.app/sellgenius-dev/issue/SEL-194) |
| BR-OD06 | poza v1 | — | [SEL-195](https://linear.app/sellgenius-dev/issue/SEL-195) |
| BR-OD07 | poza v1 | — | [SEL-196](https://linear.app/sellgenius-dev/issue/SEL-196) |
| BR-OD08 | poza v1 | — | [SEL-197](https://linear.app/sellgenius-dev/issue/SEL-197) |
| BR-OD09 | poza v1; blokuje policzenie OKR-1 | — | [SEL-198](https://linear.app/sellgenius-dev/issue/SEL-198) |
| BR-OD10 | poza v1 | — | tylko repo |
| BR-OD11 | poza v1; to samo issue co BR-OD06 | — | [SEL-195](https://linear.app/sellgenius-dev/issue/SEL-195) |

### Kryteria sukcesu

| ID | FR / NFR | Epik | Linear |
| --- | --- | --- | --- |
| KS-1 | OKR-1 | E01, E02, E03, E04, E05; E06 przyrząd | tylko repo |
| KS-2 | OKR-2 | E03, E04, E06 | tylko repo |
| KS-3 | OKR-3, NFR-06 | E03, E06 | tylko repo |

## Deferred decisions and risks

| ID | Decyzja | Kto | Kiedy |
| --- | --- | --- | --- |
| OQ-1 | Zamknięte 2026-12-13: BR-Z04, BR-Z05 i BR-Z06 obowiązują w v1 | właściciel projektu | decyzja zapisana |
| OQ-2 | Zamknięte 2026-12-13: e-mail i 1. dzień miesiąca tak (BR-Z07); miesiące zaległe bez powiadomień (BR-Z08 odrzucone) | właściciel projektu | decyzja zapisana |
| OQ-3 | Zamknięte 2026-12-13: eksport v1 to .xlsx (BR-Z09) | właściciel projektu | decyzja zapisana |
| OQ-4 | Zamknięte 2026-12-13: placówka ma kod pocztowy; jedno pole e-mail zostaje (BR-Z10) | właściciel projektu | decyzja zapisana |
| OQ-5 | Zamknięte 2026-12-13: data rejestracji, wszystkie placówki, placówka bez konta (BR-Z01, BR-Z02, BR-Z03) | właściciel projektu | decyzja zapisana |
| OQ-6 | Zamknięte 2026-12-13: OKR bez progów liczbowych do czasu listy (BR-OD09) | właściciel projektu | decyzja zapisana |
| OQ-7 | Zamknięte 2026-12-13: E01–E06, start E01, inicjatywa initiative-panel-lpa-v1 | właściciel projektu | decyzja zapisana |
| OQ-8 | Skąd panel bierze stawkę, skoro nie ma jej w repo i nie ma ekranu | architekt, po zgodzie właściciela na architekturę | faza architektury |

[OD] z tabeli zakresu nie są tu powtórzone jako pytania. Zostają poza v1.

| Ryzyko | Co jest zrobione w tym PRD |
| --- | --- |
| Otwarta rejestracja: raport może złożyć osoba bez certyfikatu [F] | Brak blokady konta w v1 jest świadomy. Administrator widzi datę rejestracji [F] (BR-Z01). |
| Klucz raportu, plik, kanał, kod pocztowy | Rozstrzygnięte 2026-12-13 i zapisane jako FR-59–FR-72. |
| Moduł umów ma cel koniec 2026, a 13.12.2026 zostaje mniej niż 3 tygodnie [OD] | Poza v1. Termin nie jest planem tego PRD. |
| Duplikat zlecenia wraca, gdy zlecenie założy administrator [OD] | Poza v1. W v1 zlecenie wpisuje tylko trener [F]. |
| Lista trenerów jest poza repo [OD] | OKR bez progów liczbowych do czasu listy. Decyzja 2026-12-13 (OQ-6). |

Bramy daty wdrożenia v1 w źródłach nie ma. Jedyna data spoza v1 to koniec 2026 przy module umów.

## Pytania do właściciela

Pytania 1–7 są zamknięte. Odpowiedzi właściciela z 2026-12-13 są decyzjami, nie założeniami.

1. **Model raportu.** Tak. BR-Z04, BR-Z05 i BR-Z06 obowiązują w v1. FR-59–FR-63, INV-10, INV-11.
2. **Powiadomienia.** E-mail i przypomnienie 1. dnia miesiąca: tak (BR-Z07, FR-64). Powiadomienia nie obejmują miesięcy zaległych (BR-Z08 odrzucone, FR-65, FR-66).
3. **Eksport.** Tak. Plik v1 to Excel .xlsx (BR-Z09, FR-67).
4. **Pola placówki.** Kod pocztowy jest (dawna część BR-Z10 „brak kodu” odrzucona, FR-68, FR-07). Jedno pole e-mail zostaje (FR-72): dopisanie kodu tej części BR-Z10 nie znosi. Osobnego pytania tu nie ma.
5. **Widok administratora.** Tak. Data rejestracji (BR-Z01), placówki wszystkich trenerów (BR-Z02), placówka nie jest użytkownikiem (BR-Z03). FR-69–FR-71.
6. **Pasma sukcesu.** Tak. OKR bez progów liczbowych do czasu listy trenerów (BR-OD09).
7. **Cięcie i kontener.** Tak. Epiki E01–E06, start od E01, inicjatywa `initiative-panel-lpa-v1`.

Nowych pytań blokujących brak. Poza v1 zostają wcześniejsze [OD] (rola księgowości, edycja przesłanego raportu, zlecenia administratora, integracje, moduł umów, lista trenerów jako dostawa, nie jako próg OKR). OQ-8 (skąd bierze się stawka) czeka na fazę architektury i osobną zgodę.

## Assumptions

Lista [Z] z briefu jest rozstrzygnięta 2026-12-13. Nie ma tu już zdania, które czeka na potwierdzenie, żeby ciąć v1.

Zostają ustalenia spoza briefu, które nie blokują przeglądu:

- NFR-05 (klawiatura na trzech ścieżkach) jako poziom dostępności bez normy spoza źródeł.
- Brak progu czasu przy NFR-06; podłogą jest jedno kliknięcie z KS-3.
- Prefiksy FR i NFR w dokumencie szablonu `prd`, wbrew `forbid_id_prefixes` tego szablonu, bo tak każe śledzalność do Linear.
- OQ-8: miejsce stawki poza repo i poza ekranem administratora. Mechanizmu ten PRD nie wybiera.

## Changelog

2026-12-14, owner. D1 wins: the account is usable only after the trainer confirms the email link. FR-01, UJ-1, the account noun, BR-OD01, and the E01 outcome no longer say the account is usable immediately. `activation_status` still does not wait for an administrator. The OKR Epiki column now matches the Epic Map and the Capabilities Matrix: OKR-1 is E01–E05, and E06 is the matrix instrument; OKR-2 is E03, E04, E06; OKR-3 is E03, E06. The KS rows follow that column. FR-70 stays owned by E02. E06 shows every facility read-only.

2026-12-14, owner. W2: the email link is the first login and opens the company profile. FR-01 and the UJ-1 sentence now say that. A later login is unchanged in FR-02. E06 now depends on E02 for the read-only facility list. FR-70 stays owned by E02.
