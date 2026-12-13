---
title: "Discovery biznesowe LPA — sesja 01"
status: zamkniete-dla-zakresu-priorytetowego
agent: bmad-agent-analyst (Mary)
date: 2026-12-13
---

# Discovery biznesowe LPA — sesja 01

> Wynik sesji discovery z Mary (`bmad-agent-analyst`). Podstawa do product briefu.
> Repozytorium jest publiczne: tu trafiają wyłącznie wnioski. Umowa partnerska, dane osobowe pracowników Fundacji,
> dane kontaktowe, numer konta i dokładne stawki pozostają poza repozytorium.
>
> Oznaczenia: **[F]** fakt potwierdzony przez właściciela projektu lub klienta · **[Z]** założenie do potwierdzenia ·
> **[OD]** otwarta decyzja (świadomie odłożona).

## 1. Problem

[F] Fundacja administruje współpracą z trenerami **ręcznie** i ręcznie pilnuje procesu warsztatowego:
warsztatów, potwierdzeń placówek, raportów miesięcznych i rozliczeń.

Teza: system ma zastąpić ręczne **pilnowanie kompletności i terminów** raportowania trenerów
oraz dać Fundacji gotowe dane do rozliczeń.

## 2. Kontekst z umowy partnerskiej (wzór V3, poza repo)

- Trener ma certyfikat LPA (bezterminowy) i prowadzi warsztaty dla dzieci i młodzieży w placówkach.
- Raport miesięczny do **5. dnia następnego miesiąca**.
- Dopuszczenie trenera: zaświadczenie o niekaralności i weryfikacja w rejestrze sprawców przestępstw seksualnych.
- Rozliczenia: B2B (KSeF) lub umowa zlecenie; zwrot kosztów podróży wg limitów; raport merytoryczny po cyklu.
- Umowa opisuje dwa modele współpracy; w praktyce są **trzy** (pkt 5).

## 3. Priorytetowe funkcjonalności wskazane przez klienta [F]

1. Rejestracja i logowanie trenerów.
2. Profil trenera i dane do faktur.
3. Dodawanie placówek wraz z danymi kontaktowymi.
4. Raportowanie warsztatów w podziale na miesiące.
5. Zapisywanie wersji roboczych i oznaczanie brakujących danych.
6. Automatyczne naliczanie opłat licencyjnych.
7. Panel administracyjny z dostępem do danych i możliwością ich eksportu.

## 4. Role

- [F] **Trener** — rejestruje się, uzupełnia profil, zarządza swoimi placówkami, składa raporty.
- [F] **Administrator panelu** (pracownik Fundacji) — na start odczyt **treści** przesłanych raportów, **status** wersji roboczej (bez jej treści) i **eksport**. Bez blokady konta i bez konfiguracji stawki (obie [OD], nie w v1).
- [F] Księgowość — na start **bez własnej roli** [OD].
- [Z] Placówka nie jest użytkownikiem systemu.
- [F] Plik potwierdzenia od kierownika lub właściciela placówki dotyczy wyłącznie realizacji własnej (nieodpłatnej i odpłatnej). Dla zlecenia KF potwierdzenie generuje Fundacja — trener nie załącza pliku. Rozstrzygnięte 2026-12-13.

## 5. Model domeny

### Trener i rejestracja
- [F] Rejestracja otwarta dla każdego; konto **aktywne automatycznie** po rejestracji.
- [OD] Aktywacja trenera przez administratora.
- [Z] Administrator widzi datę rejestracji.
- [OD] Ręczna blokada konta przez administratora — nie w v1. Rozstrzygnięte 2026-12-13.
- [F] Profil: na start **wyłącznie dane firmy** (nazwa, NIP, adres).
- [F] Trener w panelu nie podaje PESEL ani innych danych wrażliwych — na chwilę obecną. Rozstrzygnięte 2026-12-13.
- [F] Rozliczenie zlecenia KF na podstawie umowy zlecenia jest w planie. Dane osobowe (np. PESEL i inne dane wrażliwe) zbiera Fundacja poza panelem. Panel przy zleceniu ewidencjonuje godziny i dzieci.

### Placówka
- [F] Pola: nazwa; rodzaj (szkoła / placówka edukacyjna **lub** organizacja / klub); miejscowość; ulica i numer;
  osoba kontaktowa (np. właściciel lub kierownik) i jej telefon; e-mail osoby kontaktowej lub placówki; notatka.
- [F] Obowiązkowe: nazwa, rodzaj, miejscowość i co najmniej jeden kontakt (telefon **lub** e-mail). Pozostałe opcjonalne.
- [F] Placówka z brakami jest oznaczona i **blokuje przesłanie raportu**.
- [F] Trener widzi i wybiera **tylko swoje** placówki. [Z] Administrator widzi placówki wszystkich trenerów.
- [Z] Brak kodu pocztowego; jedno pole e-mail.

### Raport miesięczny
- [Z] Jeden raport na trenera na miesiąc.
- [F] Raport zawiera **od 1 do N warsztatów**.
- [F] **Raport zerowy**: brak warsztatów w miesiącu → trener przesyła raport „brak warsztatów”;
  podlega tym samym terminom i oznaczeniom.
- [F] Etapy: **wersja robocza** → **przesłany**. Administrator nie akceptuje i nie odsyła raportów.
- [OD] Edycja przesłanego raportu przez trenera; na razie poprawki obsługuje Fundacja poza systemem.

### Warsztat (pozycja raportu)
- [F] Placówka (z listy trenera).
- [F] Zakres dat: od jednego do kilku dni, wybierany w obrębie miesiąca raportu.
  [Z] Warsztat nie przechodzi na kolejny miesiąc.
- [F] Model współpracy (jeden z trzech) i liczby zależne od modelu:

| Model | Liczba godzin | Liczba dzieci | Potwierdzenie placówki | Przepływ pieniędzy |
|---|---|---|---|---|
| Zlecenie Kaminski Foundation | tak | tak | nie (generuje je Fundacja) | Fundacja płaci trenerowi za godziny |
| Nieodpłatna realizacja własna (zgodnie z umową partnerstwa i certyfikacji) | nie | tak | tak (plik od trenera) | brak opłat |
| Odpłatna realizacja własna (zgodnie z umową partnerstwa i certyfikacji) | nie | tak | tak (plik od trenera) | placówka płaci trenerowi; trener płaci Fundacji licencję od dziecka |

- [F] Godzina = 45-minutowa lekcja (z umowy).
- [Z] Przy realizacji własnej brak pliku potwierdzenia = brakujące dane: wersję roboczą można zapisać, ale nie można przesłać raportu.
- [F] Na start warsztat w modelu zlecenia wpisuje **sam trener**.
- [OD] Zakładanie zleceń przez administratora (przypisanie trenera i placówki) z automatycznym pojawieniem się
  w raporcie trenera — planowane od **stycznia 2027**.

### Opłata licencyjna
- [F] Naliczana automatycznie **tylko** dla odpłatnej realizacji własnej: liczba dzieci × stawka za dziecko.
- [F] Wartość stawki poza repo.
- [OD] Konfiguracja stawki przez administratora — nie w v1. Rozstrzygnięte 2026-12-13.

## 6. Terminy, zaległości i powiadomienia

- [F] Raport przesłany po 5. dniu następnego miesiąca otrzymuje oznaczenie **„spóźniony”** (bez blokady).
- [F] Trener dostaje **przypomnienie** o obowiązku przesłania raportu oraz **powiadomienie o spóźnieniu**.
  [Z] Kanał: e-mail; przypomnienie np. 1. dnia miesiąca.
- [F] Obowiązek raportowania zaczyna się od **miesiąca rejestracji**.
- [F] Miesiąc rejestracji to zwykły obowiązek raportowy, nie zaległy. Rozstrzygnięte 2026-12-13.
- [F] Jednorazowo dla **roku 2026**: nowy trener składa raporty za wszystkie miesiące 2026 sprzed miesiąca rejestracji.
  „Zaległe” = wyłącznie te miesiące (odrębnie od „spóźnionych”). Rozstrzygnięte 2026-12-13.
- [F] Raporty zaległe są **obowiązkowe**: raport zerowy albo raport z warsztatami. [Z] Obejmują je przypomnienia.
- [F] Trener zarejestrowany w 2027 nie raportuje za 2026.

### Wymiary statusu raportu (uporządkowanie)
- **Etap:** wersja robocza / przesłany (oraz „brak” — raport niezałożony).
- **Rodzaj:** z warsztatami / zerowy.
- **Termin:** w terminie / spóźniony / zaległy (2026, sprzed miesiąca rejestracji).

Raport może mieć jednocześnie np. etap „przesłany”, rodzaj „zerowy” i termin „zaległy”.

## 7. Panel administratora

- [F] Ekran główny: **tabela trenerzy × miesiące** ze statusem raportu w każdej komórce.
- [F] Odczyt **treści** raportów dopiero po przesłaniu (bez akceptacji, bez edycji).
- [F] Wersja robocza: administrator widzi tylko **status**, nie treść. Rozstrzygnięte 2026-12-13.
- [F] Eksport, filtrowany po miesiącu, dwa zestawienia:
  1. **Lista warsztatów** — wiersz na warsztat: trener, placówka, daty, model, liczba dzieci, godziny, naliczona opłata.
  2. **Zestawienie per trener** — wiersz na trenera za miesiąc: suma godzin (zlecenie), suma dzieci i kwota licencji
     (odpłatna), suma dzieci (nieodpłatna). Obejmuje także trenerów z raportem zerowym oraz trenerów bez raportu,
     ze statusem (np. zerowy / brak). Rozstrzygnięte 2026-12-13.
- [Z] Format: Excel (.xlsx).

## 8. Kryteria sukcesu [F]

1. Wszyscy trenerzy raportują w panelu. Baza: lista trenerów Fundacji, którą dostarczy właściciel.
   W repozytorium publicznym co najwyżej liczba trenerów albo zanonimizowane identyfikatory; pełna lista jest poza repo.
   [OD] Oczekuje na dostarczenie listy. Rozstrzygnięte 2026-12-13 co do źródła listy.
2. Administrator nie zbiera już raportów mailem.
3. Zestawienie do rozliczeń powstaje jednym kliknięciem zamiast ręcznej pracy.

## 9. Poza zakresem na start / otwarte decyzje [OD]

| Temat | Stan |
|---|---|
| Integracje zewnętrzne (Bitrix, KSeF i inne) | odłożone; dane wychodzą eksportem |
| Moduł umów (dokumenty dopuszczające, umowy) | [OD] poza zakresem briefu v1; cel gotowości: koniec 2026. Ryzyko: w chwili zapisu (13.12.2026) do końca 2026 zostaje mniej niż 3 tygodnie — termin wymaga potwierdzenia lub replanu z właścicielem. Rozstrzygnięte 2026-12-13 co do roku |
| Rola księgowości | odłożona |
| Aktywacja trenera przez administratora | odłożona; na start aktywacja automatyczna |
| Blokada konta przez administratora | [OD] nie w v1. Rozstrzygnięte 2026-12-13 |
| Edycja przesłanego raportu | odłożona; poprawki poza systemem |
| Dane wrażliwe trenera w profilu (PESEL i inne) | [F] nie w panelu; zbiera je Fundacja poza panelem. Rozstrzygnięte 2026-12-13 |
| Konfiguracja stawki przez administratora | [OD] nie w v1. Rozstrzygnięte 2026-12-13. Wartość stawki poza repo |
| Zlecenia zakładane przez administratora | planowane od stycznia 2027 |
| Raport merytoryczny po cyklu, koszty podróży, listy obecności, ankiety | nieomówione; poza listą priorytetową |

## 10. Ryzyka i uwagi

- **Otwarta rejestracja:** raport może złożyć osoba bez certyfikatu. Widok daty rejestracji zostaje [Z].
  Blokada konta nie wchodzi do v1 [OD].
- **Dane osobowe:** system przechowuje liczby dzieci, nie ich dane osobowe. Dane kontaktowe kierowników placówek
  to dane osób trzecich — zbieramy minimum (RODO). PESEL i inne dane wrażliwe trenera zostają poza panelem [F].
- **Duplikaty zleceń:** wyeliminowane na start (zlecenia wpisuje tylko trener); wrócą przy zleceniach od administratora.
- **Moduł umów:** cel gotowości to koniec 2026, ale w dniu 13.12.2026 zostaje mniej niż 3 tygodnie.
  Termin wymaga potwierdzenia lub replanu z właścicielem [OD].
- **Trzy modele:** panel obsługuje zlecenie KF, nieodpłatną realizację własną i odpłatną realizację własną [F].
  Rozstrzygnięte 2026-12-13.

## 11. Następny krok

Product brief (status accepted, akceptacja 2026-12-13) jest w [`_bmad-output/brief-panel-lpa/brief-panel-lpa.md`](../brief-panel-lpa/brief-panel-lpa.md).
Pytania z briefu właściciel zamknął 2026-12-13; status briefu: accepted.
Projektowanie systemu i implementacja dopiero po tej akceptacji.

## 12. Ustalenia właściciela (2026-12-13)

Te same rozstrzygnięcia są w briefie. Tu skrót, żeby discovery nie zostało w tyle.

1. [OD] Blokada konta przez administratora — nie w v1.
2. [OD] Konfiguracja stawki przez administratora — nie w v1. Wartość stawki poza repo.
3. [F] Plik potwierdzenia placówki tylko przy realizacji własnej (nieodpłatnej i odpłatnej). Przy zleceniu KF generuje go Fundacja; trener nie załącza pliku.
4. [F] Rozliczenie zlecenia KF na umowie zlecenia jest w planie. Dane wrażliwe zbiera Fundacja poza panelem. Trener nie podaje ich w profilu. Profil = dane firmowe. Panel ewidencjonuje godziny i dzieci.
5. [F] Miesiąc rejestracji to zwykły obowiązek raportowy, nie zaległy. „Zaległe” = wyłącznie miesiące 2026 sprzed miesiąca rejestracji.
6. [OD] Moduł umów: cel koniec 2026, poza zakresem briefu v1. Ryzyko: 13.12.2026 to mniej niż 3 tygodnie do końca roku — potwierdzenie lub replan z właścicielem.
7. [F] Administrator widzi u raportu roboczego tylko status, nie treść. Treść dopiero po przesłaniu.
8. [OD] Baza „wszyscy trenerzy”: lista trenerów Fundacji od właściciela, jeszcze niedostarczona. W repo co najwyżej liczba albo zanonimizowane identyfikatory; pełna lista poza repo.
9. [F] Panel obsługuje wszystkie trzy modele warsztatów.
10. [F] Eksport per trener obejmuje raport zerowy i brak raportu, ze statusem (np. zerowy / brak).
