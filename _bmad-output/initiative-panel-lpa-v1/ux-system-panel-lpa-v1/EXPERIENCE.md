---
name: Panel LPA v1
status: accepted
accepted: 2026-12-14
sources:
  - ../prd-panel-lpa-v1/prd-panel-lpa-v1.md
  - ../prd-panel-lpa-v1/prd-panel-lpa-v2-delta.md
  - ../prd-panel-lpa-v1/prd-panel-lpa-v3-delta.md
  - ../../brief-panel-lpa/brief-panel-lpa.md
  - ../../discovery/discovery-sesja-01.md
updated: 2026-12-17
ui_design_branch: origin/cursor/ui-design@b2bcb0c
---

# Doświadczenie — Panel LPA v1

Umowa zachowania dla całego panelu v1. Wygląd jest w [`DESIGN.md`](DESIGN.md). Wymagania produktowe są w [PRD](../prd-panel-lpa-v1/prd-panel-lpa-v1.md). Przy konflikcie z makietą wygrywają te dwa pliki. Szczegół pól jednego epiku może później dostać własny `ux-epic`. Ta mapa jest poziomem inicjatywy, bo właściciel zamówił jeden szkic systemu.

Zdania z czasownikiem „shall” są regułami interfejsu. Identyfikatory FR i NFR są wzięte verbatim z PRD.

## Foundation

Panel jest aplikacją w przeglądarce, po polsku, dla dwóch ról: trenera i administratora. Placówka nie ma konta (FR-71). Księgowość nie ma roli (FR-55).

Decyzja właściciela z 2026-12-13: panel trenera jest mobile-first. Trener składa raport na telefonie, łącznie z warsztatami i plikiem. Panel administratora da się użyć na mniejszym ekranie. Jego układ główny zostaje stołem od 1024 px.

Decyzja właściciela z 2026-12-13: konto to e-mail i hasło. Nazwa firmy, NIP i adres są w osobnym profilu. Publiczna rejestracja tworzy tylko trenera. Konto administratora dodaje się ręcznie. Mechanizm tego dodania jest wejściem dla architektury, nie ekranem v1.

Konto trenera otwiera się linkiem z e-maila (FR-01). Rejestracja zawsze kończy się na „Sprawdź skrzynkę”, także gdy adres już istnieje. Ekran pokazuje wpisany adres i da się wysłać link ponownie. Link w ciągu 1 godziny otwiera sesję i profil firmy. Link odzyskania hasła też działa 1 godzinę. Kolejne logowanie prowadzi do domu roli. Rejestracja nie pyta o certyfikat (FR-58). Profil (SCR-04) ma nagłówek „Profil firmy” i przyjmuje zdjęcie, „Imię”, „Nazwisko”, „Telefon”, „E-mail rozliczeniowy” oraz jeden z dwóch wyborów: „Prowadzę działalność gospodarczą i rozliczam się na podstawie faktury” albo „Nie mam działalności gospodarczej, rozliczam się umową zlecenia”. Przy fakturze dochodzą nazwa firmy, NIP i adres (FR-03, FR-73, FR-126). Adres logowania nie jest edytowany na tym ekranie. Zapis pokazuje „Profil zapisany.” Pusty profil firmy nie blokuje raportu. Sam zapis formularza wymaga imienia, nazwiska i wybranego rodzaju rozliczenia. Panel odrzuca PESEL i inne dane wrażliwe (FR-04, NFR-02). Liczba dzieci nie ma imienia ani identyfikatora uczestnika (NFR-01).

Na logowaniu jest „Nie pamiętam hasła”. To decyzja właściciela z 2026-12-13. Przepływ jest w UJ-7.

Raport ma naraz etap, rodzaj i termin (FR-38). Etap to: brak, szkic, złożony. Rodzaj to: z warsztatami albo zerowy. Termin to: w terminie, spóźniony albo zaległy. Termin nie zmienia etapu i nie blokuje złożenia (FR-32).

Jeden trener ma jeden raport na jeden miesiąc (FR-59, FR-60). Warsztat nie przechodzi do innego miesiąca (FR-61). Administrator nie akceptuje raportu, nie odsyła go i nie edytuje go (FR-12, FR-13, FR-45). Administrator nie blokuje konta i nie ustawia stawki (FR-53, FR-54, FR-30).

## Information architecture

Po zalogowaniu obie role dostają jedną powłokę: szyna po lewej, treść po prawej. Szyna zostaje przy zmianie widoku. Treść nie przeładowuje szyny. Szerokość szyny trenera i administratora oraz chrom (Inter, 256 px, ikony, marka „Panel LifePlan Academy”, tło `#fcfcfc`) są jak w implementacji na gałęzi `cursor/ui-design` — decyzja właściciela 2026-12-17: **zostaje jak jest**, bez rollbacku do DESIGN 2026-12-16 (244 px, Poppins, SCR-RAIL-01).

Poniżej `md` (768 px) trener nie widzi szyny bocznej. Cele nawigacyjne otwiera z nagłówka przyciskiem **Menu** — pełnoekranowy panel (`role="dialog"`, `aria-label="Menu"`) z tą samą listą co na desktopie, pełne etykiety po polsku, zamknięcie krzyżykiem („Zamknij menu”) lub Esc (owner 2026-12-17). Dolnej belki nie ma. Nagłówek ma wyszukiwanie pięciu celów szyny (przycisk „Szukaj w panelu…”, skrót Ctrl+K; na wąskim ekranie ikona „Szukaj w panelu”) oraz dzwonek „Powiadomienia”. Stan pusty dzwonka: „Brak nowych powiadomień.” Wyszukiwanie nie pokazuje Profilu, choć mapa słów zawiera `/company`. Wylogowanie jest w menu konta na dole szyny (etykieta „Wyloguj”), a na telefonie w tym samym menu wewnątrz panelu Menu — nie jako osobny przycisk nagłówka. Na karcie placówki (`/facilities/` + id) szyna pokazuje „Wróć do placówek”, „Dane placówki” i „Kontakt” zamiast pięciu hubów. Poniżej 1024 px administrator na wąskim ekranie korzysta ze szyny od `sm` w górę jak w implementacji; stół i panel boczny odczytu raportu są od 1024 px.

### Wejście

| Powierzchnia | Kto | Cel | Epik |
| --- | --- | --- | --- |
| Logowanie | trener, administrator | Wejście do własnej roli. Link „Nie pamiętam hasła” | E01, E06 |
| Rejestracja | osoba bez konta | E-mail i hasło (co najmniej 8 znaków, bez klasy znaku), potem zawsze „Sprawdź skrzynkę” | E01 |
| Nowe hasło | trener | Żądanie linku, ustawienie hasła, link wygasły | E01 |

Rejestracja nie tworzy administratora. Decyzja właściciela z 2026-12-13: konto administratora dodaje się ręcznie. Ta sama brama prowadzi trenera oraz konto z dwiema rolami na miesiące. Sam administrator wchodzi na przegląd. Ekranu „dodaj administratora” w v1 nie ma.

### Trener

Owner decision 2026-12-17 (supersedes 2026-12-16 nav): szyna trenera ma **pięć** celów: **Pulpit**, **Raporty** (`/reports`), **Moje warsztaty** (`/months`), **Placówki**, **Rozliczenia** (`/settlements`). **Profil** (SCR-04) jest w menu konta (`/company`), nie w szynie. **Pulpit** jest domem po zalogowaniu (FR-102). Wylogowanie jest w menu konta na dole szyny, a na telefonie w panelu Menu. Nawigacja na telefonie wyłącznie przez **Menu** (NFR-08).

| Powierzchnia | ID | Po co | Epik | FR (v2 + v3) |
| --- | --- | --- | --- | --- |
| Pulpit | SCR-16 | Rok, KPI, baner fotograficzny, hero miesiąca, „Do uzupełnienia” | E03 | FR-102–FR-105, NFR-08 |
| Raporty | SCR-RAPORTY | Siatka miesięcy obowiązkowych, panel wybranego miesiąca, złożenie / zerowy, edytor (SCR-07) na `/reports` | E03, E04 | FR-33–FR-38, FR-97–FR-100, FR-114, FR-59, NFR-08 |
| Moje warsztaty | SCR-17 | Kalendarz + lista warsztatów w roku; dialog szczegółu; bez siatki miesięcy raportowych | E03, E04 | FR-98–FR-101, FR-114, FR-122, NFR-08 |
| Rozliczenia | SCR-ROZLICZENIA | Tabela własnych pozycji rozliczeniowych z kwotami i stawkami z bazy | E03 | FR-123 |
| Raport miesiąca (edytor) | SCR-07 | Szkic lub odczyt; warsztaty 1..N; sekcje v2; dialog złożenia | E03, E04 | FR-14, FR-81–FR-96, FR-109–FR-111, FR-91–FR-94 |
| Placówki | SCR-05 | Lista własnych placówek z wyszukiwaniem i filtrem województwa | E02 | FR-106–FR-108, NFR-08 |
| Placówka | SCR-06 | Formularz placówki v2; sekcja **Warsztaty w tej placówce** (trener) | E02, E03 | FR-05–FR-08, FR-75–FR-80, FR-57, FR-110, FR-112–FR-116, INV-13 |
| Profil | SCR-04 | Zdjęcie, Imię, Nazwisko, Telefon, E-mail rozliczeniowy, dwa zdania rodzaju rozliczenia; dane firmy przy fakturze | E01 | FR-03, FR-73, FR-126 |
| Dialog złożenia | SCR-21 | Potwierdzenie „Prześlij raport” z checkboxem prawdy | E03 | FR-91–FR-93 |

Trener nie widzi macierzy, eksportu ani placówki innego trenera (FR-10, NFR-04).

**Pulpit (SCR-16).** Panel shall show a year control („Rok”). For the selected year: workshop count (workshops whose report month falls in that year), children sum (sum of children counts on those workshops, not distinct people), facility count (distinct facilities on those workshops; a facility with no workshop in that year is excluded). Panel shall not show any money amount on Pulpit (FR-104). Spike rozszerza Pulpit o: powitanie, bieżącą datę, opcjonalną ilustrację sezonową (bez tekstu w obrazie), kartę podsumowania otwartego miesiąca i skrótową listę nadchodzących warsztatów (link do Moje warsztaty lub SCR-07). „Do uzupełnienia” lists, each with a link to the fix location: missing or draft months link to **Raporty** (wybrany kafel miesiąca); draft field gaps link to SCR-07; incomplete facilities link to SCR-06. Empty list copy: „Brak pozycji do uzupełnienia.” Changing the year updates the three counters; backlog rows from other years may still appear. Ilustracja hero: `next/image`, lekki format (np. WebP), nazwa pliku wg miesiąca kalendarzowego — patrz [`visual-ui-spike-review.md`](../../../docs/engineering/implementation/visual-ui-spike-review.md).

**Raporty (SCR-RAPORTY).** Strona `/reports`. Nagłówek: tytuł **Raporty**, rok. Siatka 12 kafli (2 kolumny przy 390 px, 4 na desktopie) — ta sama semantyka statusów co wcześniejszy „Widok miesięczny” na Moje warsztaty: **Do zaraportowania**, **Szkic**, **Złożony**, **Bez warsztatów**; przyszłe miesiące wyciszone. Panel wybranego miesiąca: lista warsztatów, **+ Dodaj warsztat** (wejście 1), **Prześlij raport miesiąca** (SCR-21), akcja raportu zerowego gdy brak warsztatów. Edytor raportu (SCR-07) otwiera się na tej samej trasie z parametrem `month=YYYY-MM`. Stare wejścia `/months?month=…` przekierowują na `/reports`.

**Moje warsztaty (SCR-17).** Strona `/months` bez siatki miesięcy raportowych. Nagłówek: tytuł **Moje warsztaty**, filtry roku i placówki, **+ Dodaj warsztat** (wejście 2 — patrz niżej). Sekcja **Kalendarz**: miesiąc nawigacji kalendarza, dni z warsztatem wyróżnione; wybór dnia otwiera **dialog szczegółu warsztatu** (termin, placówka, model, uczestnicy, status raportu miesiąca). Cel (W6, owner-approved 2026-12-17): etykiety miesiąca i dni tygodnia po polsku (`pl-PL`), tydzień od poniedziałku. Gałąź `b2bcb0c` jeszcze tego nie robi: komponent kalendarza nie dostaje locale i domyślny chrom ma angielskie „Today” oraz `aria-label="Date"`. Sekcja **Lista**: tabela desktop / karty mobile; status **Szkic** lub **Złożony**; wiersz otwiera ten sam dialog; **Edytuj** w dialogu prowadzi do SCR-07. Pusty rok: „Brak warsztatów w wybranym roku.”

**Terminologia UI.** W panelu **warsztat** oznacza rekord warsztatu w raporcie miesiąca (etykiety wiersza „Warsztat 1”, liczniki „N warsztatów”). Słowo **realizacja** w copy użytkownika jest zarezerwowane wyłącznie dla etykiet modelu: **Realizacja własna nieodpłatna**, **Realizacja własna odpłatna** (obok **Zlecenie KF**).

**Rozliczenia (SCR-ROZLICZENIA).** Strona `/settlements`. Baner i tytuł **Rozliczenia**. Panel shall pokazać karty podsumowania i tabelę własnych pozycji z kwotami oraz kolumną „Ilość × stawka” odczytaną z bazy (FR-123). Pulpit nadal nie pokazuje kwoty pieniężnej (FR-104). Trener nie edytuje pozycji rozliczeniowych w launch.

**Dodawanie warsztatu — dokładnie trzy wejścia (FR-114, FR-117–FR-120).** Wszystkie mają ten sam label **+ Dodaj warsztat** i kończą w SCR-07 z nowym warsztatem (szkic może nie mieć dat od razu — FR-111). **Dialog SCR-22 nie jest montowany w launch** (owner UI 2026-12-17); miesiąc raportu ustala serwer.

1. **Panel wybranego miesiąca na Raporty**: miesiąc znany z kafla → SCR-07 na `/reports`.
2. **Nagłówek Moje warsztaty** lub **nagłówek Raporty** bez wybranego miesiąca: jedno kliknięcie → SCR-07; serwer przypisuje **najnowszy** otwarty nieprzyszły miesiąc obowiązku (FR-117–FR-118). Przy zapisie daty obowiązuje FR-25 (daty w granicach `report_month`, polski komunikat błędu).
3. **Detal placówki (trener)**, sekcja warsztatów: jak (2), pole Placówka wstępnie ustawione (FR-121).

Link **Zobacz wszystkie** z karty placówki (FR-113) otwiera Moje warsztaty z filtrem placówki.

**Reguła (FR-122):** Poza trzema wejściami panel nie pokazuje **+ Dodaj warsztat**.

Zero otwartych miesięcy wyłącza wejścia (2) i (3) ze wspólnym tekstem pomocy (FR-119). Wejście (1) jest aktywne tylko gdy wybrany kafel to otwarty miesiąc. Niekompletna placówka: (3) działa z tekstem pomocy o blokadzie złożenia (FR-115). Administrator nie widzi **+ Dodaj warsztat** na detalu placówki (FR-116).

Kalendarz warsztatów używa locale polskiego (`pl-PL`) dla nazw miesięcy i układu tygodnia.

**Warsztaty w tej placówce (SCR-06, trener).** Bezpośrednio pod tytułem placówki i badge kompletności, **nad** formularzem „Dane placówki”: zwarta karta z nagłówkiem, wyborem roku, licznikiem (np. „3 warsztaty w 2026”), przyciskami **+ Dodaj warsztat** (primary) i **Zobacz wszystkie** (secondary, obok na desktopie, pełna szerokość jeden pod drugim na 390 px) oraz tekstem pomocy przy niekompletnej placówce. Alert brakujących pól zostaje przy formularzu danych. **+ Dodaj warsztat** to wejście 3. Lista placówek bez akcji per wiersz (bez zmian).

**Workshop form (within SCR-07).** Sections: „Termin i placówka” (data od, data do, placówka); „Model i finansowanie” (model, źródło finansowania; „Opis źródła” only when Źródło is Inne; „Numer zlecenia Fundacji” only when model is Zlecenie KF); „Uczestnicy” (liczba grup, liczba godzin z etykietą 45 min, klasy, wiek od–do, liczba dzieci, współprowadzący); „Opis” („Opis zajęć, obserwacje i wnioski” with counter to 2000). Draft gap list names each blocking field (FR-109). Lesson hours required on every model (FR-19).

### Administrator

Szyna administratora (owner 2026-12-17): **Przegląd**, **Macierz**, **Trenerzy**, **Eksport raportów** (`/admin/export`), **Placówki**. Przegląd jest startem i pokazuje **tylko liczby** miesiąca (szkic / złożony / brak). Dwa pliki `.xlsx` całego miesiąca pobiera się jednym kliknięciem (NFR-06) z paska miesiąca na Macierzy i Trenerzy, z listy na **Eksport raportów**, oraz z Menu poleceń; na stronie Eksport raportów treść listy nie duplikuje przycisków paska. Przegląd może nadal oferować skróty eksportu w pasku miesiąca — zostaje jak na gałęzi.

| Powierzchnia | Po co | Epik |
| --- | --- | --- |
| Przegląd miesiąca | Liczby wybranego miesiąca | E04, E06 |
| Eksport raportów | Lista dwóch plików .xlsx za wybrany miesiąc | E06, FR-124 |
| Macierz | Trenerzy na miesiące, status w komórce | E04, E06 |
| Trenerzy | Tabela firm, filtr miesiąca i statusu, podgląd z boku | E06 |
| Odczyt raportu | Treść tylko po złożeniu | E03, E06 |
| Placówki | Wszystkie placówki, tylko odczyt, podgląd z boku | E02, E06 |

Filtr ekranu nie zmienia pliku. Oba pliki .xlsx obejmują cały wybrany miesiąc, w tym raport zerowy i brak (FR-51, FR-52, FR-67).

Kolumny tabeli trenerów da się schować na czas sesji. Zapisany widok nie jest w v1. Domyślne kolumny wracają po nowym wejściu.

Administrator nie ma ekranu stawki, blokady konta, akceptacji ani roli księgowości.

### Czego nie ma w nawigacji

Akceptacja raportu, odesłanie, edycja złożonego, przeniesienie warsztatu, certyfikat, umowa, integracja, ankieta, lista obecności, koszt podróży, konto placówki. To jest poza v1 w PRD.

### Stosy i powroty

Dialog jest jeden. Zamknięcie wraca fokus do przycisku, który go otworzył. Edytor raportu miesiąca (SCR-07) z Raporty wraca do **Raporty** (ten sam rok i kafel). Edytor otwarty z Moje warsztaty wraca do **Moje warsztaty** (ten sam rok i filtry). Odczyt administratora wraca do tej samej komórki macierzy. Formularz placówki wraca do listy placówek.

```mermaid
flowchart TD
  login[Logowanie]
  reg[Rejestracja]
  months[Miesiące trenera]
  report[Raport miesiąca]
  venues[Placówki trenera]
  venue[Formularz placówki]
  profile[Profil firmy]
  matrix[Macierz administratora]
  read[Odczyt złożonego raportu]
  allv[Placówki administratora]
  login --> pulpit[Pulpit]
  login --> matrix
  reg --> check[Sprawdź skrzynkę]
  check -->|ważny link| profile
  check --> login
  pulpit --> raporty[Raporty]
  pulpit --> workshops[Moje warsztaty]
  raporty --> report[Raport miesiąca SCR-07]
  workshops --> report
  workshops --> venues
  pulpit --> venues
  pulpit --> profile
  venues --> venue
  matrix --> read
  matrix --> allv
```

## Voice and tone

Interfejs mówi po polsku, w formie rozkazującej albo orzeczeniem o braku. Bez wykrzykników, bez emoji, bez zdrobnień. Ta sama forma dla trenera i administratora.

| Sytuacja | Tekst |
| --- | --- |
| Zapis szkicu | Zapisz szkic |
| Złożenie | Złóż raport |
| Brak pliku | Brakuje pliku potwierdzenia. |
| Spóźnienie | Raport jest spóźniony. Złożenie jest nadal możliwe. |
| Zaległość | Ten miesiąc jest zaległy. Złóż raport zerowy albo raport z warsztatami. |
| Szkic u administratora | Szkic. Treść jest niewidoczna. |
| Po złożeniu | Raport złożony. Poprawki przyjmuje Fundacja poza panelem. |
| Odmowa | Nie znaleziono. |
| Pusty profil | Profil bez nazwy firmy |

„Nie znaleziono” jest też odpowiedzią, gdy trener trafia w placówkę albo raport innego trenera. Panel nie mówi, że rekord należy do kogoś innego.

Godzina w etykiecie: „Liczba godzin (1 godzina = lekcja 45 minut)”. Dzieci: „Liczba dzieci. Wpisz liczbę. Nie wpisuj imion ani danych dzieci.”

## Component patterns

Komponenty biorą nazwy z warstwy FREE Untitled UI. Mapa jest w [`DESIGN.md` — Components](DESIGN.md#components). Baner błędu nie jest komponentem PRO `alerts`. Menu poleceń jest w v1 i składa się z FREE `modal` oraz `input`, nie z PRO `command-menu`.

| Wzorzec | Reguła |
| --- | --- |
| Chip etapu | Szkic, Złożony albo Brak. Słowo jest zawsze widoczne. |
| Chip rodzaju | Z warsztatami albo Zerowy. Przy braku etapu chip rodzaju nie występuje. |
| Chip terminu | W terminie, Spóźniony albo Zaległy. Spóźniony nie używa koloru błędu. |
| Placówka niekompletna | Chip „Niekompletna” przy nazwie. Zapis placówki jest dozwolony. |
| Lista braków | Na szkicu raportu panel wypisuje brakujące dane po nazwie (FR-56). |
| Plik | Najwyżej jeden plik na warsztat z modelem Realizacja własna nieodpłatna lub odpłatna. Przy zleceniu KF pola pliku nie ma (FR-23). Stany: brak, wgrywanie, wgrany, błąd typu lub rozmiaru. |
| Licencja | Tylko przy modelu Realizacja własna odpłatna (FR-27, FR-29). Tekst tylko do odczytu. Brak przycisku stawki. |
| Eksport | Dwa przyciski drugorzędne. Każdy pobiera jeden plik .xlsx całego wybranego miesiąca (FR-67). |
| Menu wiersza | Akcje tego wiersza bez zmiany widoku. Brak edycji, akceptacji i akcji masowej. |
| Podgląd z boku | Karta firmy albo placówki. Szkic pokazuje tylko status (FR-43). Złożony raport ma odnośnik do odczytu (FR-44). |
| Karta wskaźnika | Jedna liczba miesiąca. Klik otwiera listę tego samego miesiąca. |
| Dialog potwierdzenia | Usunięcie warsztatu; **złożenie raportu** (SCR-21). Wybór miesiąca (SCR-22) **nie jest w launch UI** — miesiąc ustala serwer (FR-117–FR-120, PRD v3). |

IF model to zlecenie KF, THEN panel shall pokazać liczbę godzin. (FR-19)

IF model to zlecenie KF, THEN panel shall pokazać liczbę dzieci. (FR-20)

IF model to Realizacja własna nieodpłatna lub odpłatna, THEN panel shall pokazać liczbę dzieci. (FR-21)

IF model to Realizacja własna nieodpłatna lub odpłatna, THEN panel shall pokazać pole pliku. (FR-22)

IF model to Realizacja własna odpłatna, THEN panel shall pokazać wiersz „Licencja”. (FR-27)

IF kwota licencji nie jest dostępna, THEN panel shall pokazać „Kwota niedostępna”. Panel shall nie blokować złożenia z tego powodu.

Panel shall nie pokazywać stawki. Wartość stawki zostaje poza tym dokumentem (FR-30, FR-54).

## State patterns

Reguły wspólne. Wyjątek ekranu jest przy inwentarzu.

| Stan | Zachowanie |
| --- | --- |
| Pusty | Jedno zdanie i jedna akcja główna. Bez ilustracji. |
| Ładowanie | Szkielet o kształcie docelowej listy albo tabeli. Bez osobnego spinnera na środku. |
| Błąd odczytu | Baner: „Nie udało się wczytać danych.” Przycisk „Spróbuj ponownie”. Poprzednia treść znika. |
| Błąd zapisu | Baner: „Nie udało się zapisać.” Wpisane pola zostają. |
| Walidacja | Błąd przy polu i skrót na górze formularza. Fokus wchodzi w pierwszy błąd. |
| Szkic | Trener widzi pola i listę braków. Administrator widzi tylko chip „Szkic” (FR-43). |
| Złożony | Obie role widzą treść tylko do odczytu. Nie ma edycji (FR-44, FR-45). |
| Uprawnienia | Inna rola albo cudzy rekord: „Nie znaleziono.” Bez danych tego rekordu. |
| Offline | Baner: „Brak połączenia. Zapis nie doszedł.” Panel shall nie oznaczać szkicu jako zapisanego. |
| Fokus | Obrys 2 px. Fokus nie znika po kliknięciu myszą. |

IF pole ma błąd, THEN panel shall powiązać komunikat z tym polem.

IF formularz ma błąd, THEN panel shall powtórzyć skrót nad polami i przenieść fokus do pierwszego błędu.

IF lista braków nie jest pusta, THEN panel shall zostawić „Złóż raport” widoczne i wyłączone.

## Interaction primitives

- Klawiatura przechodzi po polach, przyciskach i komórkach macierzy w kolejności wizualnej (NFR-05).
- Enter w polu tekstowym nie składa raportu.
- Złóż raport i Zapisz szkic są przyciskami, nie zależą od gestu.
- Esc zamyka dialog i nie zapisuje zmiany, której dialog dotyczy.
- Na pasmie wąskim akcja główna trenera ma pełną szerokość i co najmniej 44 px wysokości.
- Pole pliku na telefonie jest na pełną szerokość. Wybór pliku nie wymaga gestu poza przyciskiem.
- Ruch jest krótki: tło wiersza 120 ms, panel boczny 160 ms. Przy `prefers-reduced-motion` oba są natychmiastowe, a szkielet jest statyczny.
- Menu wiersza otwiera przycisk „Akcje” albo klawisz aplikacji. Esc je zamyka i wraca fokus do tego przycisku.
- Podgląd z boku nie zastępuje listy. Zamknięcie zostawia filtr i przewinięcie.
- Panel shall nie przenosić warsztatu gestem na inny miesiąc (FR-61).

### Zapis szkicu i złożenie

IF data warsztatu wypada poza miesiącem raportu, THEN panel shall odrzucić zapis tej daty. (FR-25)

IF realizacja własna nie ma pliku, THEN panel shall zapisać szkic. (FR-62)

IF realizacja własna nie ma pliku, THEN panel shall zablokować złożenie. (FR-63)

Owner decision 2026-12-13: one file per workshop. Allowed types are PDF, JPG, and PNG. The limit is 10 MB.

| Stan pliku | Co widać |
| --- | --- |
| Brak | „Brak pliku” i przycisk „Wybierz plik”. Złożenie jest wyłączone. |
| Wgrywanie | Nazwa pliku i „Wgrywanie…”. Przyciski pliku i „Złóż raport” są wyłączone. |
| Wgrany | Nazwa, „Podgląd” i „Zamień”. Zamiana podmienia jedyny plik. |
| Błąd typu lub rozmiaru | „Dozwolone: PDF, JPG, PNG do 10 MB.” Plik nie zostaje. |

IF plik się wgrywa, THEN panel shall nie pozwolić złożyć raportu.

IF trener wybierze drugi plik, THEN panel shall zastąpić poprzedni. Panel shall nie trzymać dwóch plików.

IF the file type is not PDF, JPG, or PNG, THEN the panel shall reject the file.

IF the file is larger than 10 MB, THEN the panel shall reject the file.

IF warsztat wskazuje niekompletną placówkę, THEN panel shall zablokować złożenie. (FR-09)

IF raport jest spóźniony, THEN panel shall nie blokować złożenia. (FR-32)

IF trener ma już raport tego miesiąca, THEN panel shall otworzyć ten raport. Panel shall nie pokazywać drugiego przycisku „Nowy raport”. (FR-60)

Przycisk „Złóż raport” w stanie wyłączonym zostaje widoczny. Obok jest lista braków. Wyłączony przycisk nie jest jedyną informacją o powodzie.

### Raport zerowy

WHEN miesiąc nie ma warsztatu, panel shall przyjąć raport zerowy. (FR-15)

Panel shall objąć raport zerowy tymi samymi chipami terminu co raport z warsztatami. (FR-16)

IF na raporcie są warsztaty, THEN panel shall ukryć akcję „Brak warsztatów w tym miesiącu”, aż trener usunie warsztaty.

### Placówka

Panel shall uznać komplet przy nazwie, rodzaju, miejscowości, kodzie pocztowym i województwie. (FR-07 v2)

Ulica, powiat, RSPO, strona, osoba kontaktu, stanowisko, telefon, e-mail i notatka są opcjonalne (FR-57). Jedna osoba kontaktu, jedno stanowisko, jeden telefon, jeden e-mail (FR-80, NFR-03). Powiat zależy od wybranego województwa; bez województwa brak wyboru powiatu (FR-76).

IF brakuje któregoś z pięciu pól kompletu, THEN panel shall oznaczyć placówkę chipem „Niekompletna”. (FR-08)

Badge „Niekompletna” na **liście trenera** (FR-108). Lista administratora używa tych samych filtrów tekstu i województwa; badge na liście admina nie jest wymagany w tym delcie (tylko trener).

Lista placówek (trener i admin): wyszukiwanie tekstowe po nazwie lub miejscowości (bez wymogu dopasowania w notatce); filtr jednego województwa lub wszystkie; brak wyników: „Nic nie pasuje.” i „Wyczyść filtr” (FR-106, FR-107).

Panel shall pozwolić zapisać placówkę niekompletną. Blokada dotyczy złożenia raportu, nie zapisu placówki.

### Macierz i eksport

Panel shall pokazać administratorowi tabelę trenerzy na miesiące. (FR-41)

Panel shall wstawić w komórkę status raportu: etap, rodzaj i termin, o ile raport istnieje. (FR-42, FR-38)

Panel shall pokazać datę rejestracji trenera przy wierszu. (FR-69)

IF komórka ma etap Szkic albo Brak, THEN panel shall nie dawać odnośnika do treści. (FR-43)

IF komórka ma etap Złożony, THEN panel shall dać odnośnik „Otwórz”. (FR-44)

Eksport: administrator wybiera jeden miesiąc. Potem jeden klik pobiera jeden plik.

| Plik | Wiersz | Kolumny |
| --- | --- | --- |
| Lista warsztatów | jeden warsztat | trener, placówka, daty, model, liczba dzieci, godziny, opłata (FR-47) |
| Zestawienie trenerów | jeden trener | suma godzin zlecenia KF, suma dzieci i licencja modelu odpłatnego, suma dzieci realizacji nieodpłatnej, status (FR-49, FR-50, FR-51, FR-52) |

Na gałęzi `b2bcb0c` trener w eksporcie to nadal nazwa firmy, a pusty profil daje „Profil bez nazwy firmy”. Po W3 (owner-approved 2026-12-17) umowa zlecenia pokazuje imię i nazwisko. Gdy oba są puste, tekst to „Profil bez danych rozliczeniowych”. Faktura bez nazwy firmy zostaje przy „Profil bez nazwy firmy”. Story 17 wdraża tę zmianę.

Panel shall dodać wiersz trenera z raportem zerowym. (FR-51)

Panel shall dodać wiersz trenera bez raportu. (FR-52)

IF warsztat nie jest zleceniem KF, THEN panel shall zostawić godziny puste w eksporcie.

IF miesiąc eksportu nie jest wybrany, THEN panel shall wyłączyć oba przyciski pobrania.

IF plik się nie utworzy, THEN panel shall pokazać „Nie udało się pobrać pliku.”

IF plik się nie utworzy, THEN panel shall zostawić wybrany miesiąc.

## Accessibility floor

Cel tego szkicu to WCAG 2.2 poziom AA. PRD wymaga klawiatury na rejestracji, złożeniu raportu i odczycie macierzy (NFR-05) i nie nazywa normy. Ten cel jest szerszy niż NFR-05 i obowiązuje w szkicu na polecenie fazy UX.

| Reguła | Próg |
| --- | --- |
| Tekst | Kontrast co najmniej 4,5:1 wobec własnego tła |
| Obrys pola i fokusu | Kontrast co najmniej 3:1 wobec `{colors.canvas}` |
| Cel | Co najmniej 24 na 24 px. Akcja główna na wąskim pasmie: wysokość 44 px |
| Status | Słowo plus kolor. Sam kolor nie niesie statusu |
| Język strony | `pl` |
| Ruch | Skrót ruchu przy `prefers-reduced-motion` |
| Formularz | Każde pole ma etykietę. Błąd jest powiązany z polem |
| Dialog | Fokus wchodzi do dialogu i z niego wraca |

Panel shall umożliwić klawiaturą rejestrację, złożenie raportu i odczyt macierzy. (NFR-05)

Panel shall allow keyboard use on Pulpit, Raporty, Moje warsztaty (calendar, list, workshop detail dialog), both facility lists, facility detail warsztaty section, the submit dialog, and the month-picker dialog (year control, filters, row links, dialog controls). (NFR-08)

## Key flows

### UJ-1 — Konto gotowe do pracy

Bohater: trener bez konta. Epik: E01. Wymagania: FR-01, FR-02, FR-03, FR-04, FR-58, NFR-02, NFR-05, NFR-07.

1. Trener otwiera rejestrację i podaje e-mail oraz hasło. Hasło ma co najmniej 8 znaków. Etykieta mówi o tym przed wpisem. Certyfikatu nie ma. Decyzja właściciela z 2026-12-13: e-mail i hasło są jedynymi polami konta.
2. Panel zawsze pokazuje „Sprawdź skrzynkę”, także gdy adres już istnieje. Ekran pokazuje wpisany adres, wysłanie linku ponownie i „Użyj innego adresu”. Profil firmy jest jeszcze zamknięty.
3. Trener otwiera link w ciągu 1 godziny. Panel wymienia kod, otwiera sesję i przechodzi na profil firmy. To jest pierwsze logowanie. Zużyty albo wygasły link otwiera logowanie z „Wyślij nowy link”.
4. Trener może zostawić profil pusty. Zapis częściowy jest dozwolony. Pusty profil nie blokuje raportu.
5. Trener zapisuje profil albo przechodzi do miesięcy.

Punkt kulminacyjny: link otwiera sesję i profil firmy, a profil ma tylko dane firmy.

Porażka: pole jest puste, hasło ma mniej niż 8 znaków albo link nie działa. Panel nie mówi, że e-mail jest zajęty. Logowanie przed potwierdzeniem pokazuje ten sam komunikat co zła para. Profil nie otwiera się przed linkiem.

### UJ-2 — Miesiąc z warsztatami

Bohater: trener z kontem. Epiki: E02, E03, E04. Wymagania: FR-05–FR-11, FR-14, FR-17–FR-30, FR-56, FR-59–FR-63, FR-68, FR-72, NFR-01, NFR-03.

1. Trener otwiera miesiąc z listy. Panel otwiera jedyny raport tego miesiąca albo pusty szkic.
2. Trener wybiera placówkę z własnej listy. Obcej placówki na liście nie ma.
3. Trener wybiera jeden z trzech modeli i wpisuje liczby oraz daty wewnątrz miesiąca.
4. Przy realizacji własnej trener może zapisać szkic bez pliku. Złożenie czeka na plik i na kompletną placówkę.
5. Przy modelu odpłatnym wiersz licencji pokazuje kwotę albo „Kwota niedostępna”.
6. Trener klika „Złóż raport”.

Punkt kulminacyjny: etap zmienia się na Złożony. Treść staje się tylko do odczytu.

Porażka: lista braków zostaje na szkicu. Etap się nie zmienia. Spóźnienie nie jest porażką.

```mermaid
flowchart TD
  draft[Szkic raportu]
  model{Model warsztatu}
  kf[Godziny i dzieci]
  free[Dzieci i plik]
  paid[Dzieci plik i licencja]
  gaps[Lista braków]
  send[Złożony]
  draft --> model
  model -->|Zlecenie KF| kf
  model -->|Realizacja własna nieodpłatna| free
  model -->|Realizacja własna odpłatna| paid
  kf --> gaps
  free --> gaps
  paid --> gaps
  gaps -->|Braki zamknięte| send
  gaps -->|Zostaje szkic| draft
```

### UJ-3 — Miesiąc bez warsztatów

Bohater: trener. Epik: E03, E04. Wymagania: FR-15, FR-16, FR-31, FR-32.

1. Trener otwiera miesiąc bez warsztatów.
2. Trener klika „Brak warsztatów w tym miesiącu”.
3. Panel ustawia rodzaj Zerowy i pozwala złożyć raport.
4. Chip terminu jest ten sam co przy raporcie z warsztatami.

Punkt kulminacyjny: złożony raport zerowy.

Porażka: na raporcie zostały warsztaty. Akcja zerowa jest ukryta, aż trener je usunie.

### UJ-4 — Miesiące 2026 przed rejestracją

Bohater: trener zarejestrowany w 2026. Epik: E04, E03. Wymagania: FR-33–FR-37.

1. Lista miesięcy zaczyna się w styczniu 2026, gdy rejestracja jest w 2026.
2. Miesiące przed miesiącem rejestracji mają chip Zaległy.
3. Miesiąc rejestracji ma zwykły obowiązek, nie chip Zaległy.
4. Trener składa za każdy zaległy miesiąc raport zerowy albo raport z warsztatami.
5. Trener zarejestrowany w 2027 nie widzi miesięcy 2026.

Punkt kulminacyjny: każdy zaległy miesiąc ma etap Złożony.

Porażka: trener pomija miesiąc. Komórka zostaje Brak. Panel nie blokuje innych miesięcy.

### UJ-5 — Miesiąc po stronie Fundacji

Bohater: administrator. Epiki: E06, E02, E03, E04. Wymagania: FR-41–FR-52, FR-67, FR-69, FR-70, NFR-06.

1. Administrator otwiera przegląd miesiąca i widzi liczby tego miesiąca. Karta prowadzi do macierzy albo do tabeli trenerów z tym samym miesiącem.
2. Na macierzy widzi datę rejestracji oraz statusy.
3. Komórka szkicu nie otwiera treści. Komórka złożona otwiera odczyt.
4. Administrator wybiera miesiąc i klika jeden z dwóch przycisków .xlsx. Plik obejmuje cały miesiąc, nie sam filtr tabeli.
5. Zestawienie ma wiersz zerowy i wiersz braku.

Punkt kulminacyjny: plik .xlsx schodzi po jednym kliknięciu.

Porażka: pobranie się nie udaje. Miesiąc zostaje wybrany. Treść szkicu nadal jest niewidoczna.

### UJ-6 — Przypomnienie i spóźnienie

Bohater: trener, wiadomość e-mail. Epik: E05, E04. Wymagania: FR-39, FR-40, FR-64, FR-65, FR-66.

Decyzja właściciela z 2026-12-13, opcja A: e-mail z 1. dnia miesiąca przypomina o raporcie za poprzedni miesiąc. Termin jest do 5. dnia bieżącego miesiąca. Przykład: e-mail 1 marca mówi o raporcie za luty i o terminie 5 marca.

1. W 1. dniu miesiąca panel wysyła jedno przypomnienie o raporcie miesiąca poprzedniego, jeśli ten miesiąc jest obowiązkiem i nie jest zaległy.
2. Gdy raport staje się spóźniony i nie jest zaległy, panel wysyła jeden sygnał spóźnienia.
3. Miesiąc zaległy nie dostaje żadnej z tych dwóch wiadomości.
4. Obie wiadomości prowadzą do jednego miesiąca tego trenera. Nie zawierają danych innych trenerów ani stawki.

Punkt kulminacyjny: trener otwiera właściwy miesiąc z listu.

Porażka: wysyłka się nie udaje. Panel nie oznacza raportu jako przypomnianego. W panelu termin i tak widać na liście miesięcy.

Przykład zaległości: trener zarejestrowany w kwietniu 2026 nie dostaje 1 kwietnia listu za marzec, bo marzec jest zaległy (FR-65).

### UJ-7 — Nie pamiętam hasła

Bohater: trener, który nie wchodzi na konto. Epik: E01. Decyzja właściciela z 2026-12-13. Poza FR rejestracji. Link odzyskania działa 1 godzinę. Nowe hasło ma co najmniej 8 znaków, bez klasy znaku. Etykieta mówi o tym przed wpisem. UX wymaga czterech stanów.

1. Na logowaniu trener klika „Nie pamiętam hasła”.
2. Podaje e-mail i wysyła żądanie.
3. Panel pokazuje: „Jeśli konto istnieje, wysłaliśmy link do ustawienia hasła.” To samo zdanie, gdy konta nie ma.
4. Wiadomość MSG-03 ma jednorazowy link do ekranu nowego hasła.
5. Trener wpisuje nowe hasło i powtórzenie. Panel otwiera dom roli: miesiące dla trenera i dla dwóch ról, przegląd dla samego administratora.
6. Gdy link jest wygasły albo błędny, panel pokazuje ten stan i drogę do nowego żądania.

Punkt kulminacyjny: trener ma nowe hasło i widzi dom swojej roli.

Porażka: hasła się różnią, hasło ma mniej niż 8 znaków albo link wygasł. Stare hasło zostaje, dopóki nowe nie zostanie zapisane.

## Screen inventory

Stany: pusty, ładowanie, błąd, walidacja, szkic, złożony, uprawnienia. „—” znaczy, że stan nie dotyczy ekranu.

| ID | Ekran | Rola | Epik | FR / NFR | Pusty | Ładowanie | Błąd | Walidacja | Szkic | Złożony | Uprawnienia |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| SCR-01 | Logowanie | obie | E01, E06 | FR-02, NFR-07 | — | szkielet bramy | baner zapisu | pola puste lub zła para; to samo zdanie przed potwierdzeniem | — | — | jedna rola: jej dom; dwie role: miesiące; link do SCR-11 |
| SCR-02 | Rejestracja | trener | E01 | FR-01, FR-58, NFR-05 | — | — | wysyłka linku nie doszła | puste pola; hasło krótsze niż 8 znaków | — | — | tylko trener; e-mail i hasło; zawsze „Sprawdź skrzynkę”; brak „e-mail zajęty” |
| SCR-11 | Żądanie linku | trener | E01 | decyzja 2026-12-13 | pole e-mail | — | baner wysyłki | pusty e-mail | — | — | ten sam komunikat, gdy konta nie ma |
| SCR-12 | Nowe hasło | trener | E01 | decyzja 2026-12-13 | dwa pola hasła; etykieta „co najmniej 8 znaków” przed wpisem | — | link zły: SCR-13 | hasła różne albo krótsze niż 8 znaków | — | — | po zapisie: dom roli |
| SCR-13 | Link wygasły | trener | E01 | decyzja 2026-12-13 | zdanie i droga do SCR-11 | — | — | — | — | — | nie ujawnia, czy konto jest |
| SCR-03 | ~~Miesiące~~ | — | — | — | *(zastąpione)* | — | — | — | — | — | Siatka miesięcy w SCR-RAPORTY |
| SCR-RAPORTY | Raporty | trener | E03, E04 | FR-33–FR-38, FR-97–FR-100, FR-59, NFR-08 | kafel: obowiązki; panel: brak warsztatów | szkielet kafli | baner odczytu | — | kafel Szkic / Do zaraportowania | kafel Złożony / Bez warsztatów | `/reports`; spike UI = referencja |
| SCR-04 | Profil firmy | trener | E01 | FR-03, FR-04, FR-73, FR-126, NFR-02 | zdjęcie, imię, nazwisko, telefon, e-mail rozliczeniowy, rodzaj rozliczenia; firma tylko przy fakturze | szkielet pól | baner zapisu | brak imienia, nazwiska albo rodzaju; NIP nie ma 10 cyfr | zapisany profil da się zmienić | — | tylko własne; sukces „Profil zapisany.” |
| SCR-05 | Lista placówek | trener | E02 | FR-10, FR-08, FR-106–FR-108, NFR-08 | „Nie masz placówek.” i „Dodaj placówkę” | szkielet wierszy | baner odczytu | filtr bez wyników | chip Niekompletna | — | tylko własne |
| SCR-06 | Placówka | trener | E02 | FR-05–FR-08, FR-57, FR-68, FR-72, NFR-03 | pusta, akcja Zapisz | szkielet pól | baner zapisu | brak kompletu oznacza, nie kasuje zapisu | chip po zapisie braków | — | cudza: Nie znaleziono |
| SCR-07 | Raport miesiąca | trener | E03, E04 | FR-11, FR-14–FR-32, FR-56, FR-60–FR-63, NFR-01, NFR-05 | „Dodaj warsztat” i akcja zerowa | szkielet sekcji | baner zapisu | lista braków, złóż wyłączone | edycja | tylko odczyt | tylko własny |
| SCR-08 | Macierz | administrator | E04, E06 | FR-41–FR-43, FR-46–FR-52, FR-67, FR-69, NFR-05, NFR-06 | „Brak trenerów.” | szkielet tabeli | baner odczytu i osobno błąd pliku | miesiąc eksportu wymagany | komórka bez odnośnika | odnośnik Otwórz | trener: Nie znaleziono |
| SCR-14 | Przegląd miesiąca | administrator | E04, E06 | FR-46–FR-52, FR-67, NFR-06 | „Brak danych tego miesiąca.” i dwa eksporty nadal widoczne | szkielet kart | baner odczytu i osobno błąd pliku | miesiąc wymagany | karta szkiców bez treści | karta złożonych prowadzi do listy | trener: Nie znaleziono |
| SCR-15 | Trenerzy | administrator | E06 | FR-41, FR-42, FR-43, FR-44, FR-69 | „Brak trenerów.” | szkielet wierszy | baner odczytu | filtr bez wyników: „Nic nie pasuje.” i „Wyczyść filtr” | wiersz bez odnośnika treści | podgląd i odnośnik odczytu | trener: Nie znaleziono |
| SCR-09 | Odczyt raportu | administrator | E03, E06 | FR-44, FR-45, INV-7 | — | szkielet treści | baner odczytu | — | nie istnieje: zostaje macierz | treść tylko do odczytu | trener nie wchodzi w cudzy |
| SCR-10 | Placówki wszystkich | administrator | E02, E06 | FR-70, FR-10, FR-106, FR-107 | „Brak placówek.” | szkielet wierszy | baner odczytu | filtr bez wyników | — | — | trener nie widzi tej listy |
| SCR-16 | Pulpit | trener | E03 | FR-102–FR-105, NFR-08 | liczniki zerowe; hero opcjonalny | szkielet KPI, hero, listy | baner odczytu | — | linki do Raporty / edytora | — | spike UI = referencja |
| SCR-17 | Moje warsztaty | trener | E03, E04 | FR-98–FR-101, NFR-08 | kalendarz: brak dat; lista: „Brak warsztatów w wybranym roku.” | szkielet kalendarza / tabeli | baner odczytu | — | dialog szczegółu | — | tylko własne |
| SCR-21 | Dialog Prześlij raport | trener | E03 | FR-91–FR-93 | — | — | błąd złożenia w banerze pod dialogiem | checkbox wymagany | — | — | — |
| SCR-22 | Dialog Za który miesiąc? (referencja) | trener | E03 | FR-117–FR-120 | — | — | — | **nie montowany w launch** | serwer wybiera miesiąc | — | mockup HTML only |

SCR-07 po złożeniu nie ma pól edycji, przycisku Zapisz szkic ani Złóż raport. Zostaje zdanie „Raport złożony. Poprawki przyjmuje Fundacja poza panelem.” Przycisk „Złóż raport” otwiera SCR-21; złożenie nie wymaga osobnego checkboxu na stronie raportu poza dialogiem.

SCR-06 (v2 mockup `placowka-v2.html`): karta **Warsztaty w tej placówce** pod tytułem (FR-112–FR-115); potem formularz: nazwa, rodzaj (słownik 10 wartości), miejscowość, kod pocztowy, ulica, województwo, powiat, RSPO, strona, notatka; sekcja **Kontakt**. Komplet: nazwa, rodzaj, miejscowość, kod pocztowy, województwo (FR-07).

SCR-04 (v3): nagłówek „Profil firmy”; etykiety „Imię”, „Nazwisko”, „Telefon”, „E-mail rozliczeniowy” i dwa długie zdania rodzaju rozliczenia jak w gałęzi. Pola firmy przy fakturze. Makieta v1 HTML jest nieaktualna — referencja wizualna: gałąź `cursor/ui-design` (`b2bcb0c`).

## Messages

| ID | Kiedy | Treść | FR |
| --- | --- | --- | --- |
| MSG-01 | 1. dzień miesiąca, raport poprzedniego miesiąca nie jest zaległy | „Raport za {poprzedni miesiąc}. Termin: 5 {bieżący miesiąc}.” i odnośnik. Przykład: 1 marca, luty, termin 5 marca | FR-39, FR-64, FR-65 |
| MSG-02 | Raport jest spóźniony i nie jest zaległy, jeden raz | „Raport za {miesiąc} jest spóźniony. Złożenie jest nadal możliwe.” i odnośnik | FR-40, FR-66 |
| MSG-03 | Żądanie nowego hasła | Jednorazowy link do SCR-12. Bez hasła w treści | decyzja 2026-12-13 |

Panel shall nie wysyłać MSG-01 ani MSG-02 za miesiąc zaległy.

### Command menu

Owner decision 2026-12-13: the admin command menu is in v1. It is admin-only and appears from 1024 px. It is built from Untitled UI FREE `modal` and `input`, plus a list. It does not use the PRO `command-menu` component.

The menu searches existing views and runs existing exports: month overview, matrix, trainers, venues, and the two .xlsx files for the selected month. It has no “add trainer” and no “block account”.

Ctrl+K or Cmd+K opens it. A sidebar button does the same. The dialog is `role="dialog"` and `aria-modal="true"`, named by its heading. Focus moves to the search field and stays inside the dialog. Arrow keys move the active `option`. Enter runs it. Esc closes the dialog and returns focus to the button that opened it. With `prefers-reduced-motion`, the dialog appears without motion.

IF the query matches nothing, THEN the panel shall show „Nic nie pasuje.”

The trainer never sees this menu. NFR-05 still covers forms and buttons without this shortcut.

WHEN jest 1. dzień miesiąca, panel shall przypomnieć o raporcie miesiąca poprzedniego. (FR-64, decyzja 2026-12-13)

Wiadomość nie zawiera stawki, PESEL, danych dzieci ani raportu innego trenera.

## Open UX questions

Items below are not silent product choices. Binding FR sentences and owner decisions stay as in [prd-panel-lpa-v2-delta.md](../prd-panel-lpa-v1/prd-panel-lpa-v2-delta.md). UX documents behaviour; it does not invent rules.

| ID | Question | UX stance until resolved |
| --- | --- | --- |
| OQ-D1 | Final truth-checkbox wording (Foundation approval). | Launch uses PRD placeholder in dialog SCR-21. Mark mockups with „placeholder · OQ-D1”. |
| OQ-D2 | Character caps for „Opis źródła” (Inne) and course text if owner changes FR numbers. | Counter and labels follow FR-82 and FR-90 (200 / 2000). |
| OQ-D3 | Age bounds if owner changes FR numbers. | Fields „Wiek od” / „Wiek do” with 1–99 in mocks. |
| OQ-D5 | County dataset. | Dependent select and empty state when voivodeship clears county; no sample county names in public mocks beyond „Najpierw wybierz województwo”. |
| OQ-D7 | Admin overview counters unchanged. | No v2 mockup changes to SCR-14. |
| UX-F1 | Trainer nav: five rail items + Profil in account menu; **Rozliczenia** replaces rail Profil (owner `cursor/ui-design`). | Resolved 2026-12-17 in PRD v3 delta and this file. |
| UX-F2 | Administrator facility list: show „Niekompletna” badge or completeness column? | FR-108 requires badge on **trainer** list only; admin mockup shows filters without mandating badge (read-only preview unchanged). |

## Changelog

2026-12-17, Sally, integration tip `3e7547f`. DESIGN.md and this file match the four owner commits above `d170587`. Still open, and assigned to E09 rather than dropped: facility dialog has no accessible dialog title; list trash is silent on failure; facility archive has no confirmation; the phone Menu drops „Mój raport” / „Administracja” and the account identity that the desktop account menu shows; admin screens, the „Eksport” command-menu entry, the 32 px shared pill, breadcrumbs, auth-gate links on check-mail, signup, and forgot-password, and the unused `panel-rail-header.tsx` stub remain behind `b2bcb0c`. Flags `SHOW_MOJE_WARSZTATY_CALENDAR` and `SHOW_ADD_WORKSHOP_HEADER_BUTTON` stay false. W1–W7 stay. This note is not an epic sign-off. Detail: `ux-validation-integration-2026-12-17.md`.

2026-12-17, owner, after the hub landed on `integration/panel-v1`. A list row opens a detail dialog (Moje warsztaty, Raporty month rows, the month page, Placówki). Edytuj on a workshop opens that workshop’s form, with Usuń warsztat, and returns to the list the trainer came from. A trash control on a draft workshop or a facility row removes it without opening the dialog; a submitted workshop has no trash; Placówki archives; Rozliczenia has no trash. Saving a facility returns to the facility list. A new workshop from a known month starts with that month as the date range. The blocked-submit list is grouped by workshop. On a phone, Profil is a Menu row and closes the sheet. Detail dialogs use the hub chrome in DESIGN.md. The Moje warsztaty calendar stays hidden until the owner shows it.

2026-12-17, Sally validation against `cursor/ui-design` at `b2bcb0c`. Docs now use the branch labels, the Menu breakpoint `md`, search without Profil, logout inside the account menu, and the facility-record rail. W6 (calendar `pl-PL`, week from Monday) and W3 export names stay as approved targets; the branch does not implement them yet. Audit R-1–R-9 stay unplanned.

2026-12-17, owner / correct-course docs. Gałąź `cursor/ui-design` jest źródłem nawigacji, chromu i hubów fotograficznych: Menu na mobile, Rozliczenia, admin Eksport raportów, profil rozszerzony, brak SCR-22 w UI. Audyt `ux-audit-branding-ui-2026-12-17.md` — rekomendacje R-1–R-9 **nie są planowane** bez nowej decyzji właściciela.

2026-12-16, Sally/Winston (spike review, docs). IA split: **Raporty** `/reports` (siatka miesięcy + SCR-07), **Moje warsztaty** `/months` (kalendarz + lista + dialog). Pulpit rozszerzony (hero, sidebar). Spike `cursor/visual-ui` = referencja wizualna.

2026-12-16, owner visual. Karta warsztatów na górze detalu placówki (nad Dane placówki); pill „Dalej” w SCR-22.

2026-12-16 04:22, owner. Terminologia: warsztat = rekord; „realizacja” tylko w nazwach modelu. Trzy wejścia „+ Dodaj warsztat” (FR-114, FR-122). Zakładka Lista warsztatów; sekcja Warsztaty w tej placówce.

2026-12-16 04:19, owner. SCR-22 month-picker; warsztaty na placówce; FR-112–FR-121. Mockupy: `wybor-miesiaca-dialog.html`, `raport-szkic-v2-nowa-z-placowki.html`.

2026-12-16 04:08, owner. Nav merge: cztery cele (Pulpit, Moje warsztaty, Placówki, Profil). SCR-17 = siatka miesięcy + lista warsztatów; SCR-03 wchłonięte.

2026-12-16, owner. PRD v2 delta UX: SCR-16/17/21, facility and workshop form v2, submit dialog with truth checkbox, facility list filters. Mockups v2; SCR-RAIL-01 updated.

2026-12-14, owner. D1 wins. UJ-1 is now: register, „Sprawdź skrzynkę” with a resend, the email link, first login, then the company profile. The account is not usable before that link.

2026-12-14, owner. S1: SCR-02 drops „e-mail zajęty”. Signup always ends on „Sprawdź skrzynkę”, including a registered address. Login before confirmation uses the same sentence as a wrong password. S2: a new password is at least 8 characters, with no character class, and the label says so before typing. W2: the confirmation link starts the session and opens the company profile. Later logins, including after password reset, open the role home. A blank profile stays allowed.

2026-12-14, owner. Supersedes the 24-hour confirmation lifetime. The confirmation link and the recovery link each last 1 hour. A spent or expired confirmation link opens login with „Wyślij nowy link”.
