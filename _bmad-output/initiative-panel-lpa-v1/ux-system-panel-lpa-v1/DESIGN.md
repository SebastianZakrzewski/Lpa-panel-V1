---
name: Panel LPA v1
description: Warstwa wizualna panelu zgodna ze stroną Fundacji. Tokeny są szkicem, nie wybraną biblioteką komponentów.
status: draft
sources:
  - ../prd-panel-lpa-v1/prd-panel-lpa-v1.md
  - ../../../docs/engineering/integrations/ux-design-policy.md
updated: 2026-12-13
colors:
  canvas: '#F2FAFC'
  surface: '#FFFFFF'
  ink: '#081A33'
  muted: '#666666'
  primary: '#FFD803'
  primary-foreground: '#081A33'
  primary-hover: '#081A33'
  primary-hover-foreground: '#FFD803'
  link: '#32758F'
  border: '#D9D9D9'
  border-strong: '#848C99'
  focus: '#081A33'
  danger: '#6E221C'
  danger-surface: '#FDECEC'
  status-draft: '#0B3A66'
  status-draft-surface: '#E7EEF8'
  status-submitted: '#145C45'
  status-submitted-surface: '#E5F6EF'
  status-missing: '#525F70'
  status-missing-surface: '#E8EEF2'
  status-late: '#6B3A12'
  status-late-surface: '#FFF4D0'
  status-arrears: '#6B2D3C'
  status-arrears-surface: '#F6E4E8'
typography:
  title:
    fontFamily: 'Poppins'
    fontSize: 28px
    fontWeight: '700'
    lineHeight: '1.3'
    letterSpacing: '0'
  section:
    fontFamily: 'Poppins'
    fontSize: 20px
    fontWeight: '700'
    lineHeight: '1.4'
    letterSpacing: '0'
  body:
    fontFamily: 'Poppins'
    fontSize: 17px
    fontWeight: '400'
    lineHeight: '1.5'
    letterSpacing: '0'
  body-sm:
    fontFamily: 'Poppins'
    fontSize: 15px
    fontWeight: '400'
    lineHeight: '1.45'
    letterSpacing: '0'
  label:
    fontFamily: 'Poppins'
    fontSize: 15px
    fontWeight: '500'
    lineHeight: '1.3'
    letterSpacing: '0'
  caption:
    fontFamily: 'Poppins'
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1.35'
    letterSpacing: '0'
rounded:
  sm: 12px
  md: 16px
  lg: 26px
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
    background-hover: '{colors.primary-hover}'
    foreground-hover: '{colors.primary-hover-foreground}'
    radius: '{rounded.full}'
    font: '{typography.label}'
    padding-y: '{spacing.3}'
    padding-x: '{spacing.5}'
  button-secondary:
    background: '{colors.surface}'
    foreground: '{colors.ink}'
    border: '{colors.border-strong}'
    radius: '{rounded.full}'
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
    radius: '{rounded.sm}'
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

Decyzja właściciela z 2026-12-13: panel jest wizualnie spójny ze stroną publiczną Fundacji i ma być w nią wbudowany. Odczyt 2026-12-13, `https://kaminskifoundation.life/` (strona główna, `page-id-16`, zestaw Elementor `elementor-kit-9`). Sposób osadzenia (subdomena, ścieżka albo iframe) nie jest tu wybrany. To jest wejście dla architektury.

Panel zostaje narzędziem do raportu, nie kopią strony marketingowej. Bierze parę żółć i granat, cyjan jako akcent, Poppins i pigułkę przycisku. Nie bierze hero 4 rem, kart 26 px na każdym polu ani hoveru, który nie przechodzi kontrastu.

Biblioteka komponentów nadal nie jest wybrana. Tokeny da się nanieść na później wskazany system. Untitled UI i system w typie shadcn nie są już wariantami koloru.

Znak Fundacji: na stronie jest wersja żółta (`img.lp-home-project-logo-foundation`, plik `kaminski_logo_ver_zolta-7.png`) i wersja czarna jako ikona (`link rel="icon"`, plik `cropped-kaminski_logo_ver_czarna-e1715287676329-32x32.png`). Tego pliku nie ma w repozytorium. Nagłówek panelu rezerwuje miejsce na ten sam znak. Nie rysujemy go od nowa i nie wklejamy pliku.

## Colors

Odczyt 2026-12-13. Kontrast liczony dla WCAG 2.2 AA (tekst 4,5:1, granica kontrolki 3:1).

| Token | Hex | Źródło | Kontrast |
| --- | --- | --- | --- |
| `{colors.canvas}` | `#F2FAFC` | `.lp-impact-stat:nth-child(2) { background: #F2FAFC }` w stylu inline strony głównej | tło |
| `{colors.surface}` | `#FFFFFF` | `.lp-home-project { background: #ffffff }` | tło karty |
| `{colors.ink}` | `#081A33` | `.lp-home-project { color: #081A33 }` oraz `.lp-lpa-hero`, `.lp-impact` | 17,41:1 na bieli, 16,47:1 na `{colors.canvas}` |
| `{colors.muted}` | `#666666` | `.lp-impact-intro { color: #666 }` i `.lp-council-intro { color: #666666 }` | 5,74:1 na bieli |
| `{colors.primary}` | `#FFD803` | `--e-global-color-accent:#FFD803` w `post-9.css`, selektor `.elementor-kit-9`; też `.lp-impact-card:nth-child(8) .lp-impact-card-link` | nie jako tekst na bieli (1,39:1) |
| `{colors.primary-foreground}` | `#081A33` | tekst na żółtym CTA: `.lp-impact-card-link` przy żółtym tle; przycisk Elementor na stronie 16 bierze `--e-global-color-text` (`#1A1A1A` w `post-9.css`) | 12,50:1 na `#FFD803` |
| `{colors.link}` | `#32758F` | wariant dostępny cyjanu zestawu | 5,15:1 na bieli |
| `{colors.border}` | `#D9D9D9` | `.lp-home-project-divider { background: #D9D9D9 }` | 1,41:1 na bieli, tylko kreska dzieląca, nie jedyna granica pola |
| `{colors.border-strong}` | `#848C99` | mieszanka 50% `{colors.ink}` i bieli | 3,39:1 na bieli, 3,21:1 na `{colors.canvas}` |
| `{colors.focus}` | `#081A33` | ten sam granat | powyżej 3:1 wobec tła |

Cyjan zestawu `--e-global-color-primary:#54C0DA` (`post-9.css`, selektor `.elementor-kit-9`) ma 2,11:1 z bielą w obie strony. Nie jest tekstem, nie jest tłem przycisku z białym napisem i nie jest jedyną granicą pola. Na stronie hover przycisku (`.elementor-16 .elementor-element-29187d5 .elementor-button:hover`) właśnie tak robi: tło cyjan, tekst biały. Tego hoveru panel nie kopiuje.

Hover przycisku głównego: tło `{colors.primary-hover}`, tekst `{colors.primary-hover-foreground}`. To odwrócona para granat i żółć, 12,50:1.

Jasny cyjan `--e-global-color-secondary:#8FE1F5` zostaje poza panelem. Jest za jasny na tekst i dubluje `{colors.canvas}`.

Status nie używa `#FFD803`, żeby żółć została kolorem akcji.

| Token tekstu | Token tła | Słowo | Kontrast |
| --- | --- | --- | --- |
| `{colors.status-draft}` | `{colors.status-draft-surface}` | Szkic | 9,93:1 |
| `{colors.status-submitted}` | `{colors.status-submitted-surface}` | Złożony | 7,09:1 |
| `{colors.status-missing}` | `{colors.status-missing-surface}` | Brak | 5,56:1 |
| `{colors.status-late}` | `{colors.status-late-surface}` | Spóźniony | 8,53:1 |
| `{colors.status-arrears}` | `{colors.status-arrears-surface}` | Zaległy | 8,32:1 |
| `{colors.danger}` | `{colors.danger-surface}` | Błąd | 9,63:1 |

Pary statusu są dobrane do progu AA. Nie pochodzą z palety strony, bo strona nie ma tych stanów. Spóźnienie nie jest żółtym przyciskiem.

Tekst zestawu `--e-global-color-text:#1A1A1A` ma 17,40:1 na bieli. Panel używa `#081A33`, bo tak są zapisane sekcje LPA na stronie głównej.

## Typography

Krój strony to **Poppins**. Źródła z 2026-12-13:

- `post-9.css`, `.elementor-kit-9`: `--e-global-typography-primary-font-family:"Poppins"` waga 700; secondary waga 400; text i accent waga 500; `font-family:"Poppins", Sans-serif`; `font-size:1.0625rem` (17 px); `line-height:1.88em`.
- `h1` w tym samym pliku: Poppins, 4 rem, waga 700. Od 767 px: 3 rem.
- `h2`: 2 rem, waga 700. `h4`: 1.25 rem, waga 700.
- Arkusz Google Fonts w HTML: `family=Poppins` z `subset=latin-ext` oraz drugi URL z wagami 400, 500, 600, 700, 800.
- Przycisk strony 16 (`.elementor-element-29187d5 .elementor-button` w `post-16.css`): Poppins, 1.4 rem, waga 700, `border-radius:30px`.
- Mały link karty (`.lp-impact-card-link`): waga 800, 12 px. Tej wagi i tego rozmiaru panel nie bierze do przycisku raportu.

Poppins jest na Google Fonts na licencji OFL. Zamiennik płatny nie jest potrzebny. Berkeley Mono i inne kroje spoza strony nie wchodzą.

| Rola | Token | Skąd skala |
| --- | --- | --- |
| Tytuł strony | `{typography.title}` | bliżej `h2` zestawu niż hero 4 rem |
| Sekcja | `{typography.section}` | `h4` zestawu, 1.25 rem |
| Tekst i pola | `{typography.body}` | 17 px z `.elementor-kit-9`, interlinia 1,5 zamiast 1,88 |
| Tabela | `{typography.body-sm}` | 15 px jak `.lp-impact-intro` |
| Etykieta i przycisk | `{typography.label}` | waga 500 z typografii text zestawu; przycisk główny podbija wagę do 700 jak przycisk Elementor |
| Chip | `{typography.caption}` | 12 px tylko ze słowem statusu |

Pole formularza ma co najmniej 16 px, tu 17 px, żeby telefon nie powiększał widoku przy fokusie.

## Layout & Spacing

Decyzja właściciela z 2026-12-13: cały panel trenera jest mobile-first. Formularz raportu, warsztat i wgrywanie pliku są projektowane od wąskiego ekranu. Panel administratora da się użyć poniżej 1024 px. Jego układ główny zostaje stołem od 1024 px.

| Pasmo | Szerokość | Trener | Administrator |
| --- | --- | --- | --- |
| Wąski | do 639 px | Jedna kolumna. Akcja główna na pełną szerokość. Nawigacja w belce, te same trzy cele | Karty miesięcy, status w całości, eksport pod spodem |
| Średni | 640–1023 px | Formularz do 40 rem | Nadal karty albo tabela z przewijaniem, bez uciętego statusu |
| Szeroki | od 1024 px | Szyna `{spacing.nav-width}` | Tabela trenerzy na miesiące |

Odstęp pól `{spacing.4}`. Sekcje `{spacing.6}`. Margines strony `{spacing.page-padding}` na wąskim pasmie. Strona marketingowa używa `vw` i dużych paddingów sekcji. Panel ich nie kopiuje.

## Elevation & Depth

Sekcje LPA na stronie są płaskie, na bieli. Cień zdjęcia hero (`box-shadow: 0 18px 45px rgba(8,26,51,.12)` przy `.lp-lpa-hero-image img`) nie wchodzi na karty formularza. Cień ma tylko `{components.dialog}`: `0 8px 24px rgba(8, 26, 51, 0.12)`. Pod dialogiem przyciemnienie `rgba(8, 26, 51, 0.4)`. Drugi dialog nie wchodzi na pierwszy.

## Shapes

`{rounded.sm}` (12 px) jest dla pól. Źródło: `.lp-impact-location { border-radius: 12px }`.

`{rounded.md}` (16 px) jest dla banera.

`{rounded.lg}` (26 px) jest dla dialogu. Źródło rzędu: `.lp-impact-card { border-radius: 26px }` i `.lp-council-card`.

Przycisk jest pigułką. Źródło: `border-radius:30px` na przycisku Elementor strony 16 oraz `border-radius:50px` na `.lp-impact-card-link`. Token `{rounded.full}`.

Pole nie jest pigułką. Chip statusu jest pigułką, jak `.lp-council-label { border-radius: 30px }`, ale z czytelnym słowem, nie z napisem 9 px z tej reguły.

## Components

- **Przycisk główny** (`{components.button-primary}`). Tło `#FFD803`, tekst `#081A33`, waga 700. Hover: granat i żółty tekst. Nie ma hoveru biały na `#54C0DA`. Na pasmie wąskim szerokość 100% i wysokość co najmniej 44 px. Stan wyłączony zostaje widoczny; powód blokady jest w liście braków, nie tylko w kryciu.
- **Przycisk drugorzędny** (`{components.button-secondary}`). Białe tło, granatowy tekst, obrys `{colors.border-strong}`.
- **Pole** (`{components.text-field}`). Etykieta nad polem. Błąd: tekst `{colors.danger}`, tło `{colors.danger-surface}`, obrys `{colors.danger}`.
- **Odnośnik**. Kolor `{colors.link}`, nie surowy `#54C0DA`.
- **Chip** (`{components.status-chip}`). Słowo z tabeli statusów.
- **Tabela** (`{components.data-table}`). Od 1024 px u administratora. Poniżej karty.
- **Plik** (`{components.file-field}`). Cztery stany opisane w `EXPERIENCE.md`: brak, wgrywanie, wgrany, błąd typu lub rozmiaru.
- **Baner** i **dialog**. Jak w tokenach. Fokus wchodzi do dialogu i wraca.

## Do's and Don'ts

**Rób**

- Trzymaj żółć dla akcji, granat dla tekstu, cyjan tylko jako pas lub ikonę, nie jako tekst na bieli.
- Pisz status słowem.
- Zostaw stawkę poza ekranem.
- Używaj Poppins z łaciną rozszerzoną.

**Nie rób**

- Nie kopiuj treści, zdjęć, nazwisk ani danych kontaktowych ze strony.
- Nie wklejaj pliku logo do repozytorium.
- Nie stosuj hoveru przycisku z białym tekstem na `#54C0DA`.
- Nie dawaj przycisku Akceptuj, Odeślij, Zablokuj konto ani Ustaw stawkę.
- Nie dawaj pola PESEL, imienia dziecka ani certyfikatu.
- Nie oznaczaj spóźnienia żółcią akcji.
- Nie schodź z tekstem tabeli poniżej 15 px.
- Nie rób trybu ciemnego. Strona go nie ma i właściciel go nie zamówił.
