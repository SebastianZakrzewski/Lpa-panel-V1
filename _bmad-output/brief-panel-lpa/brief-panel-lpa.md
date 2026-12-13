---
title: "Brief produktu — panel LPA (pierwsza wersja)"
template: brief
status: draft
created: 2026-12-13
updated: 2026-12-13
sources:
  - ../discovery/discovery-sesja-01.md
---

# Brief produktu — panel LPA (pierwsza wersja)

Jedyna podstawa: [Discovery biznesowe LPA — sesja 01](../discovery/discovery-sesja-01.md). **[F]** fakt, **[Z]** założenie, **[OD]** otwarta decyzja. Stawka, dane osobowe i treść umowy zostają poza dokumentem. Status: draft do akceptacji właściciela. Projektowanie i implementacja ruszają po tej akceptacji.

## Podsumowanie

Fundacja pilnuje współpracy z trenerami ręcznie: warsztatów, potwierdzeń placówek, raportów miesięcznych i rozliczeń [F]. Pierwsza wersja panelu ma przejąć pilnowanie kompletności i terminów raportów oraz dać gotowe dane do rozliczeń [F].

Trener sam zakłada konto (aktywne od razu), wpisuje dane firmy, prowadzi swoje placówki i co miesiąc przesyła raport z warsztatami albo raport zerowy [F]. Opłata licencyjna liczy się tylko przy odpłatnej realizacji własnej [F]. Administrator na start czyta przesłane raporty i robi dwa eksporty; raportów nie akceptuje [F]. Księgowość nie ma roli [F].

Integracje, moduł umów i zlecenia zakładane przez administratora są poza tą wersją [OD]. Reguły oznaczone [Z] nie są faktami. Pytania na końcu zostają otwarte.

## Problem

[F] Fundacja administruje współpracą z trenerami ręcznie i ręcznie pilnuje procesu warsztatowego: warsztatów, potwierdzeń placówek, raportów miesięcznych i rozliczeń.

[F] Teza: system ma zastąpić ręczne pilnowanie kompletności i terminów raportowania trenerów oraz dać Fundacji gotowe dane do rozliczeń.

## Rozwiązanie

Trener składa miesięczny raport w panelu. Fundacja widzi kompletność i bierze dane do rozliczeń.

**Konto.** Rejestracja otwarta dla każdego; konto aktywne automatycznie [F]. [OD] Aktywacja przez administratora — odłożona. Profil na start: wyłącznie dane firmy (nazwa, NIP, adres) [F]. [OD] PESEL i adres zamieszkania na umowę zlecenie — na start nie zbieramy.

**Placówka.** Trener widzi i wybiera tylko swoje [F]. [Z] Administrator widzi placówki wszystkich trenerów. [Z] Placówka nie jest użytkownikiem systemu. Pola [F]: nazwa; rodzaj (szkoła / placówka edukacyjna albo organizacja / klub); miejscowość; ulica i numer; osoba kontaktowa i jej telefon; e-mail osoby kontaktowej lub placówki; notatka. Obowiązkowe [F]: nazwa, rodzaj, miejscowość i co najmniej jeden kontakt (telefon albo e-mail). [Z] Brak kodu pocztowego; jedno pole e-mail. Placówka z brakami jest oznaczona i blokuje przesłanie raportu [F].

**Raport.** [Z] Jeden na trenera na miesiąc. Od 1 do N warsztatów [F] albo raport zerowy („brak warsztatów”), z tymi samymi terminami i oznaczeniami [F]. Etapy [F]: wersja robocza → przesłany. Administrator nie akceptuje i nie odsyła. Wersję roboczą można zapisać z brakami. [OD] Edycja przesłanego raportu — odłożona; poprawki poza systemem.

**Warsztat.** Placówka z listy trenera [F]. Daty: od jednego do kilku dni, w obrębie miesiąca raportu [F]. [Z] Warsztat nie przechodzi na kolejny miesiąc. Godzina = 45-minutowa lekcja [F]. W modelu zlecenia warsztat wpisuje sam trener [F]. [OD] Zlecenia administratora (trener + placówka, wpis w raporcie trenera) — od stycznia 2027.

| Model | Godziny | Dzieci | Potwierdzenie | Pieniądze |
|---|---|---|---|---|
| Zlecenie Kaminski Foundation | tak | tak | nie; generuje je Fundacja | Fundacja płaci trenerowi za godziny |
| Nieodpłatna realizacja własna (zgodnie z umową partnerstwa i certyfikacji) | nie | tak | tak; plik od trenera | brak opłat |
| Odpłatna realizacja własna (zgodnie z umową partnerstwa i certyfikacji) | nie | tak | tak; plik od trenera | placówka płaci trenerowi; trener płaci Fundacji licencję od dziecka |

[Z] Brak pliku potwierdzenia = brak danych: zapis roboczy tak, przesłanie nie. W modelu zlecenia pliku od trenera nie ma [F]. Oba zdania zostają; pytanie 2 ich nie skleja.

**Licencja** [F]: automatycznie, tylko odpłatna realizacja własna, liczba dzieci × stawka za dziecko. Wartość stawki poza repozytorium. [Z] Stawka konfigurowalna przez administratora, nie zaszyta na stałe.

**Terminy** [F]. Po 5. dniu następnego miesiąca raport jest „spóźniony”, bez blokady. Trener dostaje przypomnienie o obowiązku i powiadomienie o spóźnieniu. [Z] Kanał: e-mail; przypomnienie np. 1. dnia miesiąca. Obowiązek od miesiąca rejestracji. Jednorazowo w 2026: raporty za miesiące 2026 sprzed rejestracji, oznaczone „zaległe” (osobno od „spóźnionych”), obowiązkowe (zerowy albo z warsztatami). [Z] Przypomnienia obejmują zaległe. Trener zarejestrowany w 2027 nie raportuje za 2026.

| Wymiar | Wartości |
|---|---|
| Etap | wersja robocza / przesłany / brak (raport niezałożony) |
| Rodzaj | z warsztatami / zerowy |
| Termin | w terminie / spóźniony / zaległy (2026, sprzed rejestracji) |

Raport może być naraz np. przesłany, zerowy i zaległy [F].

```mermaid
flowchart LR
  brak[Brak raportu] --> robocza[Wersja robocza]
  robocza --> przeslany[Przesłany]
```

„Spóźniony” i „zaległy” są wymiarem terminu. Nie zmieniają etapu i nie blokują przesłania [F].

**Administrator** [F]. Ekran główny: tabela trenerzy × miesiące, status w komórce. Odczyt przesłanych raportów, bez akceptacji i bez edycji. Eksport za wybrany miesiąc. [Z] Excel (.xlsx). [Z] Widzi datę rejestracji.

1. Lista warsztatów — wiersz na warsztat: trener, placówka, daty, model, liczba dzieci, godziny, naliczona opłata.
2. Zestawienie per trener — wiersz na trenera za miesiąc: suma godzin (zlecenie), suma dzieci i kwota licencji (odpłatna), suma dzieci (nieodpłatna).

## Co wyróżnia panel

Discovery stawia panel naprzeciw ręcznego pilnowania. Przewaga pierwszej wersji: oznaczanie braków i terminów oraz zestawienie do rozliczeń z eksportu, zamiast zbierania raportów mailem i ręcznej pracy [F].

- Osoba bez certyfikatu LPA może złożyć raport, bo rejestracja go nie sprawdza. Data rejestracji i blokada konta to założenie [Z]; rola administratora na start to odczyt i eksport [F].
- W panelu są liczby dzieci, nie ich dane osobowe. Kontakty kierowników placówek to dane osób trzecich; zbierane jest minimum (RODO) [F].
- Zlecenie wpisuje tylko trener, więc na start nie ma duplikatu zlecenia [F]. Duplikat wraca wraz ze zleceniami administratora [OD].
- Umowa opisuje dwa modele. W praktyce są trzy i wszystkie trzy są w tabeli [F].

## Dla kogo

| Kto | Pierwsza wersja |
|---|---|
| Trener | [F] Rejestruje się, uzupełnia profil, prowadzi swoje placówki, składa raporty. |
| Administrator panelu (pracownik Fundacji) | [F] Tylko odczyt przesłanych raportów i eksport. |
| Księgowość | [F] Bez własnej roli. [OD] Rola odłożona. |
| Placówka | [Z] Nie jest użytkownikiem; potwierdzenie wgrywa trener. [F] W zleceniu potwierdzenie generuje Fundacja. |

## Kryteria sukcesu

[F] Bez dodatkowych progów.

1. Wszyscy trenerzy raportują w panelu.
2. Administrator nie zbiera już raportów mailem.
3. Zestawienie do rozliczeń powstaje jednym kliknięciem zamiast ręcznej pracy.

Lista, wobec której liczyć „wszystkich trenerów”, w discovery nie pada. Zostaje pytaniem 7.

## Zakres

Funkcje wskazane przez klienta [F]:

1. Rejestracja i logowanie trenerów.
2. Profil trenera i dane do faktur — na start wyłącznie dane firmy [F].
3. Dodawanie placówek wraz z danymi kontaktowymi.
4. Raportowanie warsztatów w podziale na miesiące, w tym raport zerowy [F].
5. Wersje robocze i oznaczanie brakujących danych.
6. Automatyczne naliczanie opłat licencyjnych — tylko odpłatna realizacja własna [F].
7. Panel administracyjny: na start odczyt przesłanych raportów i eksport [F].

Poza zakresem [OD]:

| Temat | Stan |
|---|---|
| Integracje (Bitrix, KSeF i inne) | odłożone; dane wychodzą eksportem |
| Moduł umów (dokumenty dopuszczające, umowy) | w MVP później („do końca roku” — rok do doprecyzowania) |
| Rola księgowości | odłożona |
| Aktywacja trenera przez administratora | odłożona; na start aktywacja automatyczna |
| Edycja przesłanego raportu | odłożona; poprawki poza systemem |
| Dane trenerów na umowie zlecenie | odłożone; na start tylko dane firmy |
| Zlecenia zakładane przez administratora | planowane od stycznia 2027 |
| Raport merytoryczny po cyklu, koszty podróży, listy obecności, ankiety | nieomówione; poza listą priorytetową |

Z kontekstu umowy w tej wersji zostają: raport do 5. dnia następnego miesiąca, godzina 45-minutowa, trzy modele z praktyki, licencja od dziecka przy odpłatnej realizacji własnej [F]. Certyfikat, dokumenty dopuszczenia, KSeF, koszty podróży i raport merytoryczny po cyklu nie są funkcjami tej wersji.

## Wizja

Po spełnieniu trzech kryteriów sukcesu kolejny nazwany przyrost to zlecenia administratora od stycznia 2027 [OD]. Moduł umów jest później, bez ustalonego roku [OD]. Integracje zostają za eksportem, dopóki ta decyzja się nie zmieni [OD].

## Założenia

Przepisane z discovery. Tu nie stają się faktami.

- [Z] Administrator widzi datę rejestracji i może ręcznie zablokować konto (propozycja Mary; ma ograniczać ryzyko otwartej rejestracji).
- [Z] Administrator widzi placówki wszystkich trenerów.
- [Z] Placówka nie jest użytkownikiem systemu; jej potwierdzenie trener wgrywa jako plik.
- [Z] Brak kodu pocztowego; jedno pole e-mail.
- [Z] Jeden raport na trenera na miesiąc.
- [Z] Warsztat nie przechodzi na kolejny miesiąc.
- [Z] Brak pliku potwierdzenia = brakujące dane: wersję roboczą można zapisać, raportu nie można przesłać.
- [Z] Stawka konfigurowalna przez administratora (nie zaszyta w kodzie); wartość stawki poza repo.
- [Z] Kanał powiadomień: e-mail; przypomnienie np. 1. dnia miesiąca.
- [Z] Przypomnienia obejmują raporty zaległe.
- [Z] Format eksportu: Excel (.xlsx).

## Pytania do właściciela

Poniższe punkty nie składają się w jedną regułę. Brief ich nie rozstrzyga. Dopóki właściciel ich nie zamknie, status zostaje draft.

1. **Zapis przy roli „tylko odczyt”.** [F] Administrator na start tylko czyta przesłane raporty i eksportuje. [Z] Może zablokować konto. [Z] Konfiguruje stawkę. Czy blokada i zmiana stawki wchodzą do pierwszej wersji?
2. **Plik potwierdzenia.** [Z] Potwierdzenie wgrywa trener. [F] W zleceniu generuje je Fundacja. Czy plik od trenera jest tylko przy realizacji własnej (nieodpłatnej i odpłatnej)?
3. **Godziny zlecenia bez danych osoby.** Model „Zlecenie Kaminski Foundation” jest w zakresie [F]. PESEL i adres zamieszkania są poza startem [OD]. Czy raport godzin w tym modelu idzie bez tych danych, a rozliczenie osobowe zostaje poza panelem?
4. **Miesiąc rejestracji a „zaległe”.** [F] Obowiązek zaczyna się od miesiąca rejestracji. [F] W 2026 raportowane są też miesiące 2026 sprzed rejestracji, jako „zaległe”. Czy miesiąc rejestracji jest zwykłym obowiązkiem, a „zaległe” to tylko wcześniejsze miesiące 2026?
5. **Rok modułu umów.** Discovery mówi „do końca roku” i każe doprecyzować który. Koniec 2026 czy koniec 2027?
6. **Treść wersji roboczej.** [F] Komórka tabeli ma status, w tym wersję roboczą i „brak”. [F] Odczyt opisany jest dla raportów przesłanych. Czy administrator widzi treść roboczą, czy tylko status?
7. **„Wszyscy trenerzy”.** [F] Sukces: wszyscy trenerzy raportują w panelu. [F] Rejestracja jest otwarta i nie sprawdza certyfikatu. Względem jakiej listy mierzyć „wszystkich”?
8. **Dwa modele w umowie, trzy w praktyce.** [F] Oba zdania są w discovery, a tabela ma trzy modele. Czy pierwsza wersja obsługuje wszystkie trzy, w tym nieodpłatną realizację własną?
9. **Wiersze bez warsztatów w eksporcie per trener.** [F] Zestawienie to wiersz na trenera za miesiąc z sumami. Discovery nie mówi, czy wiersz dostaje trener z raportem zerowym i trener bez raportu. Czy eksport ma ich obejmować?
