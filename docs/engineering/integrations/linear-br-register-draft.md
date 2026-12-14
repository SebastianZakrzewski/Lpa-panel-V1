---
title: Szkic rejestru wymagań biznesowych (BR) — integracja Linear
status: archiwum-historyczne
updated: 2026-12-14
sources_readonly:
  - _bmad-output/discovery/discovery-sesja-01.md
  - _bmad-output/brief-panel-lpa/brief-panel-lpa.md
linear: nie-rejestrowac-w-tym-etapie
---

# Szkic rejestru wymagań biznesowych (BR)

> **Dokument historyczny (2026-12-14).** Ten szkic wspierał początkową ekstrakcję BR z discovery i brief. **Źródłem prawdy dla markerów [F]/[Z]/[OD] i mapowania na issue Linear jest tabela trace w PRD:** [`prd-panel-lpa-v1.md` → Traceability](../../../_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v1.md#traceability). Przy synchronizacji etykiet `LPA-Status` (w tym `poza-v1` zamiast dawnej `otwarta-decyzja`) stosuj [`linear-policy.md`](./linear-policy.md), nie ten plik.

**Status (archiwum):** pierwotny draft do przeglądu właściciela. Identyfikatory `BR-NNN` pozostają pomocniczą konwencją; rejestr operacyjny utrzymuj według PRD trace.

**Zakres ekstrakcji:** wyłącznie jawne stwierdzenia w discovery i brief (bez wymyślania). Duplikaty między plikami scalone do jednego wpisu ze wskazaniem obu źródeł, gdy treść jest taka sama.

**Legenda kolumny „Linear”:** `tak` — proponowany issue operacyjny; `nie` — wystarczy śledzenie w repo (kontekst, kryterium zbiorcze, powtórzenie w szerszym BR).

---

## (a) Wymagania zatwierdzone [F] — kandydaci do rejestru w Linear

| ID | Tytuł | Opis | Cel / uzasadnienie biznesowe | Oczekiwany efekt | Interesariusz (rola) | Marker | Źródło | Proponowane etykiety | Linear |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| BR-001 | Zastąpienie ręcznego pilnowania raportów | Fundacja dziś ręcznie administruje współpracę z trenerami i pilnuje warsztatów, potwierdzeń, raportów i rozliczeń. | Uciążliwość operacyjna i ryzyko opóźnień. | System przejmuje pilnowanie **kompletności i terminów** raportowania trenerów. | administrator panelu | [F] | `discovery-sesja-01.md` §1 Problem; `brief-panel-lpa.md` §Problem | `LPA-Typ:wymaganie-biznesowe`, `LPA-Status:fakt`, `LPA-Faza:discovery` | tak |
| BR-002 | Dane do rozliczeń z panelu | Teza produktowa: panel ma dostarczać Fundacji materiał do rozliczeń, nie tylko kolekcjonować formularze. | Skrócenie ścieżki od raportu do rozliczenia. | Gotowe **zestawienia** do rozliczeń bez ręcznego składania z maili. | administrator panelu | [F] | jak BR-001 | jak BR-001 | tak |
| BR-003 | Rejestracja i logowanie trenerów | Funkcja priorytetowa klienta: trener zakłada konto i loguje się do panelu. | Wejście do ekosystemu raportowego. | Każdy trener może samodzielnie utworzyć konto i korzystać z panelu. | trener | [F] | `discovery-sesja-01.md` §3 pkt 1; `brief-panel-lpa.md` §Zakres pkt 1 | jak BR-001 | tak |
| BR-004 | Profil — wyłącznie dane firmowe | Profil trenera na start: nazwa firmy, NIP, adres (dane do faktur). | Rozliczenia B2B / zlecenie wymagają identyfikacji podmiotu bez nadmiaru danych w panelu. | Trener uzupełnia minimalny zestaw danych firmowych w panelu. | trener | [F] | `discovery-sesja-01.md` §5 Trener; `brief-panel-lpa.md` §Rozwiązanie Konto | jak BR-001 | tak |
| BR-005 | Brak danych wrażliwych trenera w panelu | Trener nie podaje w panelu PESEL ani innych danych wrażliwych (na chwilę obecną); ewentualne dane do umowy zlecenia zbiera Fundacja poza panelem. | RODO i uproszczenie v1. | Panel nie przechowuje danych wrażliwych trenera; przy zleceniu KF ewidencjonuje **godziny i dzieci**. | trener, administrator panelu | [F] | `discovery-sesja-01.md` §5, §9, §12; `brief-panel-lpa.md` §Rozwiązanie, §Co wyróżnia | jak BR-001 | tak |
| BR-006 | Rejestracja otwarta, konto aktywne od razu | Rejestracja otwarta dla każdego; konto **aktywne automatycznie** po rejestracji. | Szybkie wdrożenie trenerów bez kolejki akceptacji w v1. | Trener po rejestracji może od razu pracować w panelu. | trener | [F] | `discovery-sesja-01.md` §5; `brief-panel-lpa.md` §Rozwiązanie Konto | jak BR-001 | tak |
| BR-007 | Placówki z danymi kontaktowymi | Trener dodaje placówki: nazwa, rodzaj (szkoła/placówka edukacyjna **lub** organizacja/klub), miejscowość, ulica i numer, osoba kontaktowa i telefon, e-mail, notatka. | Ewidencja miejsc prowadzenia warsztatów i kontaktów. | Kompletna (wg reguł) baza placówek per trener. | trener | [F] | `discovery-sesja-01.md` §3 pkt 3, §5 Placówka; `brief-panel-lpa.md` §Zakres pkt 3 | jak BR-001 | tak |
| BR-008 | Pola obowiązkowe placówki | Obowiązkowe: nazwa, rodzaj, miejscowość oraz co najmniej jeden kontakt (telefon **lub** e-mail). | Walidacja minimalnych danych do raportu. | System wymusza minimum danych przy zapisie placówki. | trener | [F] | `discovery-sesja-01.md` §5 Placówka; `brief-panel-lpa.md` §Rozwiązanie Placówka | jak BR-001 | nie |
| BR-009 | Niekompletna placówka blokuje przesłanie raportu | Placówka z brakami jest oznaczona i **blokuje przesłanie raportu**. | Kompletność danych przed złożeniem raportu miesięcznego. | Trener nie prześle raportu, dopóki placówka w warsztacie nie jest kompletna wg reguł. | trener | [F] | jak BR-008 | jak BR-001 | tak |
| BR-010 | Trener widzi tylko swoje placówki | Trener wybiera placówki wyłącznie ze swojej listy. | Izolacja danych między trenerami. | Brak dostępu do placówek innych trenerów. | trener | [F] | `discovery-sesja-01.md` §5 Placówka; `brief-panel-lpa.md` §Rozwiązanie Placówka | jak BR-001 | nie |
| BR-011 | Raport miesięczny 1–N warsztatów | Raport za miesiąc zawiera od 1 do N pozycji warsztatowych. | Zgodność z rzeczywistością (wiele warsztatów w miesiącu). | Jeden raport miesięczny może obejmować wiele warsztatów. | trener | [F] | `discovery-sesja-01.md` §5 Raport; `brief-panel-lpa.md` §Rozwiązanie Raport | jak BR-001 | tak |
| BR-012 | Raport zerowy obowiązkowy | Gdy brak warsztatów w miesiącu, trener składa raport „brak warsztatów”; podlega **tym samym terminom i oznaczeniom** co raport z warsztatami. | Rozliczeniowa i operacyjna kompletność miesięcy bez aktywności. | Fundacja wie, że miesiąc został świadomie zamknięty bez warsztatów. | trener, administrator panelu | [F] | `discovery-sesja-01.md` §5 Raport; `brief-panel-lpa.md` §Rozwiązanie Raport | jak BR-001 | tak |
| BR-013 | Etap raportu: wersja robocza → przesłany | Raport przechodzi z **wersji roboczej** do **przesłanego**. Administrator **nie akceptuje** i **nie odsyła** raportów. | Uproszczony workflow v1 bez obiegu akceptacji. | Trener decyduje o momentcie przesłania; Fundacja nie blokuje formalnie treści po submit. | trener, administrator panelu | [F] | `discovery-sesja-01.md` §5 Raport; `brief-panel-lpa.md` §Rozwiązanie Raport | jak BR-001 | tak |
| BR-014 | Zapis wersji roboczej z brakami (gdzie dozwolone) | Wersję roboczą można zapisać z brakującymi danymi tam, gdzie reguły na to pozwalają (np. brak pliku potwierdzenia przy realizacji własnej blokuje dopiero **przesłanie**). | Praca przyrostowa trenera. | Trener nie traci postępu przy niekompletnych danych. | trener | [F] | `brief-panel-lpa.md` §Rozwiązanie Raport; discovery §5 (kontekst warsztatu) | jak BR-001 | nie |
| BR-015 | Trzy modele współpracy warsztatu | Panel obsługuje: zlecenie Kaminski Foundation, nieodpłatną realizację własną, odpłatną realizację własną — z różnymi polami (godziny, dzieci, potwierdzenie, przepływ pieniędzy). | Praktyka Fundacji (trzy modele mimo dwóch w opisie umowy). | Raport odzwierciedla właściwy model i liczby dla rozliczeń. | trener, administrator panelu | [F] | `discovery-sesja-01.md` §5 tabela, §10, §12; `brief-panel-lpa.md` tabela modeli | jak BR-001 | tak |
| BR-016 | Godzina warsztatowa 45 minut | Godzina liczona jako 45-minutowa lekcja (z umowy partnerskiej). | Spójność rozliczeń zlecenia KF. | Naliczanie godzin zgodne z umową. | trener | [F] | `discovery-sesja-01.md` §5 Warsztat; `brief-panel-lpa.md` §Rozwiązanie Warsztat | jak BR-001 | nie |
| BR-017 | Zakres dat warsztatu w miesiącu raportu | Warsztat: od jednego do kilku dni, w obrębie miesiąca raportu. | Spójność raportu miesięcznego. | Daty warsztatu nie wychodzą poza deklarowany miesiąc (reguła produktowa powiązana z [Z] brakiem przenoszenia). | trener | [F] | `discovery-sesja-01.md` §5; `brief-panel-lpa.md` §Rozwiązanie Warsztat | jak BR-001 | nie |
| BR-018 | Potwierdzenie placówki — realizacja własna vs zlecenie KF | Przy realizacji własnej (nieodpłatnej i odpłatnej) trener wgrywa plik potwierdzenia od kierownika/właściciela. Przy zleceniu KF potwierdzenie **generuje Fundacja** — trener **nie** załącza pliku. | Zgodność z modelem rozliczeniowym i odpowiedzialności. | Właściwy dowód realizacji per model bez zbędnych plików przy KF. | trener, administrator panelu | [F] | `discovery-sesja-01.md` §4, §5, §12; `brief-panel-lpa.md` §Rozwiązanie | jak BR-001 | tak |
| BR-019 | Warsztat zlecenia KF wpisuje trener (v1) | Na start warsztat w modelu zlecenia wpisuje **sam trener** (eliminacja duplikatów zleceń). | Uproszczenie v1 przed modułem zleceń od administratora. | Jedno źródło prawdy o zleceniu w raporcie trenera. | trener | [F] | `discovery-sesja-01.md` §5, §10; `brief-panel-lpa.md` §Co wyróżnia | jak BR-001 | nie |
| BR-020 | Rozliczenie zlecenia KF — plan umowy zlecenia | Rozliczenie zlecenia KF na podstawie umowy zlecenia jest **w planie**; panel ewidencjonuje godziny i dzieci. | Przygotowanie pod księgowość / HR poza panelem. | Dane godzin i dzieci dostępne do dalszego procesu poza panelem. | administrator panelu | [F] | `discovery-sesja-01.md` §5, §12; `brief-panel-lpa.md` §Rozwiązanie | jak BR-001 | tak |
| BR-021 | Naliczanie opłaty licencyjnej automatyczne | Opłata licencyjna naliczana **automatycznie** i **tylko** przy odpłatnej realizacji własnej: liczba dzieci × stawka za dziecko (wartość stawki poza repo). | Rozliczenie z placówką → trener → Fundacja. | Kwota licencji widoczna w panelu/eksporcie bez ręcznego liczenia. | trener, administrator panelu | [F] | `discovery-sesja-01.md` §5 Opłata; `brief-panel-lpa.md` §Licencja, §Zakres pkt 6 | jak BR-001 | tak |
| BR-022 | Termin raportu i oznaczenie „spóźniony” | Raport przesłany po **5. dniu następnego miesiąca** otrzymuje oznaczenie **„spóźniony”** **bez blokady** przesłania. | Kontekst umowy (raport do 5. dnia) przy zachowaniu elastyczności. | Widoczność opóźnień bez uniemożliwienia złożenia. | trener, administrator panelu | [F] | `discovery-sesja-01.md` §6; `brief-panel-lpa.md` §Terminy | jak BR-001 | tak |
| BR-023 | Powiadomienia dla trenera o raporcie | Trener otrzymuje **przypomnienie** o obowiązku przesłania raportu oraz **powiadomienie o spóźnieniu**. | Zmniejszenie liczby zaległości. | Trener jest informowany proaktywnie o terminie i spóźnieniu. | trener | [F] | `discovery-sesja-01.md` §6; `brief-panel-lpa.md` §Terminy | jak BR-001 | tak |
| BR-024 | Obowiązek raportowania od miesiąca rejestracji | Raportowanie zaczyna się od **miesiąca rejestracji** konta. Miesiąc rejestracji to zwykły obowiązek, **nie** zaległy. | Jednoznaczna granica obowiązku dla nowych trenerów. | Nowy trener wie, od którego miesiąca musi raportować bieżąco. | trener | [F] | `discovery-sesja-01.md` §6, §12; `brief-panel-lpa.md` §Terminy | jak BR-001 | tak |
| BR-025 | Zaległe raporty 2026 (reguła przejściowa) | Jednorazowo dla **roku 2026**: nowy trener składa raporty za wszystkie miesiące 2026 **sprzed** miesiąca rejestracji. „Zaległe” = wyłącznie te miesiące (odrębnie od „spóźnionych”). Raporty zaległe **obowiązkowe** (zerowy lub z warsztatami). Trener zarejestrowany w **2027** nie raportuje za 2026. | Domknięcie roku przejściowego przy wdrożeniu panelu. | Kompletność danych 2026 bez mylenia z przyszłymi spóźnieniami. | trener, administrator panelu | [F] | `discovery-sesja-01.md` §6; `brief-panel-lpa.md` §Terminy | jak BR-001 | tak |
| BR-026 | Wymiary statusu raportu | Status raportu: **etap** (brak / wersja robocza / przesłany), **rodzaj** (z warsztatami / zerowy), **termin** (w terminie / spóźniony / zaległy 2026). Wymiary mogą współwystępować. | Przejrzystość dla administratora i eksportów. | Spójne oznaczenia w macierzy i raportach. | administrator panelu | [F] | `discovery-sesja-01.md` §6; `brief-panel-lpa.md` tabela wymiarów | jak BR-001 | tak |
| BR-027 | Macierz trenerzy × miesiące | Ekran główny administratora: **tabela trenerzy × miesiące** ze statusem raportu w komórce. | Operacyjny przegląd kompletności. | Administrator widzi lukę lub status bez zbierania maili. | administrator panelu | [F] | `discovery-sesja-01.md` §7; `brief-panel-lpa.md` §Administrator | jak BR-001 | tak |
| BR-028 | Widoczność treści raportu dla administratora | Po **przesłaniu**: administrator czyta **treść** raportu. Przy **wersji roboczej**: administrator widzi **tylko status**, nie treść. Bez akceptacji i bez edycji przez administratora. | Poufność pracy w toku trenera. | Zgodność z oczekiwaniem Fundacji (ustalenie 2026-12-13). | administrator panelu | [F] | `discovery-sesja-01.md` §7, §12; `brief-panel-lpa.md` §Administrator, §Zakres pkt 5 | jak BR-001 | tak |
| BR-029 | Eksport listy warsztatów | Eksport za wybrany miesiąc: **lista warsztatów** — wiersz na warsztat (trener, placówka, daty, model, liczba dzieci, godziny, naliczona opłata). | Rozliczenia szczegółowe. | Plik zestawienia warsztatów do dalszej obróbki. | administrator panelu | [F] | `discovery-sesja-01.md` §7; `brief-panel-lpa.md` §Administrator | jak BR-001 | tak |
| BR-030 | Eksport zestawienia per trener | Eksport: **zestawienie per trener** za miesiąc — sumy godzin (zlecenie), dzieci i kwoty licencji (odpłatna), dzieci (nieodpłatna); **w tym** trenerzy z raportem zerowym i trenerzy **bez raportu**, ze statusem (np. zerowy / brak). | Rozliczenie zbiorcze i widoczność braków. | Jedno zestawienie miesięczne per trener ze wszystkimi stanami. | administrator panelu | [F] | `discovery-sesja-01.md` §7, §12; `brief-panel-lpa.md` §Administrator | jak BR-001 | tak |
| BR-031 | Rola trenera w v1 | Trener rejestruje się, uzupełnia profil (dane firmy), zarządza placówkami, składa raporty. | Definicja aktora pierwszej wersji. | Jasny zakres odpowiedzialności trenera w panelu. | trener | [F] | `discovery-sesja-01.md` §4; `brief-panel-lpa.md` §Dla kogo | jak BR-001 | nie |
| BR-032 | Rola administratora w v1 | Administrator: odczyt treści **przesłanych** raportów, statusy (w tym wersja robocza jako status), eksport; **bez** blokady konta i **bez** konfiguracji stawki w v1. | Ograniczenie zakresu uprawnień v1. | Administrator nie przejmuje funkcji odłożonych na później. | administrator panelu | [F] | `discovery-sesja-01.md` §4; `brief-panel-lpa.md` §Dla kogo | jak BR-001 | tak |
| BR-033 | Brak roli księgowości w v1 | Księgowość **nie ma** własnej roli w systemie na start. | Uproszczenie v1. | Brak osobnego konta / widoku księgowości. | właściciel projektu | [F] | `discovery-sesja-01.md` §4; `brief-panel-lpa.md` §Dla kogo | jak BR-001 | nie |
| BR-034 | Dane dzieci — tylko liczby | System przechowuje **liczby dzieci**, nie dane osobowe uczestników. | Minimalizacja danych osobowych. | Zgodność z zakresem RODO dla v1. | trener, właściciel projektu | [F] | `discovery-sesja-01.md` §10; `brief-panel-lpa.md` §Co wyróżnia | jak BR-001 | nie |
| BR-035 | Kontakty placówek — minimum RODO | Dane kontaktowe kierowników placówek to dane osób trzecich — zbierane jest **minimum** potrzebne do celu (RODO). | Ochrona danych osób trzecich. | Pola placówki nie przekraczają uzasadnionego minimum. | trener, właściciel projektu | [F] | jak BR-034 | jak BR-001 | nie |
| BR-036 | Priorytet: wersje robocze i braki w danych | Klient wskazał priorytet: zapisywanie wersji roboczych i **oznaczanie brakujących danych**. | Jakość danych przed submit. | Trener widzi braki; administrator widzi status kompletności (bez treści roboczej). | trener, administrator panelu | [F] | `discovery-sesja-01.md` §3 pkt 5; `brief-panel-lpa.md` §Zakres pkt 5 | jak BR-001 | tak |
| BR-037 | Panel administracyjny — dostęp i eksport (funkcja priorytetowa) | Panel administracyjny z dostępem do danych i możliwością eksportu (funkcja priorytetowa klienta). | Operacje Fundacji. | Administrator ma centralny punkt dostępu zamiast arkuszy/maili. | administrator panelu | [F] | `discovery-sesja-01.md` §3 pkt 7 | jak BR-001 | nie (pokrywa BR-027–BR-030) |

**Podsumowanie sekcji (a):** **37** wpisów [F]; proponowane issue Linear: **25** (`tak`), **12** (`nie` — reguły szczegółowe, role pomocnicze lub pokryte przez szersze BR).

---

## (b) Założenia [Z]

| ID | Tytuł | Opis | Cel / uzasadnienie | Oczekiwany efekt (po potwierdzeniu) | Interesariusz (rola) | Marker | Źródło | Proponowane etykiety | Linear |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| BR-Z01 | Widok daty rejestracji trenera | Administrator widzi datę rejestracji trenera. | Obsługa otwartej rejestracji (osoba bez certyfikatu może złożyć raport). | Kontrola operacyjna bez blokady konta w v1. | administrator panelu | [Z] | `discovery-sesja-01.md` §5, §10; `brief-panel-lpa.md` §Założenia | `LPA-Typ:wymaganie-biznesowe`, `LPA-Status:zalozenie`, `LPA-Faza:prd` | tak |
| BR-Z02 | Widoczność wszystkich placówek dla administratora | Administrator widzi placówki **wszystkich** trenerów. | Centralny nadzór. | Pełna lista placówek w panelu admina. | administrator panelu | [Z] | `discovery-sesja-01.md` §5; `brief-panel-lpa.md` §Założenia | jak BR-Z01 | tak |
| BR-Z03 | Placówka nie jest użytkownikiem | Placówka nie loguje się do systemu. | Uproszczenie aktorów. | Brak kont placówek w v1. | właściciel projektu | [Z] | `discovery-sesja-01.md` §4; `brief-panel-lpa.md` §Założenia | jak BR-Z01 | nie |
| BR-Z04 | Jeden raport na trenera na miesiąc | Jeden raport miesięczny na trenera na miesiąc kalendarzowy. | Model raportowania. | Jednoznaczny klucz miesiąc–trener. | trener | [Z] | `discovery-sesja-01.md` §5; `brief-panel-lpa.md` §Założenia | jak BR-Z01 | tak |
| BR-Z05 | Warsztat nie przechodzi na kolejny miesiąc | Warsztat nie jest przenoszony między miesiącami raportów. | Spójność BR-017. | Trener deklaruje warsztat w właściwym miesiącu. | trener | [Z] | `discovery-sesja-01.md` §5; `brief-panel-lpa.md` §Założenia | jak BR-Z01 | nie |
| BR-Z06 | Brak pliku potwierdzenia = brak przy własnej realizacji | Przy realizacji własnej brak pliku potwierdzenia traktowany jako brakujące dane: zapis roboczy tak, **przesłanie nie**. | Spójność z BR-018. | Wymuszenie dowodu przed submit. | trener | [Z] | `discovery-sesja-01.md` §5; `brief-panel-lpa.md` §Założenia | jak BR-Z01 | nie (powiązane z BR-018 [F]) |
| BR-Z07 | Powiadomienia e-mail, przypomnienie 1. dnia miesiąca | Kanał powiadomień: e-mail; przypomnienie np. **1. dnia miesiąca**. | Szczegół BR-023. | Przewidywalny harmonogram przypomnień. | trener | [Z] | `discovery-sesja-01.md` §6; `brief-panel-lpa.md` §Założenia | jak BR-Z01 | tak |
| BR-Z08 | Przypomnienia obejmują zaległe 2026 | Przypomnienia obejmują także raporty zaległe (2026). | Spójność z BR-025. | Trener dostaje sygnały o zaległościach roku przejściowego. | trener | [Z] | `discovery-sesja-01.md` §6; `brief-panel-lpa.md` §Założenia | jak BR-Z01 | nie |
| BR-Z09 | Eksport w formacie Excel (.xlsx) | Format eksportu administracyjnego: Excel (.xlsx). | Użyteczność dla Fundacji. | Pliki otwieralne w arkuszu bez konwersji. | administrator panelu | [Z] | `discovery-sesja-01.md` §7; `brief-panel-lpa.md` §Założenia | jak BR-Z01 | tak |
| BR-Z10 | Brak kodu pocztowego; jedno pole e-mail | W placówce brak osobnego kodu pocztowego; jedno pole e-mail (kontakt lub placówka). | Uproszczenie formularza. | Mniej pól do uzupełnienia. | trener | [Z] | `discovery-sesja-01.md` §5; `brief-panel-lpa.md` §Założenia | jak BR-Z01 | nie |

**Podsumowanie sekcji (b):** **10** założeń [Z]; proponowane issue Linear: **5** (`tak`), **5** (`nie`).

---

## (c) Otwarte decyzje [OD]

| ID | Tytuł | Opis | Cel / uzasadnienie | Oczekiwany efekt (po decyzji) | Interesariusz (rola) | Marker | Źródło | Proponowane etykiety | Linear |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| BR-OD01 | Aktywacja trenera przez administratora | Aktywacja konta przez administratora zamiast automatycznej — **odłożona**; na start obowiązuje aktywacja automatyczna [F]. | Model onboardingu. | Decyzja, czy i kiedy wprowadzić moderację kont. | właściciel projektu | [OD] | `discovery-sesja-01.md` §5, §9; `brief-panel-lpa.md` §Zakres | `LPA-Typ:pytanie-otwarte`, `LPA-Status:otwarta-decyzja`, `LPA-Faza:discovery` | nie (stan: odłożone, pokryte BR-006) |
| BR-OD02 | Blokada konta przez administratora | Ręczna blokada konta — **nie w v1** (rozstrzygnięcie 2026-12-13). | Bezpieczeństwo vs otwarta rejestracja. | Potwierdzenie braku funkcji w pierwszej wersji. | właściciel projektu | [OD] | `discovery-sesja-01.md` §4–5, §9, §12 | jak BR-OD01 | nie (fakt wyłączenia z v1 — wystarczy repo) |
| BR-OD03 | Konfiguracja stawki licencyjnej przez administratora | Administrator nie konfiguruje stawki w v1; wartość stawki poza repo. | Zakres v1. | Stawka stała konfiguracyjnie poza panelem lub w deploy. | właściciel projektu | [OD] | `discovery-sesja-01.md` §5, §9; `brief-panel-lpa.md` §Zakres | jak BR-OD01 | nie |
| BR-OD04 | Rola księgowości | Własna rola księgowości — **odłożona**. | Zakres aktorów. | Decyzja o przyszłym dostępie read-only / eksporcie. | właściciel projektu | [OD] | `discovery-sesja-01.md` §4, §9 | jak BR-OD01 | tak (śledzenie backlogu produktu) |
| BR-OD05 | Edycja przesłanego raportu | Trener nie edytuje przesłanego raportu w v1; poprawki poza systemem. | Integralność złożonych raportów. | Procedura korekt poza panelem do czasu decyzji. | administrator panelu | [OD] | `discovery-sesja-01.md` §5, §9 | jak BR-OD01 | tak |
| BR-OD06 | Zlecenia zakładane przez administratora | Administrator przypisuje trenera i placówkę; wpis pojawia się w raporcie trenera — plan **od stycznia 2027**. | Skalowanie modelu zlecenia KF. | Roadmapa po v1. | administrator panelu, trener | [OD] | `discovery-sesja-01.md` §5, §9; `brief-panel-lpa.md` §Wizja | `LPA-Typ:prosba-o-funkcje`, `LPA-Status:otwarta-decyzja`, `LPA-Faza:prd` | tak |
| BR-OD07 | Integracje zewnętrzne (Bitrix, KSeF…) | Integracje odłożone; dane wychodzą **eksportem**. | Ograniczenie zakresu v1. | Decyzja o priorytecie integracji. | właściciel projektu | [OD] | `discovery-sesja-01.md` §9; `brief-panel-lpa.md` §Zakres | jak BR-OD06 | tak |
| BR-OD08 | Moduł umów — termin koniec 2026 | Moduł umów (dokumenty dopuszczające, umowy) poza briefem v1; cel gotowości koniec 2026 z **ryzykiem** <3 tygodni od 2026-12-13. | Zgodność prawna długoterminowa. | Potwierdzenie lub replan terminu z właścicielem. | właściciel projektu | [OD] | `discovery-sesja-01.md` §9–10, §12; `brief-panel-lpa.md` §Zakres, §Wizja | `LPA-Typ:ryzyko`, `LPA-Status:otwarta-decyzja` | tak |
| BR-OD09 | Lista trenerów Fundacji (baza kryterium sukcesu) | Kryterium „wszyscy trenerzy” wymaga listy od właściciela — **jeszcze niedostarczona**; w publicznym repo co najwyżej liczba lub ID zanonimizowane. | Mierzalność sukcesu. | Lista poza repo + ewentualna liczba w repo. | właściciel projektu | [OD] | `discovery-sesja-01.md` §8, §12; `brief-panel-lpa.md` §Kryteria sukcesu | `LPA-Typ:pytanie-otwarte` | tak |
| BR-OD10 | Tematy nieomówione (poza priorytetem) | Raport merytoryczny po cyklu, koszty podróży, listy obecności, ankiety — nieomówione, poza listą priorytetową. | Backlog odkrywczy. | Decyzja o włączeniu do roadmapy. | właściciel projektu | [OD] | `discovery-sesja-01.md` §9 | jak BR-OD01 | nie |
| BR-OD11 | Duplikaty zleceń po wejściu admina | Ryzyko duplikatów wraca przy zleceniach od administratora (obecnie eliminowane — wpisuje tylko trener). | Spójność danych zlecenia KF. | Reguły unikalności do ustalenia przed BR-OD06. | właściciel projektu | [OD] | `discovery-sesja-01.md` §10; `brief-panel-lpa.md` §Co wyróżnia | `LPA-Typ:ryzyko` | nie (powiązane z BR-OD06) |

**Podsumowanie sekcji (c):** **11** pozycji [OD]; proponowane issue Linear: **7** (`tak`), **4** (`nie`).

---

## (d) Kryteria sukcesu i ryzyka

### Kryteria sukcesu [F] (nie jako osobne BR — zbiorczo)

| # | Treść | Marker | Źródło | Linear |
| --- | --- | --- | --- | --- |
| KS-1 | Wszyscy trenerzy raportują w panelu (baza: lista od właściciela; pełna lista poza publicznym repo). | [F] + [OD] na liście | `discovery-sesja-01.md` §8; `brief-panel-lpa.md` §Kryteria sukcesu | tak — jedno issue `[KS-1]` lub powiązane z BR-OD09 |
| KS-2 | Administrator nie zbiera już raportów mailem. | [F] | jak wyżej | tak |
| KS-3 | Zestawienie do rozliczeń powstaje **jednym kliknięciem** zamiast ręcznej pracy. | [F] | jak wyżej | tak |

**Propozycja:** **3** issue typu `wymaganie-biznesowe` / milestone akceptacyjny (etykieta `LPA-Faza:prd`), powiązane z BR-029, BR-030, BR-002.

### Ryzyka i uwagi (z discovery §10 i powiązane [OD])

| ID | Ryzyko / uwaga | Marker | Źródło | Linear |
| --- | --- | --- | --- | --- |
| R-01 | Otwarta rejestracja — raport może złożyć osoba bez certyfikatu LPA. | kontekst [Z]/[OD] | `discovery-sesja-01.md` §10 | nie (issue BR-Z01 wystarczy) |
| R-02 | Moduł umów — ryzyko terminu koniec 2026 (<3 tygodnie od zapisu). | [OD] | `discovery-sesja-01.md` §10 | tak — scalone z BR-OD08 |
| R-03 | Dane osób trzecich (kontakty placówek) — minimum RODO. | [F] | `discovery-sesja-01.md` §10 | nie — pokryte BR-035 |
| R-04 | Trzy modele współpracy — złożoność domenowa. | [F] | `discovery-sesja-01.md` §10 | nie — pokryte BR-015 |

---

## Spis proponowanych issue Linear (skrót)

Łącznie **~40** issue po akceptacji właściciela (bez zadań implementacyjnych):

**Wymagania [F] (25):** BR-001, BR-002, BR-003, BR-004, BR-005, BR-006, BR-007, BR-009, BR-011, BR-012, BR-013, BR-015, BR-018, BR-020, BR-021, BR-022, BR-023, BR-024, BR-025, BR-026, BR-027, BR-028, BR-029, BR-030, BR-032, BR-036.

**Założenia [Z] (5):** BR-Z01, BR-Z02, BR-Z04, BR-Z07, BR-Z09.

**Decyzje / backlog [OD] (7):** BR-OD04, BR-OD05, BR-OD06, BR-OD07, BR-OD08, BR-OD09 + ewentualnie BR-OD11 przy realizacji BR-OD06.

**Kryteria sukcesu (3):** KS-1, KS-2, KS-3.

---

## Wątpliwości do właściciela

1. **Granularność BR:** czy rejestrować reguły szczegółowe (np. BR-008, BR-016) jako osobne issue, czy wyłącznie epiki BR-007 / BR-015 / BR-021.
2. **Identyfikatory KS-*** vs traktowanie kryteriów sukcesu jako niefunkcjonalnych wymagań w PRD (John) bez issue Linear.
3. **Prefix etykiet LPA** w workspace współdzielonym — potwierdzenie nazewnictwa i istniejącego zespołu/projekt Linear.
4. **Akceptacja briefu** — rejestr BR ([F]/[Z]/[OD]) utrzymujemy w statusie workflow **Backlog**; marker merytoryczny w etykiecie **LPA-Status** (`fakt` / `zalozenie` / `otwarta-decyzja`). Osobna decyzja: czy przed merge PRD zmieniać etykietę `fakt` lub artefakty w repo.
5. **BR-OD02 / BR-OD03** — rozstrzygnięte jako „nie w v1”; czy archiwizować w Linear jako decyzja zamknięta, czy tylko dokumentacja w repo.