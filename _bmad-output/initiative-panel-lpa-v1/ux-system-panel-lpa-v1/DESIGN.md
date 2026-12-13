---
name: Panel LPA v1
description: Propozycja warstwy wizualnej panelu raportów. Tokeny są szkicem do decyzji właściciela, nie wybranym design systemem.
status: draft
sources:
  - ../prd-panel-lpa-v1/prd-panel-lpa-v1.md
  - ../../../docs/engineering/integrations/ux-design-policy.md
updated: 2026-12-13
colors:
  canvas: '#F3F0E8'
  surface: '#FFFDF8'
  ink: '#1C1917'
  muted: '#3F4A44'
  primary: '#1B4332'
  primary-foreground: '#F7F4EF'
  border: '#D6D0C4'
  border-strong: '#8C8374'
  focus: '#1B4332'
  danger: '#6E221C'
  danger-surface: '#F8E6E4'
  status-draft: '#2C3A55'
  status-draft-surface: '#E7EAF2'
  status-submitted: '#145C45'
  status-submitted-surface: '#E5F2EA'
  status-missing: '#3F4A44'
  status-missing-surface: '#E7E4DC'
  status-late: '#6B3A12'
  status-late-surface: '#F8E8C8'
  status-arrears: '#6B2D3C'
  status-arrears-surface: '#F6E4E8'
typography:
  title:
    fontFamily: 'Inter'
    fontSize: 28px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: -0.01em
  section:
    fontFamily: 'Inter'
    fontSize: 20px
    fontWeight: '600'
    lineHeight: '1.3'
    letterSpacing: '0'
  body:
    fontFamily: 'Inter'
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.5'
    letterSpacing: '0'
  body-sm:
    fontFamily: 'Inter'
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.45'
    letterSpacing: '0'
  label:
    fontFamily: 'Inter'
    fontSize: 14px
    fontWeight: '600'
    lineHeight: '1.3'
    letterSpacing: '0'
  caption:
    fontFamily: 'Inter'
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1.35'
    letterSpacing: '0'
rounded:
  sm: 4px
  md: 8px
  lg: 12px
  full: 9999px
spacing:
  '1': 4px
  '2': 8px
  '3': 12px
  '4': 16px
  '5': 24px
  '6': 32px
  '7': 48px
  '8': 64px
  gutter: 24px
  page-padding: 16px
  nav-width: 240px
components:
  button-primary:
    background: '{colors.primary}'
    foreground: '{colors.primary-foreground}'
    radius: '{rounded.md}'
    font: '{typography.label}'
    padding-y: '{spacing.3}'
    padding-x: '{spacing.4}'
  button-secondary:
    background: '{colors.surface}'
    foreground: '{colors.ink}'
    border: '{colors.border-strong}'
    radius: '{rounded.md}'
    font: '{typography.label}'
    padding-y: '{spacing.3}'
    padding-x: '{spacing.4}'
  text-field:
    background: '{colors.surface}'
    foreground: '{colors.ink}'
    border: '{colors.border-strong}'
    radius: '{rounded.sm}'
    font: '{typography.body}'
    padding-y: '{spacing.3}'
    padding-x: '{spacing.3}'
  status-chip:
    radius: '{rounded.full}'
    font: '{typography.caption}'
    padding-y: '{spacing.1}'
    padding-x: '{spacing.2}'
  data-table:
    background: '{colors.surface}'
    foreground: '{colors.ink}'
    border: '{colors.border}'
    font: '{typography.body-sm}'
  file-field:
    background: '{colors.surface}'
    foreground: '{colors.ink}'
    border: '{colors.border-strong}'
    radius: '{rounded.md}'
    font: '{typography.body}'
    padding: '{spacing.4}'
  banner:
    background: '{colors.danger-surface}'
    foreground: '{colors.danger}'
    radius: '{rounded.md}'
    font: '{typography.body-sm}'
    padding: '{spacing.4}'
  dialog:
    background: '{colors.surface}'
    foreground: '{colors.ink}'
    radius: '{rounded.lg}'
    padding: '{spacing.5}'
---

## Brand & Style

Panel LPA v1 jest narzędziem do comiesięcznego raportu, nie stroną kampanii. Wygląd ma czytać się jak papierowy rejestr: jasne tło, ciemny tekst, jeden zielony akcent na akcję główną. Gęstość rośnie tylko w macierzy administratora. Formularz trenera zostaje przy `{typography.body}`.

To jest **propozycja**. Właściciel nie zatwierdził jeszcze palety ani biblioteki komponentów. `DESIGN.md` nie wybiera stosu, hostingu ani pakietu UI. Przy konflikcie z makietą wygrywa ten plik oraz `EXPERIENCE.md`.

Trzy warianty do decyzji właściciela, bez wskazania zwycięzcy:

| Wariant | Co wnosi | Czego ten szkic nie robi |
| --- | --- | --- |
| A. Tokeny z tego pliku | Własna paleta i skala, niezależne od biblioteki | Nie generuje kodu komponentów |
| B. Untitled UI, warstwa free | Słownik nazw: `table`, `file-upload-base`, badge w `foundations` | Nie jest wyborem. Katalog PRO jest wyłączony |
| C. System neutralny w typie shadcn | Gotowe stany pola, dialogu i tabeli, tokeny nadpisywane paletą | Nie jest wyborem. Nazwa biblioteki nie jest decyzją techniczną |

Inspiracja, nie wzór do kopiowania: jasny obszar roboczy i nawigacja z boku, jak w pomiarze produktu Linear (zapis w indeksie). Tekst tabeli nie schodzi do 12 px z tego pomiaru, bo trener może pracować na telefonie, a PRD tego nie rozstrzyga.

## Colors

Tło `{colors.canvas}` jest ciepłym papierem. Karta i pole siedzą na `{colors.surface}`. Tekst główny to `{colors.ink}`. Tekst pomocniczy `{colors.muted}` ma kontrast powyżej 4,5:1 na `{colors.canvas}`.

`{colors.primary}` oznacza akcję, która zmienia etap raportu albo zapisuje dane: Złóż raport, Zapisz szkic, Zapisz placówkę, Zarejestruj. Tekst na tym tle to `{colors.primary-foreground}`. Ten zielony nie oznacza „w terminie” ani „opłacone”.

Obramowanie pola i przycisku drugorzędnego to `{colors.border-strong}` (kontrast powyżej 3:1 wobec `{colors.canvas}`). `{colors.border}` dzieli wiersze tabeli i nie jest jedyną granicą kontrolki. Obrys fokusu to `{colors.focus}`, 2 px.

Kolor statusu zawsze idzie z polskim słowem. Para tekst/tło statusu ma kontrast powyżej 4,5:1.

| Token tekstu | Token tła | Słowo w interfejsie | Czego nie oznacza |
| --- | --- | --- | --- |
| `{colors.status-draft}` | `{colors.status-draft-surface}` | Szkic | Brak danych |
| `{colors.status-submitted}` | `{colors.status-submitted-surface}` | Złożony | Zaakceptowany |
| `{colors.status-missing}` | `{colors.status-missing-surface}` | Brak | Błąd systemu |
| `{colors.status-late}` | `{colors.status-late-surface}` | Spóźniony | Blokada złożenia |
| `{colors.status-arrears}` | `{colors.status-arrears-surface}` | Zaległy | Spóźniony |
| `{colors.danger}` | `{colors.danger-surface}` | Komunikat błędu | Status terminu |

Nie ma tu stawki, kwoty przykładowej ani koloru „pieniędzy”. Kwota licencji, gdy produkt ją ma, jest zwykłym tekstem `{colors.ink}`.

## Typography

Jedna rodzina: **Inter** (SIL Open Font License, Google Fonts, łacina rozszerzona, polskie znaki). Pomiar produktu Linear z 2026-09-20 też wskazuje Inter jako krój wolny. Berkeley Mono z tego pomiaru jest licencjonowany i nie wchodzi do panelu. Panel nie potrzebuje kroju mono.

| Rola | Token | Użycie |
| --- | --- | --- |
| Tytuł strony | `{typography.title}` | Nazwa miesiąca, „Macierz raportów” |
| Sekcja | `{typography.section}` | „Warsztaty”, „Eksport miesiąca” |
| Tekst i pola | `{typography.body}` | Formularze. 16 px ogranicza powiększenie pola na telefonie |
| Tabela | `{typography.body-sm}` | Macierz i listy. Nie schodzić poniżej 14 px |
| Etykieta | `{typography.label}` | Podpis pola i przycisk |
| Status | `{typography.caption}` | Chip. Zawsze ze słowem, nigdy sama kropka |

Waga 600 jest progiem etykiety i tytułu. Waga 700 nie występuje. Kursywa nie występuje.

## Layout & Spacing

Skala bazuje na 4 px: `{spacing.1}` do `{spacing.8}`. Odstęp między polami formularza to `{spacing.4}`. Odstęp między sekcjami to `{spacing.6}`. Margines strony to `{spacing.page-padding}` na wąskim ekranie i `{spacing.gutter}` od 640 px.

Szerokości doświadczenia (nie nazwy frameworka):

| Pasmo | Szerokość | Układ |
| --- | --- | --- |
| Wąski | do 639 px | Jedna kolumna. Nawigacja w belce, te same trzy cele |
| Średni | 640–1023 px | Formularz do 40 rem. Macierz przewija się w poziomie |
| Szeroki | od 1024 px | Szyna `{spacing.nav-width}`. Macierz jest tabelą |

Pytanie o telefon trenera jest otwarte. Do odpowiedzi szyna na wąskim ekranie znika, a cele nawigacji zostają w belce. Macierz administratora od 1024 px jest tabelą. Poniżej 1024 px miesiące trenera w macierzy układają się w karty, żeby status nie chował się za poziomym cięciem.

## Elevation & Depth

Powierzchnie są płaskie. Hierarchię robi typografia, odstęp i `{colors.border}`. Cień ma tylko `{components.dialog}`: `0 8px 24px rgba(28, 25, 23, 0.12)`. Pod dialogiem jest przyciemnienie `rgba(28, 25, 23, 0.4)`. Drugi dialog nie wchodzi na pierwszy.

## Shapes

`{rounded.sm}` jest dla pól. `{rounded.md}` jest dla przycisków, banerów i kart. `{rounded.lg}` jest dla dialogu. `{rounded.full}` jest tylko dla chipu statusu. Przycisk nie jest pigułką. Pole nie jest pigułką.

## Components

Zachowanie jest w `EXPERIENCE.md`. Tu jest wygląd.

- **Przycisk główny** (`{components.button-primary}`). Jedna akcja główna na widok. Wysokość co najmniej 44 px na pasmie wąskim. Stan wyłączony: te same tokeny przy kryciu 0,4 i kursor domyślny. Fokus: obrys `{colors.focus}` 2 px, odsunięty o 2 px.
- **Przycisk drugorzędny** (`{components.button-secondary}`). Zapisz szkic, anuluj, pobierz drugi plik. Nie używa `{colors.primary}`.
- **Pole** (`{components.text-field}`). Etykieta nad polem, zawsze widoczna. Błąd: obrys i tekst `{colors.danger}`, tło `{colors.danger-surface}`. Placeholder nie zastępuje etykiety.
- **Chip** (`{components.status-chip}`). Tekst z tabeli kolorów. Trzy wymiary raportu to trzy chipy, nie jeden.
- **Tabela** (`{components.data-table}`). Nagłówek ma `{typography.label}`. Wiersz ma co najmniej 44 px. Komórka szkicu nie wygląda jak odnośnik.
- **Plik** (`{components.file-field}`). Nazwa pliku albo zdanie „Brak pliku”. Przycisk „Wybierz plik” i „Usuń plik” na szkicu. Po złożeniu zostaje nazwa, bez usuwania.
- **Baner** (`{components.banner}`). Błąd widoku i lista braków szkicu. Baner terminu „Spóźniony” używa pary `{colors.status-late}` / `{colors.status-late-surface}`, nie pary błędu.
- **Dialog** (`{components.dialog}`). Tytuł, jedno zdanie, dwa przyciski. Fokus wchodzi do dialogu i wraca do przycisku, który go otworzył.

## Do's and Don'ts

**Rób**

- Pisz status słowem: Szkic, Złożony, Brak, W terminie, Spóźniony, Zaległy, Zerowy, Z warsztatami, Niekompletna.
- Trzymaj jedną akcję główną na widok.
- Zostaw stawkę poza ekranem. Kwota, jeśli jest, jest tekstem tylko do odczytu.
- Używaj polskich znaków w etykietach. Krój musi mieć łacinę rozszerzoną.

**Nie rób**

- Nie kopiuj szyny, kolumn ani copy z Linear, Wrike, Stripe, Attio ani Untitled UI.
- Nie dawaj przycisku Akceptuj, Odeślij, Zablokuj konto ani Ustaw stawkę.
- Nie dawaj pola PESEL, imienia dziecka ani certyfikatu.
- Nie oznaczaj spóźnienia czerwienią błędu. Spóźnienie nie blokuje złożenia.
- Nie zlewaj „zaległy” i „spóźniony” w jeden chip.
- Nie schodź z tekstem tabeli poniżej 14 px.
- Nie stosuj trybu ciemnego w tym szkicu. Nie ma decyzji właściciela o drugim temacie.
