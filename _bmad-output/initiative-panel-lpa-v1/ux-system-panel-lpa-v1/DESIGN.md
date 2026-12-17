---
name: Panel LPA v1
description: Jeden system tokenów w strukturze Untitled UI. Marka Fundacji siedzi na skalach brand i neutral. Linear, Attio i Stripe nie mają własnych tokenów.
status: accepted
accepted: 2026-12-14
sources:
  - ../prd-panel-lpa-v1/prd-panel-lpa-v1.md
  - ../prd-panel-lpa-v1/prd-panel-lpa-v2-delta.md
  - ../../../docs/engineering/integrations/ux-design-policy.md
updated: 2026-12-17
auth_gate_exception: 2026-12-16
ui_design_branch_amendment: 2026-12-17
colors:
  brand-50: '#FFFDF2'
  brand-100: '#FFF8D6'
  brand-200: '#FFF0A3'
  brand-300: '#FFE56A'
  brand-400: '#FFDE33'
  brand-500: '#FFD803'
  brand-600: '#E0BE00'
  brand-700: '#8A7200'
  brand-800: '#5C4C00'
  brand-900: '#3D3200'
  brand-950: '#261F00'
  neutral-50: '#F7F8FA'
  neutral-100: '#F4F5F6'
  neutral-200: '#E8EAED'
  neutral-300: '#E6E7EB'
  neutral-400: '#C5CAD3'
  neutral-500: '#848C99'
  neutral-600: '#666666'
  neutral-700: '#525F70'
  neutral-800: '#2C3A4E'
  neutral-900: '#081A33'
  neutral-950: '#040C18'
  white: '#FFFFFF'
  error-50: '#FDECEC'
  error-700: '#6E221C'
  warning-50: '#FFF4D0'
  warning-700: '#6B3A12'
  success-50: '#E5F6EF'
  success-700: '#145C45'
  link: '#32758F'
semantic:
  text-primary: '{colors.neutral-900}'
  text-secondary: '{colors.neutral-700}'
  text-tertiary: '{colors.neutral-600}'
  text-placeholder: '{colors.neutral-600}'
  text-primary_on-brand: '{colors.neutral-900}'
  text-link: '{colors.link}'
  bg-primary: '{colors.white}'
  bg-secondary: '{colors.neutral-50}'
  bg-tertiary: '{colors.neutral-100}'
  bg-brand-solid: '{colors.brand-500}'
  bg-brand-solid_hover: '{colors.neutral-900}'
  border-secondary: '{colors.neutral-300}'
  border-primary: '{colors.neutral-500}'
  focus-ring: '{colors.neutral-900}'
typography:
  font-body: Poppins
  font-display: Poppins
  text-xs: 12px
  text-sm: 14px
  text-md: 16px
  text-lg: 18px
  text-xl: 20px
  text-display-xs: 24px
spacing:
  '1': 4px
  '2': 8px
  '3': 12px
  '4': 16px
  '5': 20px
  '6': 24px
  '8': 32px
  '10': 40px
  '12': 48px
  sidebar-width: 244px
  detail-width: 360px
rounded:
  md: 8px
  full: 9999px
shadow:
  xs: 0px 1px 2px rgba(0, 0, 0, 0.05)
  lg: 0px 12px 16px -4px rgba(0, 0, 0, 0.08), 0px 4px 6px -2px rgba(0, 0, 0, 0.03)
---

## Brand & Style

Jeden system wizualny Panelu LPA. Fundament tokenów i komponentów to Untitled UI, warstwa FREE, decyzja właściciela z 2026-12-13. Linear, Attio i Stripe opisują zachowanie. Nie wnoszą własnej palety ani kroju.

Marka zostaje ze strony Fundacji, odczyt 2026-12-13, `https://kaminskifoundation.life/` (`page-id-16`, `.elementor-kit-9`). Żółć `#FFD803` jest `--e-global-color-accent`. Granat `#081A33` jest kolorem sekcji LPA. Krój jest Poppins (OFL). Przycisk główny zostaje pigułką, jak `border-radius:30px` na przycisku Elementor strony 16.

Żółć nie jest tekstem, tłem powłoki ani statusem. Powłoka jest skalą `neutral`. Surowy cyjan zestawu `#54C0DA` nie wchodzi: z bielą ma 2,11:1. Odnośnik to `#32758F` (5,15:1 na bieli).

Znak Fundacji zostaje wskazaniem pliku na stronie (`img.lp-home-project-logo-foundation`). Pliku nie ma w repozytorium.

## Colors

Struktura jest z `styles/theme.css` repozytorium `untitleduico/react` (odczyt 2026-12-13). Skala szarości w tym pliku nazywa się `neutral`, nie `gray`. Panel używa tej nazwy. Skale `error`, `warning` i `success` są parami tekstu i tła, nie pełnym rampem Tailwind, bo pełny ramp żółci zderzyłby się z marką.

| Stopień | Hex | Rola |
| --- | --- | --- |
| `brand-500` | `#FFD803` | Akcja. Źródło: akcent strony. Na bieli 1,39:1, więc nie jest tekstem |
| `brand-700` | `#8A7200` | Jedyny stopień żółci, który niesie tekst na bieli: 4,68:1. Panel go nie używa w v1 |
| `neutral-900` | `#081A33` | `text-primary`. 17,41:1 na bieli, 12,50:1 na `brand-500` |
| `neutral-700` | `#525F70` | `text-secondary`. 6,50:1 na bieli |
| `neutral-600` | `#666666` | `text-tertiary` i placeholder. 5,74:1 na bieli. Źródło `#666` ze strony |
| `neutral-500` | `#848C99` | `border-primary`, granica pola. 3,39:1 na bieli |
| `neutral-300` | `#E6E7EB` | `border-secondary`, sama kreska dzieląca. 1,24:1, nie jest jedyną granicą kontrolki |
| `neutral-100` | `#F4F5F6` | Szyna, `bg-tertiary` |
| `neutral-50` | `#F7F8FA` | Treść, `bg-secondary` |
| `white` | `#FFFFFF` | `bg-primary` |
| `link` | `#32758F` | `text-link` |

Odwzorowanie semantyczne, tam gdzie domyślny `theme.css` nie przechodzi AA albo myli żółć z ostrzeżeniem:

| Token Untitled UI | Domyślnie w pliku | W Panelu LPA |
| --- | --- | --- |
| `bg-brand-solid` | `brand-600` | `brand-500` (`#FFD803`) |
| `bg-brand-solid_hover` | `brand-700` | `neutral-900`. Napis na hoverze wraca do `brand-500` |
| `text-primary_on-brand` | `white` | `neutral-900`. Biel na żółci ma 1,39:1 |
| `focus-ring` | `brand-500` | `neutral-900`. Żółty pierścień na bieli ma 1,39:1 |
| `text-placeholder` | `neutral-500` | `neutral-600`. `neutral-500` ma 3,39:1 |
| `border-primary` | `neutral-300` | `neutral-500` |
| `text-warning-primary` | żółć Tailwind | `warning-700` `#6B3A12` na `warning-50` `#FFF4D0`, 8,53:1 |
| `text-error-primary` | czerwień Tailwind | `error-700` `#6E221C` na `error-50` `#FDECEC`, 9,63:1 |
| `text-success-primary` | zieleń Tailwind | `success-700` `#145C45` na `success-50` `#E5F6EF`, 7,09:1 |

Status raportu zostaje słowem na parach spoza żółci akcji: szkic `#0B3A66` / `#E7EEF8` (9,93:1), złożony jak sukces (7,09:1), brak `#525F70` / `#E8EEF2` (5,56:1), spóźniony jak ostrzeżenie (8,53:1), zaległy `#6B2D3C` / `#F6E4E8` (8,32:1).

Trybu ciemnego nie ma. Blok `.dark-mode` z `theme.css` nie wchodzi do v1.

## Typography

`theme.css` ustawia `--font-body` i `--font-display` na Inter. Panel podmienia oba na Poppins. Skala rozmiaru zostaje z tego pliku, przy `--spacing` 4 px:

| Token | Rozmiar | Użycie |
| --- | --- | --- |
| `text-display-xs` | 24 px | Tytuł ekranu. Hero 4 rem ze strony nie wchodzi |
| `text-xl` | 20 px | Sekcja |
| `text-md` | 16 px | Tekst, etykieta, pole. Zestaw strony ma 17 px. Schodzimy do stopnia skali |
| `text-sm` | 14 px | Wiersz tabeli |
| `text-xs` | 12 px | Badge statusu, ze słowem |

Waga tytułu i przycisku głównego: 700. Etykieta: 500. Tekst: 400.

## Layout & Spacing

Odstępy są krokami 4 px z Tailwind, jak w dyskusji mapowania `theme.css` (2026-02-02). Szyna 244 px i panel 360 px są tokenami układu, nie krokiem skali. 244 px jest pomiarem szyny Linear (produkt, 2026-09-20).

Trener jest mobile-first. Poniżej 640 px szyna znika, a te same cele są w dolnej belce. Administrator od 1024 px ma stół i panel boczny. Węziej szyna zwija się do nagłówka, a wiersze stają się kartami.

## Szyna nawigacji (sidebar-navigation-base)

Decyzja właściciela 2026-12-16 na follow-up E07: szyna po zalogowaniu korzysta z warstwy FREE **`sidebar-navigation-base`** (prymitywy `NavItemBase`, `NavList`; opcjonalnie `MobileNavigationHeader` tylko tam, gdzie EXPERIENCE już przewiduje panel z nagłówka), a nie z gotowego demo **`sidebar-simple`** (wyszukiwarka, logo Untitled, karta konta z danymi marketingowymi).

Makieta `mockups/szyna-navigation-base.html` (SCR-RAIL-01) jest historią z 2026-12-16. Chrom szyny na desktopie jest jak w gałęzi `cursor/ui-design` (`b2bcb0c`) i w tabeli poniżej.

| Element | Token / miara | Uwagi |
| --- | --- | --- |
| Szerokość szyny | **256 px** (`w-64`) na szynie trenera i administratora | Token `--width-sidebar` 244 px w `theme.css` nie jest szerokością żywych szyn |
| Tło szyny trenera | `#fcfcfc` | |
| Krawędź trenera | hairline `border-black/10` | Bez cienia na szynie |
| Nagłówek | `lpa-mark.png` + „Panel LifePlan Academy”, około 17 px, w górnym pasku i w Menu | „Panel LPA” w `PanelRailHeader` nie jest nagłówkiem szyny trenera |
| Pozycja trenera | `NavItemBase` wariant `trainer`, ikona + etykieta, wysokość 36 px (`h-9`), `text-sm` `font-medium` | Pięć celów; Profil nie jest w szynie |
| Stan bieżący trenera | `bg-tertiary` | Bez paska `inset` `brand-500` |
| Pozycja administratora | wariant `lpa` | Nadal tło `bg-quaternary` i `inset` 2 px `brand-500` |
| Trener poniżej `md` (768 px) | przycisk **Menu** w nagłówku, dialog na cały ekran | Dolnej belki nie ma. `trainer-panel-bottom-tabs.tsx` nie jest podpięty |
| Administrator | szyna `w-64`; piąta pozycja **Eksport raportów** | Przełącznik ról zostaje w nagłówku, gdy konto ma obie role |

Odświeżenie plików z CLI: tylko na polecenie właściciela, pakiet `sidebar-navigation-base`, katalog docelowy `lib/ui/components`, bez komponentów PRO i bez dokładania marketingowych zależności spoza istniejącego zestawu FREE. Wspólne pliki (`button`, `avatar`) wymagają przeglądu diffu przed merge.

## Elevation & Depth

Cienie są z `theme.css`: `shadow-xs` na karcie wskaźnika, `shadow-lg` na dialogu i na menu poleceń administratora. Szyna, tabela i panel boczny mają tylko `border-secondary`. Cienia hero strony nie kopiujemy.

## Shapes

Pole, menu, karta i dialog mają promień `rounded.md` (8 px). To jest gęstość kontroli z pomiaru Linear i zwykły `rounded-lg` komponentów Untitled UI. Przycisk główny i drugorzędny oraz badge są `rounded.full`, bo tak jest przycisk Fundacji. Karta marketingowa 26 px nie wchodzi.

## Auth gate — full-bleed (SCR-01, SCR-02, SCR-11)

Decyzja właściciela **2026-12-16**: logowanie, rejestracja i **żądanie linku resetu hasła** w układzie **split** (bez szyny) mają **osobny skin wizualny**, utrzymany **1:1** w kodzie. Nie mapujemy tych ekranów na domyślny `input` / `button` z § Components ani na żółty primary `bg-brand-solid` powłoki po zalogowaniu.

| Aspekt | Zasada |
| --- | --- |
| Trasy | `/login`, `/signup`, `/forgot-password` w grupie `(auth-full)` |
| Kod | `lib/ui/components/ui/` — `auth-split-shell`, `login-page`, `signup-page`, `forgot-password-page`, `ribbon-field-gradient`, `google-oauth-button`, `auth-view` |
| Układ | Lewa kolumna: wash `#E8F7FB` + `RibbonFieldGradient` (paleta marki: `#FFD803`, `#F8B322`, `#54C0DA` w gradiencie). Prawa kolumna: białe tło, formularz `max-w-md` |
| Pola | Natywne `<input>` + etykiety; `rounded-xl`, obramowanie szare Tailwind, focus `ring-blue-500` — **celowo** inne niż `rounded.md` i `focus-ring` z tokenów |
| CTA główne | Pełna szerokość, **czarne** tło (`bg-black`), hover ciemnoszary — **nie** żółta pigułka |
| Linki w formularzu | Niebieski Tailwind (`blue-600`) — **nie** `text-link` (`#32758F`) |
| Google | Tylko SCR-01 / SCR-02: secondary w stylu bramy (obramowanie szare, `rounded-xl`). SCR-11 bez OAuth |
| Przełączanie widoków | `auth-view`: login ↔ signup ↔ forgot-password przez `history.pushState` w tym samym shellu (bez pełnego fetcha trasy) |
| Zachowanie i copy | PRD i `EXPERIENCE.md` epiku E01 (flow, Turnstile, SCR-16, martwy link, UJ-7 żądanie linku). Stanów brzegowych nie upraszczać |
| Po zalogowaniu | Od pierwszej klatki powłoki z szyną obowiązuje ten dokument bez wyjątku |

**Nie rób** na bramie: automatycznej podmiany na `Input` / `Button` z `lib/ui/components/base/` „dla spójności”, bez nowej decyzji właściciela. Audyt UX traktuje ten blok jako **zamierzony wyjątek**, nie dług. Umiejscowienie w repo (warstwa UI vs `features/account`): [decision-auth-full-bleed-ui-placement-2026-12-16.md](../tickets/epic-konto-i-profil-trenera/decision-auth-full-bleed-ui-placement-2026-12-16.md); implementacja: [auth-full-bleed-gate-implementation.md](../../../docs/engineering/implementation/auth-full-bleed-gate-implementation.md).

Ekrany konta **poza** tym układem: **SCR-12 / SCR-13** (`/reset-password` w `(auth)` — nagłówek „Kamiński Foundation”, parent `input` / `button`, żółty primary tam gdzie spec). `ForgotPasswordForm` w `features/account` nie jest ścieżką produkcyjną po wejściu SCR-11 do `(auth-full)`.

## Components

Inwentarz jest tylko pod ekrany v1. Nazwy sprawdzone 2026-12-13 w MCP Untitled UI, bez klucza, więc widać warstwę publiczną. Polecenie instalacji z odpowiedzi MCP nie było uruchamiane.

| Komponent | Dostęp | Ekran | Składanie braków |
| --- | --- | --- | --- |
| `button` | FREE | każdy z akcją | Wariant `primary` maluje `bg-brand-solid`. Hover jest granatem, nie `brand-700` |
| `input`, `textarea` | FREE | rejestracja, profil, placówka, raport, hasło | Błąd: `isInvalid` nie było w przykładzie MCP. Stan błędu i tak jest w `EXPERIENCE.md` |
| `select` | FREE | model, placówka, miesiąc, filtr | — |
| `radio-buttons` | FREE | trzy modele warsztatu, gdy lista jest krótka | `select` wystarcza, radio jest zamiennikiem |
| `checkbox` | FREE | kolumny tabeli trenerów na czas sesji | — |
| `date-picker` | FREE | data warsztatu | Zależności: `react-aria-components`, `@internationalized/date`. Zakres dwóch dat to dwa pola, nie `date-range-picker` |
| `file-upload-base` | FREE | plik warsztatu | Cztery stany z `EXPERIENCE.md`. Jeden plik |
| `table` | FREE | miesiące, macierz, trenerzy, placówki | Wiersz 40 px (`spacing-10`). Sortowanie z przykładu MCP nie jest wymaganiem PRD |
| `badges` | FREE | etap, rodzaj, termin | Kolor z par statusu, nie z `brand` |
| `sidebar-navigation-base` | FREE | powłoka po zalogowaniu (szyna) | `NavItemBase` + `NavList`, wariant LPA; patrz § Szyna nawigacji. Telefon trenera: belka dolna |
| `sidebar-simple` | FREE | nie dla powłoki LPA v1 | Demo Untitled (search, logo). Nie montować jako całości |
| `slideout-menu` | FREE | podgląd trenera i placówki | Szerokość `detail-width` |
| `modal` | FREE | usunięcie warsztatu; dialog „Prześlij raport” (SCR-21); dialog wyboru miesiąca (SCR-22) | Siatka kafli miesięcy w SCR-22; ten sam `modal` + przyciski Anuluj / Dalej |
| `dropdown-context-menu-simple` | FREE | akcje wiersza | Bez edycji i bez akcji masowej |
| `empty-state` | FREE | puste listy | Jedno zdanie i jedna akcja. Bez ilustracji z zestawu marketingowego |
| `loading-indicator` | FREE | ładowanie | Obok szkieletu wierszy, nie sam na środku pustej strony |
| `form` | FREE | każdy formularz | Podsumowanie błędów jest regionem nad polami, nie osobnym komponentem |

Nie wchodzą, choć są FREE: wykresy (`charts-base`), karuzele, strony marketingowe, ikony płatności, paginacja. PRD ich nie potrzebuje.

PRO, odczyt MCP 2026-12-13, kodu nie ma i nie składamy go od zera:

| Nazwa | Zamiast tego |
| --- | --- |
| `alerts` | Region banera na `error`, `warning` albo `success`. To nie jest komponent PRO |
| `command-menu` | PRO. v1 uses FREE `modal` + `input` + a list. Admin only. Navigation and the two .xlsx exports |

## Do's and Don'ts

**Rób**

- Maluj akcję przez `bg-brand-solid` i napis przez `text-primary_on-brand`.
- Pisz status słowem na parze spoza żółci.
- Zostaw stawkę poza ekranem.
- Bierz komponent z warstwy FREE albo złóż go z FREE.

**Nie rób**

- Nie wkładaj kodu PRO do publicznego repozytorium.
- Nie uruchamiaj `npx untitledui add` poza jednym, zatwierdzonym przez właściciela odświeżeniem `sidebar-navigation-base` do `lib/ui/components` (patrz § Szyna nawigacji).
- Nie bierz Inter z `theme.css`. Krój jest Poppins.
- Nie maluj pierścienia fokusu żółcią.
- Nie dawaj przycisku Akceptuj, Odeślij, Zablokuj ani Ustaw stawkę.
- Nie rób trybu ciemnego w v1.
- Nie podmieniaj skinu bramy SCR-01 / SCR-02 / SCR-11 na domyślny `input` / `button` bez decyzji właściciela (patrz § Auth gate).

## UX v2 mockups (PRD delta 2026-12-16)

Static HTML in `mockups/` (self-contained, light theme, tokens above). Screen IDs map to EXPERIENCE.md and FR-73–FR-122 in `prd-panel-lpa-v2-delta.md`. UI copy: **warsztat** = workshop record; **Realizacja własna …** = model labels only.

| File | Screen ID | Primary FR |
| --- | --- | --- |
| `pulpit.html` | SCR-16 | FR-102–FR-105 |
| `moje-warsztaty.html` | SCR-17 (Widok miesięczny + Lista warsztatów; trzy wejścia + Dodaj warsztat) | FR-33–FR-38, FR-97–FR-101, FR-114, FR-122 |
| `raport-szkic-v2.html` | SCR-07 (workshop sections) | FR-81–FR-96, FR-109–FR-111 |
| `raport-przeslij-dialog.html` | SCR-21 | FR-91–FR-93 |
| `placowka-v2.html` | SCR-06 | FR-05–FR-08, FR-75–FR-80, FR-112–FR-115 |
| `wybor-miesiaca-dialog.html` | SCR-22 | FR-117–FR-120 |
| `raport-szkic-v2-nowa-z-placowki.html` | SCR-07 (preselect) | FR-121 |
| `placowki-listy-v2.html` | SCR-05 / SCR-10 filters | FR-106–FR-108 |
| `szyna-navigation-base.html` | SCR-RAIL-01 | trainer nav order (owner 2026-12-16) |

KPI cards on Pulpit use the same card surface as admin month KPI (`shadow-xs`, `rounded.md`). Workshop section headings use `text-lg` / 18 px semibold. Character counter on course text uses `text-xs` `text-tertiary`.

## Amendment — UI design branch (2026-12-17)

**Status:** Owner-approved 2026-12-17 for the shell. Checked again on 2026-12-17 against `integration/panel-v1` at `3e7547f`. Product behaviour is in [EXPERIENCE.md](EXPERIENCE.md) and [prd-panel-lpa-v3-delta.md](../prd-panel-lpa-v1/prd-panel-lpa-v3-delta.md). Prototype gaps are in [ux-validation-ui-design-2026-12-17.md](ux-validation-ui-design-2026-12-17.md). Integration gaps are in [ux-validation-integration-2026-12-17.md](ux-validation-integration-2026-12-17.md). That validation is not an epic sign-off.

### Visual system as implemented

| Area | Rule on branch | Notes |
| --- | --- | --- |
| Typography | **Inter** via `--font-inter` on `html` / `body` | Replaces Poppins on signed-in shell and hubs |
| Rail width | **256 px** (`w-64`), background `#fcfcfc` | `sidebar-width` 244 px in `theme.css` is not what live shells use |
| Rail items | Trainer: icons + `font-medium` labels, variant `trainer`, row height 36 px. Admin: variant `lpa` | Trainer selected row: `bg-tertiary`, no inset bar. Admin selected row still has the 2 px inset bar |
| Primary actions | Hub pills **32 px** (`h-8`) via `TRAINER_HUB_BUTTON_*` | `primaryActionPillClassName` in `lib/ui/focus-ring.ts` is still `min-h-11` (44 px). Story 23 aligns that shared class to 32 px. Do not bring back the yellow filter-row pill |
| Hub layout | `trainer-hub-page-layout`: canvas white, hairline `border-black/10`, content max **992 px**, gutter **24 px**, UI text **13 px**, page title **22 px** | Photographic promo banners on Pulpit, Raporty, Moje warsztaty, Placówki, Rozliczenia |
| Brand mark | `public/images/brand/lpa-mark.png` in rail header | Copy „Panel LifePlan Academy” ~17 px |
| Focus ring | `outline-brand-solid` (`#FFD803`) on hub chrome | Listed under accepted a11y deviations below |
| Images | **On `3e7547f`:** hub, login, and Pulpit art are WebP, including `login-panel-bez-logo.webp`. Phone banners, the login plate, the month hero, and the Pulpit count art use the stored file (`unoptimized`) so a smaller derivative is not stretched. `images.qualities` includes 90. **Prototype `b2bcb0c`:** hub art is mostly PNG over 1 MB and is not the asset set. W5 stays: no new heavy PNGs, no spaces in names | Story 22 checks the mobile WebP path. Story 23 does not copy prototype PNG bytes |
| Login gate | Split shell: form column keeps the auth exception; art column uses `/images/login/login-panel-bez-logo.webp` plus the logo glow. On a phone the file is served as stored (`unoptimized`) | Not the 2026-12-16 wash |
| Calendar | **Target (W6):** locale `pl-PL`, week starts Monday, Polish month and weekday labels. **Branch:** `Calendar` gets no locale. Default chrome still says „Today” and `aria-label="Date"` | Story 15 |

### Accepted accessibility deviations (launch)

Documented explicitly so audit R-items are not silently “fixed” back to 2026-12-16 tokens without owner intent:

1. **Focus ring on hub chrome:** yellow `brand-500` outline (~1.39:1 on white) instead of `neutral-900` focus-ring.
2. **Primary control height 32 px** on hub pills and some trainer actions (below 44 px WCAG target for pointer).
3. **Rozliczenia table** keeps seven columns and horizontal scroll at narrow widths (~760 px content). It does not collapse into cards. Header and cell type match the trainer list standard below (owner 2026-12-17). Status is gray text, not a yellow pill.
4. **Hub taglines** are one task sentence per screen (owner 2026-12-17). The shared slogan „Każdy warsztat to początek nowej drogi.” is retired. Titles stay in the banner heading.
5. **SCR-22 mockup** `wybor-miesiaca-dialog.html` is stale for launch UI (no month-picker mounted); keep for reference only.
6. **Trainer nav rows are 36 px** and header icon buttons are 32 px. Both are below a 44 px pointer target. They stay with the branch.
7. **Brand image** in the header uses an empty `alt` (decorative beside the wordmark).

The English calendar strings „Today” and „Date” are not an accepted deviation. Story 15 replaces them under W6.

§ Szyna nawigacji now matches the branch. Older mockups (Poppins, 244 px, no icons, bottom bar) are reference only.

### Owner session — list standard and add control (2026-12-17)

The facility list is the trainer list standard. Moje warsztaty and the selected-month list on Raporty use the same row. Rozliczenia stays a seven-column table and uses the same type sizes and gray.

| Token | Rule |
| --- | --- |
| Header | 12 px, semibold, `text-quaternary`, gray `bg-secondary`, `px-6 py-2`. Hidden below `sm` on the stacking lists. |
| Primary cell | 13 px, medium, `text-primary`. Placówka name, workshop termin, report workshop label, settlement facility and amount. |
| Other cells | 13 px, `text-tertiary`. |
| Row | `px-4 py-3` below `sm`, `px-6` from `sm`, hairline `divide-black/10`, hover `#f7f7f7` when the row is a link or button. |
| Frame | `TRAINER_HUB_LIST_FRAME_CLASS`. |

Add-record control, owner 2026-12-17:

- Empty list: the hub secondary button sits in the center of the empty frame. Not on the banner.
- List with rows: the same button sits on the photographic banner. It is not repeated in the table.
- Applies to Placówki („+ Dodaj placówkę”), Moje warsztaty („+ Dodaj warsztat”), and Raporty (the selected month). Pulpit and Rozliczenia do not add a record from the banner.
- The old yellow 44 px pill in the filter row stays unmounted.

The Moje warsztaty calendar section is hidden until the owner shows it again. That hide is a flag in `moje-warsztaty-hub.tsx`, not a change to W6.

### Owner session — records, dialogs, and return (2026-12-17)

These rules supersede the older month-editor card and the heavy modal chrome for trainer record details.

**Row opens a detail dialog.** A click on a row in Moje warsztaty, on a workshop row in the selected Raporty month, on a workshop row on the month page (`/reports?month=`), and on a Placówki row opens a detail dialog. It does not navigate straight into the editor.

**Dialog chrome.** Light overlay (`black/40`, no blur). Panel is white, 12 px radius, hairline `border-black/10`, soft shadow. Title is 17 px medium. Labels are 13 px tertiary. Values are 13 px medium. Status is gray text, not a colored pill. Actions are the 32 px hub pills. Tokens: `TRAINER_HUB_DIALOG_*`.

**Edytuj a workshop.** From Moje warsztaty the edit action opens that workshop’s form (`editWorkshop` on the month route) and offers „Usuń warsztat”. It does not stop on the month summary. „Otwórz raport” still opens the month without entering one workshop. After save or delete from that entry, the trainer returns to the Moje warsztaty list.

**Quick delete.** Each deletable row has a trash control on the right. The click does not open the dialog. Moje warsztaty, the Raporty month list, and the month page delete a draft workshop. A submitted workshop has no trash. Placówki archives the row (`archived_at`); it leaves the active list and stays on past reports. Rozliczenia has no trash.

**Save returns to the previous section.** Saving a facility returns to `/facilities`. Saving a workshop returns to Moje warsztaty when the trainer came from that list, otherwise to the month list with the form closed. Saving the company profile still opens Moje warsztaty.

**New workshop dates.** Adding a workshop from a known month (a Raporty tile or that month’s page) prefills „Data od” and „Data do” with the first and last day of that month. The trainer can change the dates before save.

**Blocked submit.** „Złożenie jest zablokowane” groups missing items under each workshop name. The declaration sits under „Przed złożeniem”, not repeated on every line.

**Mobile menu.** Profil and Wyloguj are rows in the full-screen Menu. Choosing Profil closes the sheet. There is no second popover on the phone.

**Mobile photos.** Hub banners, the Pulpit month hero, the login plate, and the three Pulpit count illustrations are shown from the stored WebP on a phone (`unoptimized`). Do not request a smaller derivative and then stretch it. `images.qualities` includes 90.

### Integration tip `3e7547f` — still open (E09)

These are gaps against this file, not new visual rules. Stories 19–23 close them. W1–W7 stay.

| Item | On `3e7547f` | Story |
| --- | --- | --- |
| Per-hub banner sentence | Pulpit, Raporty, Moje warsztaty, Placówki, and Rozliczenia each have their own sentence. The shared slogan is unused. | 22 keeps them |
| 13 px list | Gray 12 px headers, 13 px primary cell, muted 13 px status. Rozliczenia uses the same type on seven columns. | 22 |
| Add button | Empty list: centered in the frame. Rows exist: on the banner. Hidden yellow header pill: `SHOW_ADD_WORKSHOP_HEADER_BUTTON = false`. | 22 |
| Calendar section | `SHOW_MOJE_WARSZTATY_CALENDAR = false`. W6 stays in the calendar component. | 22 |
| Detail dialogs | Workshop and facility rows open the light hub dialog. | 20, 21 |
| `editWorkshop` | Edytuj opens the form and returns to `#lista-warsztatow` when the trainer came from Moje warsztaty. | 21 |
| Trash | Draft workshop delete. Facility archive. No trash on a submitted workshop or on Rozliczenia. | 20, 21 |
| Facility dialog title | The facility dialog title is an `h2` only. It needs an accessible dialog title. The workshop dialog has the same gap. | 20, 21 |
| Delete and archive errors | The list trash ignores a failed action. Archive has no confirmation. | 20, 21 |
| Mobile Menu | Profil and Wyloguj are rows. The dual-role lines „Mój raport” / „Administracja” and the account name are missing on that sheet. The desktop account menu still has them. | 22 |
| Admin visual parity and „Eksport” in the command menu | Not brought over from `b2bcb0c`. Keep W3 display names. | 23 |
| 32 px shared pill, breadcrumbs, auth-gate links | Hub buttons are 32 px. `primaryActionPillClassName` is still 44 px. Breadcrumbs are `text-sm` and underlined. `check-mail`, signup, and forgot-password links are not `AUTH_GATE_NAV_LINK_CLASS`. Login already uses that class. | 23 |
| `panel-rail-header.tsx` | Present only on `b2bcb0c`, and nothing imports it there. Do not mount a second „Panel LPA” title beside the brand mark unless the owner says so. | 23 |
