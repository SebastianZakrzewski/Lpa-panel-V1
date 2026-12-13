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
- [F] **Administrator panelu** (pracownik Fundacji) — na start **tylko odczyt** przesłanych raportów i **eksport**.
- [F] Księgowość — na start **bez własnej roli** [OD].
- [Z] Placówka nie jest użytkownikiem systemu; jej potwierdzenie trener wgrywa jako plik.

## 5. Model domeny

### Trener i rejestracja
- [F] Rejestracja otwarta dla każdego; konto **aktywne automatycznie** po rejestracji.
- [OD] Aktywacja trenera przez administratora.
- [Z] Administrator widzi datę rejestracji i może ręcznie zablokować konto (propozycja Mary, ogranicza ryzyko otwartej rejestracji).
- [F] Profil: na start **wyłącznie dane firmy** (nazwa, NIP, adres).
- [OD] Dane trenerów na umowie zlecenie (PESEL, adres zamieszkania) — świadomie nie zbieramy na start.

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
- [Z] Brak pliku potwierdzenia = brakujące dane: wersję roboczą można zapisać, ale nie można przesłać raportu.
- [F] Na start warsztat w modelu zlecenia wpisuje **sam trener**.
- [OD] Zakładanie zleceń przez administratora (przypisanie trenera i placówki) z automatycznym pojawieniem się
  w raporcie trenera — planowane od **stycznia 2027**.

### Opłata licencyjna
- [F] Naliczana automatycznie **tylko** dla odpłatnej realizacji własnej: liczba dzieci × stawka za dziecko.
- [Z] Stawka konfigurowalna przez administratora (nie zaszyta w kodzie); wartość stawki poza repo.

## 6. Terminy, zaległości i powiadomienia

- [F] Raport przesłany po 5. dniu następnego miesiąca otrzymuje oznaczenie **„spóźniony”** (bez blokady).
- [F] Trener dostaje **przypomnienie** o obowiązku przesłania raportu oraz **powiadomienie o spóźnieniu**.
  [Z] Kanał: e-mail; przypomnienie np. 1. dnia miesiąca.
- [F] Obowiązek raportowania zaczyna się od **miesiąca rejestracji**.
- [F] Jednorazowo dla **roku 2026**: nowy trener składa raporty za wszystkie miesiące 2026 sprzed rejestracji.
  Te miesiące są oznaczone jako **„zaległe”** (odrębnie od „spóźnionych”).
- [F] Raporty zaległe są **obowiązkowe**: raport zerowy albo raport z warsztatami. [Z] Obejmują je przypomnienia.
- [F] Trener zarejestrowany w 2027 nie raportuje za 2026.

### Wymiary statusu raportu (uporządkowanie)
- **Etap:** wersja robocza / przesłany (oraz „brak” — raport niezałożony).
- **Rodzaj:** z warsztatami / zerowy.
- **Termin:** w terminie / spóźniony / zaległy (2026, sprzed rejestracji).

Raport może mieć jednocześnie np. etap „przesłany”, rodzaj „zerowy” i termin „zaległy”.

## 7. Panel administratora

- [F] Ekran główny: **tabela trenerzy × miesiące** ze statusem raportu w każdej komórce.
- [F] Odczyt przesłanych raportów (bez akceptacji, bez edycji).
- [F] Eksport, filtrowany po miesiącu, dwa zestawienia:
  1. **Lista warsztatów** — wiersz na warsztat: trener, placówka, daty, model, liczba dzieci, godziny, naliczona opłata.
  2. **Zestawienie per trener** — wiersz na trenera za miesiąc: suma godzin (zlecenie), suma dzieci i kwota licencji
     (odpłatna), suma dzieci (nieodpłatna).
- [Z] Format: Excel (.xlsx).

## 8. Kryteria sukcesu [F]

1. Wszyscy trenerzy raportują w panelu.
2. Administrator nie zbiera już raportów mailem.
3. Zestawienie do rozliczeń powstaje jednym kliknięciem zamiast ręcznej pracy.

## 9. Poza zakresem na start / otwarte decyzje [OD]

| Temat | Stan |
|---|---|
| Integracje zewnętrzne (Bitrix, KSeF i inne) | odłożone; dane wychodzą eksportem |
| Moduł umów (dokumenty dopuszczające, umowy) | w MVP później („do końca roku” — doprecyzować który) |
| Rola księgowości | odłożona |
| Aktywacja trenera przez administratora | odłożona; na start aktywacja automatyczna |
| Edycja przesłanego raportu | odłożona; poprawki poza systemem |
| Dane trenerów na umowie zlecenie | odłożone; na start tylko dane firmy |
| Zlecenia zakładane przez administratora | planowane od stycznia 2027 |
| Raport merytoryczny po cyklu, koszty podróży, listy obecności, ankiety | nieomówione; poza listą priorytetową |

## 10. Ryzyka i uwagi

- **Otwarta rejestracja:** raport może złożyć osoba bez certyfikatu; łagodzone widokiem daty rejestracji i blokadą konta [Z].
- **Dane osobowe:** system przechowuje liczby dzieci, nie ich dane osobowe. Dane kontaktowe kierowników placówek
  to dane osób trzecich — zbieramy minimum (RODO).
- **Duplikaty zleceń:** wyeliminowane na start (zlecenia wpisuje tylko trener); wrócą przy zleceniach od administratora.

## 11. Następny krok

Product brief na podstawie tego dokumentu (Mary → `bmad-facilitate`), zapisany w `_bmad-output/`.
Projektowanie systemu i implementacja dopiero po akceptacji właściciela.
