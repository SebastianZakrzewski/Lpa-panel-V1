---
title: "Discovery biznesowe LPA — sesja 01 (stan roboczy)"
status: w-toku
agent: bmad-agent-analyst (Mary)
date: 2026-12-13
---

# Discovery biznesowe LPA — sesja 01

> Dokument roboczy z sesji discovery z Mary (`bmad-agent-analyst`). To **nie jest** jeszcze product brief.
> Repozytorium jest publiczne: tu trafiają wyłącznie wnioski. Umowa partnerska, dane osobowe pracowników Fundacji,
> dane kontaktowe, numer konta i dokładne stawki pozostają poza repozytorium.

## 1. Problem (wg właściciela projektu)

Fundacja administruje współpracą z trenerami (przyszłymi użytkownikami systemu) **ręcznie** i ręcznie pilnuje
całego procesu warsztatowego: organizacji warsztatów, zgód placówek, raportów miesięcznych i rozliczeń.

## 2. Fakty zweryfikowane

Źródła: wypowiedź właściciela projektu (2026-12-13) oraz wzór umowy partnerskiej trenera LPA (wersja V3, poza repo).

1. **Trener** ma certyfikat LPA (bezterminowy, bezpłatny) i prowadzi warsztaty dla dzieci i młodzieży.
2. **Warsztat** to zdarzenie prowadzone w **placówce** (miejsce realizacji, np. szkoła).
3. Istnieją **dwa typy warsztatów** z przeciwnym przepływem pieniędzy:
   - **zlecony przez Fundację**: Fundacja dostarcza zlecenie i materiały, płaci trenerowi stawkę godzinową
     (godzina = 45-minutowa lekcja);
   - **organizowany samodzielnie przez trenera**: trener zdobywa placówkę, drukuje materiały
     i płaci Fundacji opłatę licencyjną **od każdego dziecka** (Fundacja wystawia fakturę w KSeF).
4. Przy warsztacie samodzielnym trener musi uzyskać **zgodę kierownika/właściciela placówki** i przekazać ją Fundacji.
5. **Raport miesięczny** do 5. dnia miesiąca (placówka, miesiąc, liczba dzieci), wg umowy przez **Bitrix**.
   Przy warsztatach samodzielnych liczba dzieci musi być potwierdzona podpisem kierownika placówki.
6. Po każdym cyklu trener wysyła mailem **raport merytoryczny** (ustalony format tematu).
7. **Dopuszczenie trenera** wymaga zaświadczenia o niekaralności (KRK) i weryfikacji w rejestrze sprawców
   przestępstw na tle seksualnym.
8. **Rozliczenie** trenera: B2B (faktura w KSeF, termin 14 dni) albo umowa zlecenie (osobna umowa na każde zlecenie,
   kwestionariusz osobowy, wypłata w 7 dni od rachunku).
9. **Zwrot kosztów podróży** wg limitów, na podstawie faktur/biletów: zestawienie Excel + PDF mailem,
   akceptacja mailowa, potem oryginały pocztą.
10. Obowiązki trenera obejmują też listy obecności i ankiety.
11. Dane dotyczą m.in. **dzieci (osób małoletnich)** — RODO ma znaczenie od początku.

## 3. Teza robocza (założenie, NIE fakt)

Problemem nie jest jeden proces, tylko **pilnowanie kompletności i terminów w całym cyklu życia trenera**:
dokumenty dopuszczające → warsztat (zlecony lub samodzielny, ze zgodą placówki) → raporty → rozliczenie i koszty podróży.

## 4. Słabe punkty / sprzeczności do wyjaśnienia

- **Bitrix:** umowa mówi, że raporty miesięczne idą już przez Bitrix, a właściciel opisuje proces jako ręczny.
  Czy Bitrix jest faktycznie używany? Jeśli tak, co w nim nie działa?
- Nie wiadomo jeszcze, które kroki bolą Fundację najbardziej (czas, błędy, spóźnienia, brak wglądu).
- Umowa opisuje stan prawny; realny proces może się od niej różnić.

## 5. Otwarte pytania (kolejność rozmowy)

1. **[TERAZ]** Czy Fundacja używa dziś Bitrixa do raportów trenerów? Co w nim nie działa?
2. Użytkownicy i role: kto po stronie Fundacji obsługuje trenerów? Czy placówki mają być użytkownikami systemu?
3. Pełny cykl życia trenera — gdzie dziś są dokumenty i kto czego pilnuje?
4. Które kroki są najbardziej bolesne i ile kosztują (czas, liczba trenerów, liczba warsztatów miesięcznie)?
5. Dane i RODO: jakie dane dzieci są faktycznie potrzebne (czy wystarczą liczby, bez danych osobowych)?
6. Kryteria sukcesu: po czym Fundacja pozna, że system działa?

## 6. Jak kontynuować w IDE

1. Otwórz repo w Cursor / Claude Code / Codex.
2. Wywołaj skill `bmad-agent-analyst` (Mary) i poproś:
   „Kontynuuj discovery na podstawie `_bmad-output/discovery/discovery-sesja-01.md`, zacznij od pytania [TERAZ]”.
3. Zasady sesji: jedno pytanie naraz, po polsku, oddzielaj fakty od założeń i nazywaj słabe założenia.
4. Po zamknięciu pytań: zaktualizuj ten plik, a potem przygotuj product brief (Mary → `bmad-facilitate`).
   Projektowanie systemu i implementacja dopiero po akceptacji właściciela.