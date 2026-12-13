---
title: "Brief produktu — panel LPA (pierwsza wersja)"
template: brief
status: accepted
created: 2026-12-13
updated: 2026-12-13
accepted: 2026-12-13
sources:
  - ../discovery/discovery-sesja-01.md
---

# Brief produktu — panel LPA (pierwsza wersja)

Jedyna podstawa: [Discovery biznesowe LPA — sesja 01](../discovery/discovery-sesja-01.md). **[F]** fakt, **[Z]** założenie, **[OD]** otwarta decyzja. Stawka, dane osobowe i treść umowy zostają poza dokumentem. Status: accepted. Właściciel zaakceptował brief 2026-12-13. Lista pytań z końca dokumentu jest zamknięta — rozstrzygnięcia z 2026-12-13. Projektowanie i implementacja ruszają po akceptacji.

## Podsumowanie

Fundacja pilnuje współpracy z trenerami ręcznie: warsztatów, potwierdzeń placówek, raportów miesięcznych i rozliczeń [F]. Pierwsza wersja panelu ma przejąć pilnowanie kompletności i terminów raportów oraz dać gotowe dane do rozliczeń [F].

Trener sam zakłada konto (aktywne od razu), wpisuje dane firmy, prowadzi swoje placówki i co miesiąc przesyła raport z warsztatami albo raport zerowy [F]. Opłata licencyjna liczy się tylko przy odpłatnej realizacji własnej [F]. Administrator na start czyta treść przesłanych raportów i statusy (wersję roboczą tylko jako status) oraz robi dwa eksporty; raportów nie akceptuje [F]. Księgowość nie ma roli [F].

Integracje, moduł umów, zlecenia zakładane przez administratora, blokada konta i konfiguracja stawki przez administratora są poza tą wersją [OD]. Reguły oznaczone [Z] nie są faktami. Pytania właściciel zamknął 2026-12-13. Brief zaakceptowany 2026-12-13.

## Problem

[F] Fundacja administruje współpracą z trenerami ręcznie i ręcznie pilnuje procesu warsztatowego: warsztatów, potwierdzeń placówek, raportów miesięcznych i rozliczeń.

[F] Teza: system ma zastąpić ręczne pilnowanie kompletności i terminów raportowania trenerów oraz dać Fundacji gotowe dane do rozliczeń.

## Rozwiązanie

Trener składa miesięczny raport w panelu. Fundacja widzi kompletność i bierze dane do rozliczeń.

**Konto.** Rejestracja otwarta dla każdego; konto aktywne automatycznie [F]. [OD] Aktywacja przez administratora — odłożona. Profil na start: wyłącznie dane firmy (nazwa, NIP, adres) [F]. Trener w panelu nie podaje PESEL ani innych danych wrażliwych — na chwilę obecną [F]. [Z] Administrator widzi datę rejestracji. [OD] Ręczna blokada konta przez administratora — nie w v1.

**Placówka.** Trener widzi i wybiera tylko swoje [F]. [Z] Administrator widzi placówki wszystkich trenerów. [Z] Placówka nie jest użytkownikiem systemu. Pola [F]: nazwa; rodzaj (szkoła / placówka edukacyjna albo organizacja / klub); miejscowość; ulica i numer; osoba kontaktowa i jej telefon; e-mail osoby kontaktowej lub placówki; notatka. Obowiązkowe [F]: nazwa, rodzaj, miejscowość i co najmniej jeden kontakt (telefon albo e-mail). [Z] Brak kodu pocztowego; jedno pole e-mail. Placówka z brakami jest oznaczona i blokuje przesłanie raportu [F].

**Raport.** [Z] Jeden na trenera na miesiąc. Od 1 do N warsztatów [F] albo raport zerowy („brak warsztatów”), z tymi samymi terminami i oznaczeniami [F]. Etapy [F]: wersja robocza → przesłany. Administrator nie akceptuje i nie odsyła. Wersję roboczą można zapisać z brakami. [OD] Edycja przesłanego raportu — odłożona; poprawki poza systemem.

**Warsztat.** Placówka z listy trenera [F]. Daty: od jednego do kilku dni, w obrębie miesiąca raportu [F]. [Z] Warsztat nie przechodzi na kolejny miesiąc. Godzina = 45-minutowa lekcja [F]. W modelu zlecenia warsztat wpisuje sam trener [F]. [OD] Zlecenia administratora (trener + placówka, wpis w raporcie trenera) — od stycznia 2027.

| Model | Godziny | Dzieci | Potwierdzenie | Pieniądze |
|---|---|---|---|---|
| Zlecenie Kaminski Foundation | tak | tak | nie; generuje je Fundacja, trener nie załącza pliku | Fundacja płaci trenerowi za godziny |
| Nieodpłatna realizacja własna (zgodnie z umową partnerstwa i certyfikacji) | nie | tak | tak; plik od trenera | brak opłat |
| Odpłatna realizacja własna (zgodnie z umową partnerstwa i certyfikacji) | nie | tak | tak; plik od trenera | placówka płaci trenerowi; trener płaci Fundacji licencję od dziecka |

[F] Plik potwierdzenia od kierownika lub właściciela placówki dotyczy wyłącznie realizacji własnej (nieodpłatnej i odpłatnej). Dla zlecenia KF potwierdzenie generuje Fundacja — trener nie załącza pliku. [Z] Przy realizacji własnej brak pliku = brak danych: zapis roboczy tak, przesłanie nie.

[F] Rozliczenie zlecenia KF na podstawie umowy zlecenia jest w planie. Dane osobowe trenera (np. PESEL i inne dane wrażliwe) zbiera Fundacja poza panelem. Panel przy zleceniu ewidencjonuje godziny i dzieci. Profil zostaje przy danych firmowych.

**Licencja** [F]: automatycznie, tylko odpłatna realizacja własna, liczba dzieci × stawka za dziecko. Wartość stawki poza repozytorium. [OD] Konfiguracja stawki przez administratora — nie w v1.

**Terminy** [F]. Po 5. dniu następnego miesiąca raport jest „spóźniony”, bez blokady. Trener dostaje przypomnienie o obowiązku i powiadomienie o spóźnieniu. [Z] Kanał: e-mail; przypomnienie np. 1. dnia miesiąca. Obowiązek od miesiąca rejestracji. Miesiąc rejestracji to zwykły obowiązek raportowy, nie zaległy. „Zaległe” = wyłącznie miesiące 2026 sprzed miesiąca rejestracji. Te miesiące są obowiązkowe (zerowy albo z warsztatami). [Z] Przypomnienia obejmują zaległe. Trener zarejestrowany w 2027 nie raportuje za 2026.

| Wymiar | Wartości |
|---|---|
| Etap | wersja robocza / przesłany / brak (raport niezałożony) |
| Rodzaj | z warsztatami / zerowy |
| Termin | w terminie / spóźniony / zaległy (2026, sprzed miesiąca rejestracji) |

Raport może być naraz np. przesłany, zerowy i zaległy [F].

```mermaid
flowchart LR
  brak[Brak raportu] --> robocza[Wersja robocza]
  robocza --> przeslany[Przesłany]
```

„Spóźniony” i „zaległy” są wymiarem terminu. Nie zmieniają etapu i nie blokują przesłania [F].

**Administrator** [F]. Ekran główny: tabela trenerzy × miesiące, status w komórce. Wersja robocza: tylko status, nie treść. Treść widać dopiero po przesłaniu raportu. Odczyt przesłanych raportów, bez akceptacji i bez edycji. Eksport za wybrany miesiąc. [Z] Excel (.xlsx). [Z] Widzi datę rejestracji.

1. Lista warsztatów — wiersz na warsztat: trener, placówka, daty, model, liczba dzieci, godziny, naliczona opłata.
2. Zestawienie per trener — wiersz na trenera za miesiąc: suma godzin (zlecenie), suma dzieci i kwota licencji (odpłatna), suma dzieci (nieodpłatna). Wiersz dostaje także trener z raportem zerowym i trener bez raportu, ze statusem (np. zerowy / brak).

## Co wyróżnia panel

Discovery stawia panel naprzeciw ręcznego pilnowania. Przewaga pierwszej wersji: oznaczanie braków i terminów oraz zestawienie do rozliczeń z eksportu, zamiast zbierania raportów mailem i ręcznej pracy [F].

- Osoba bez certyfikatu LPA może złożyć raport, bo rejestracja go nie sprawdza. Widok daty rejestracji to założenie [Z]. Blokada konta nie wchodzi do v1 [OD]. Rola administratora na start to odczyt i eksport [F].
- W panelu są liczby dzieci, nie ich dane osobowe. Kontakty kierowników placówek to dane osób trzecich; zbierane jest minimum (RODO) [F]. Profil trenera nie zbiera PESEL ani innych danych wrażliwych; jeśli umowa zlecenia ich wymaga, zbiera je Fundacja poza panelem [F].
- Zlecenie wpisuje tylko trener, więc na start nie ma duplikatu zlecenia [F]. Duplikat wraca wraz ze zleceniami administratora [OD].
- Panel obsługuje wszystkie trzy modele warsztatów: zlecenie KF, nieodpłatna realizacja własna i odpłatna realizacja własna [F]. Umowa opisuje dwa modele.

## Dla kogo

| Kto | Pierwsza wersja |
|---|---|
| Trener | [F] Rejestruje się, uzupełnia profil (dane firmy), prowadzi swoje placówki, składa raporty. Nie podaje w profilu danych wrażliwych. |
| Administrator panelu (pracownik Fundacji) | [F] Odczyt treści przesłanych raportów, statusy (wersja robocza tylko jako status) i eksport. Bez blokady konta i bez konfiguracji stawki. |
| Księgowość | [F] Bez własnej roli. [OD] Rola odłożona. |
| Placówka | [Z] Nie jest użytkownikiem. [F] Plik potwierdzenia wgrywa trener tylko przy realizacji własnej. W zleceniu KF potwierdzenie generuje Fundacja. |

## Kryteria sukcesu

[F] Bez dodatkowych progów.

1. Wszyscy trenerzy raportują w panelu. Baza: lista trenerów Fundacji, którą dostarczy właściciel. W tym repozytorium (publicznym) co najwyżej liczba trenerów albo zanonimizowane identyfikatory; pełna lista jest poza repo. [OD] Oczekuje na dostarczenie listy.
2. Administrator nie zbiera już raportów mailem.
3. Zestawienie do rozliczeń powstaje jednym kliknięciem zamiast ręcznej pracy.

## Zakres

Funkcje wskazane przez klienta [F]:

1. Rejestracja i logowanie trenerów.
2. Profil trenera i dane do faktur — na start wyłącznie dane firmy; bez PESEL i innych danych wrażliwych [F].
3. Dodawanie placówek wraz z danymi kontaktowymi.
4. Raportowanie warsztatów w podziale na miesiące, w tym raport zerowy [F]. Wszystkie trzy modele warsztatów [F].
5. Wersje robocze i oznaczanie brakujących danych. Administrator widzi u wersji roboczej tylko status [F].
6. Automatyczne naliczanie opłat licencyjnych — tylko odpłatna realizacja własna [F]. Konfiguracja stawki przez administratora poza v1 [OD].
7. Panel administracyjny: odczyt treści przesłanych raportów, statusy i eksport, w tym wiersze zerowe i brak raportu [F].

Poza zakresem:

| Temat | Stan |
|---|---|
| Integracje (Bitrix, KSeF i inne) | [OD] odłożone; dane wychodzą eksportem |
| Moduł umów (dokumenty dopuszczające, umowy) | [OD] poza zakresem briefu v1; cel gotowości: koniec 2026. Ryzyko: w chwili zapisu (13.12.2026) do końca 2026 zostaje mniej niż 3 tygodnie — termin wymaga potwierdzenia lub replanu z właścicielem |
| Rola księgowości | [OD] odłożona |
| Aktywacja trenera przez administratora | [OD] odłożona; na start aktywacja automatyczna |
| Blokada konta przez administratora | [OD] nie w v1 |
| Edycja przesłanego raportu | [OD] odłożona; poprawki poza systemem |
| Dane wrażliwe trenera w profilu (PESEL i inne) | [F] nie w panelu; zbiera je Fundacja poza panelem. Profil = dane firmowe. Panel przy zleceniu ewidencjonuje godziny i dzieci. Rozliczenie na umowie zlecenia jest w planie |
| Konfiguracja stawki przez administratora | [OD] nie w v1. Wartość stawki poza repo |
| Zlecenia zakładane przez administratora | [OD] planowane od stycznia 2027 |
| Raport merytoryczny po cyklu, koszty podróży, listy obecności, ankiety | nieomówione; poza listą priorytetową |

Z kontekstu umowy w tej wersji zostają: raport do 5. dnia następnego miesiąca, godzina 45-minutowa, trzy modele z praktyki, licencja od dziecka przy odpłatnej realizacji własnej [F]. Certyfikat, dokumenty dopuszczenia, KSeF, koszty podróży i raport merytoryczny po cyklu nie są funkcjami tej wersji.

## Wizja

Po spełnieniu trzech kryteriów sukcesu kolejny nazwany przyrost to zlecenia administratora od stycznia 2027 [OD]. Moduł umów ma cel gotowości na koniec 2026, zostaje [OD] i poza briefem v1; w dniu 13.12.2026 do tego terminu zostaje mniej niż 3 tygodnie, więc wymaga potwierdzenia lub replanu z właścicielem. Integracje zostają za eksportem, dopóki ta decyzja się nie zmieni [OD].

## Założenia

Przepisane z discovery. Tu nie stają się faktami. Blokada konta i konfiguracja stawki zeszły z tej listy: właściciel wyłączył obie z v1 (są w tabeli poza zakresem, jako [OD]).

- [Z] Administrator widzi datę rejestracji.
- [Z] Administrator widzi placówki wszystkich trenerów.
- [Z] Placówka nie jest użytkownikiem systemu.
- [Z] Brak kodu pocztowego; jedno pole e-mail.
- [Z] Jeden raport na trenera na miesiąc.
- [Z] Warsztat nie przechodzi na kolejny miesiąc.
- [Z] Przy realizacji własnej brak pliku potwierdzenia = brakujące dane: wersję roboczą można zapisać, raportu nie można przesłać.
- [Z] Kanał powiadomień: e-mail; przypomnienie np. 1. dnia miesiąca.
- [Z] Przypomnienia obejmują raporty zaległe.
- [Z] Format eksportu: Excel (.xlsx).

## Rozstrzygnięcia (2026-12-13)

Właściciel zamknął poniższą listę. Status briefu: accepted (akceptacja 2026-12-13). Numery to dawne pytania otwarte.

1. **Blokada konta i konfiguracja stawki.** Nie w v1. Obie rzeczy są [OD].
2. **Plik potwierdzenia.** Dotyczy wyłącznie realizacji własnej (nieodpłatnej i odpłatnej). Dla zlecenia KF potwierdzenie generuje Fundacja — trener nie załącza pliku.
3. **Godziny zlecenia KF bez danych wrażliwych.** Rozliczenie na podstawie umowy zlecenia jest w planie. Dane osobowe (np. PESEL i inne dane wrażliwe) zbiera Fundacja poza panelem. Trener nie podaje ich w profilu. Profil = dane firmowe. Panel ewidencjonuje godziny i dzieci.
4. **Miesiąc rejestracji a „zaległe”.** Miesiąc rejestracji to zwykły obowiązek raportowy, nie zaległy. „Zaległe” = wyłącznie miesiące 2026 sprzed miesiąca rejestracji.
5. **Rok modułu umów.** Cel: koniec 2026. Moduł zostaje [OD] i poza zakresem briefu v1. Ryzyko: w chwili zapisu (13.12.2026) do końca 2026 zostaje mniej niż 3 tygodnie — termin wymaga potwierdzenia lub replanu z właścicielem.
6. **Treść wersji roboczej.** Administrator widzi tylko status, nie treść. Treść widzi dopiero po przesłaniu raportu.
7. **„Wszyscy trenerzy”.** Baza kryterium: lista trenerów Fundacji, którą dostarczy właściciel. W repozytorium publicznym co najwyżej liczba trenerów albo zanonimizowane identyfikatory; pełna lista jest poza repo. [OD] Oczekuje na dostarczenie listy.
8. **Trzy modele.** Panel obsługuje wszystkie trzy: zlecenie KF, nieodpłatna realizacja własna, odpłatna realizacja własna.
9. **Eksport per trener.** Miesięczne zestawienie obejmuje także trenerów z raportem zerowym oraz trenerów bez raportu, ze statusem (np. zerowy / brak).

Z tej listy nie zostało pytanie bez odpowiedzi. Odłożone tematy, które nie były na liście, są w tabeli zakresu.
