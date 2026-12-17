---
title: "UX audit — branding and hub shell, 2026-12-17"
template: ux-audit
status: final
created: 2026-12-17
updated: 2026-12-17
owner_resolution: 2026-12-17
sources:
  - DESIGN.md
  - EXPERIENCE.md
  - ../tickets/epic-panel-administratora-i-eksporty/EXPERIENCE.md
  - ../../../docs/engineering/integrations/ux-design-policy.md
---

# UX audit — branding and hub shell, 2026-12-17

Audit of the UI and branding on `cursor/ui-design` at `ff38df4`, compared with `origin/cursor/visual-ui`. The accepted visual contract is [DESIGN.md](DESIGN.md). The accepted behavior contract is [EXPERIENCE.md](EXPERIENCE.md). Admin export behavior is also in the epic [EXPERIENCE.md](../tickets/epic-panel-administratora-i-eksporty/EXPERIENCE.md).

## Table of Contents

- [Executive scorecard](#executive-scorecard)
- [Audit scope and baseline](#audit-scope-and-baseline)
- [Usability and task clarity](#usability-and-task-clarity)
- [Visual hierarchy and craft](#visual-hierarchy-and-craft)
- [State and edge coverage](#state-and-edge-coverage)
- [Accessibility and keyboard](#accessibility-and-keyboard)
- [Responsive and consistency](#responsive-and-consistency)
- [Remediation backlog](#remediation-backlog)
- [Assumptions](#assumptions)
- [Open questions](#open-questions)

## Executive scorecard

**Verdict: Friction.** The branch ships a second shell — Inter, a 256 px near-white rail, photographic hubs, and 32 px pills — beside the accepted Poppins, 244 px, token shell. Login still accepts a password. Admin counts and both `.xlsx` downloads still exist. A trainer on a phone, and an administrator who looks for one export home, now has to guess which chrome is the contract.

| Dimension | Score | Why this score |
| --- | --- | --- |
| Usability and task clarity | Friction | Profil left the rail. Rozliczenia arrived. Export lives in the Przegląd toolbar and on a new page. |
| Visual hierarchy and craft | Adequate | Hubs share one craft language. Pulpit stacks several pictures. The shared slogan does not name the task. |
| State and edge coverage | Friction | Admin read errors still retry. Rozliczenia errors do not. Empty hubs add a second sentence and an icon. |
| Accessibility and keyboard | Friction | `lang="pl"`, labels, and `aria-current` hold. New primary controls are 32 px. New chrome still uses the yellow focus ring DESIGN.md forbids. |
| Responsive behavior | Friction | Auth and hub art switch by breakpoint. The trainer bottom bar is gone. Rozliczenia is a 760 px table. |
| Design consistency | Friction | Rail, type, font, export map, and the auth art half disagree with the accepted tokens. The login form half still matches the auth exception. |

**Highest-impact blockers**

1. **F-02 — Phone trainer wayfinding.** `TrainerPanelBottomTabs` is no longer mounted. Below `md` the only trainer navigation is a full-screen dialog.
2. **F-03 — Export is in two homes.** The overview body lost its download block. The Przegląd toolbar still downloads both files, and `/admin/export` repeats them.
3. **F-08 — Focus and target size.** `primaryActionPillClassName` dropped from `min-h-11` (44 px) to `h-8` (32 px). `focusRingClassName` is still `outline-brand-solid` (`#FFD803`), which [DESIGN.md](DESIGN.md) rates at 1.39:1 on white.

**First slice to build:** [R-1 — Trainer phone bar](#r-1--trainer-phone-bar). It restores a labeled bar under 640 px for the same destinations the desktop rail shows, at 44 px height. It does not delete Rozliczenia.

## Audit scope and baseline

**Range.** `git log --oneline origin/cursor/visual-ui..HEAD` is ten commits, `400f151` through `ff38df4`. `git diff --stat origin/cursor/visual-ui...HEAD` is 111 files, +4804 / −1068. HEAD is `ff38df4` `feat(ui): add a dedicated admin export page and trainer settlements hub`.

| Commit | What the message names |
| --- | --- |
| `400f151` | Moje warsztaty promo hero on `/months` |
| `a046665` | Shared trainer hub banners and the Pulpit month hero |
| `1345b15` | Raporty promo banner art |
| `babe3ed` | Claude-style trainer shell, forms, and hub chrome |
| `437d473` | Auth hero art, trainer profile, hub polish |
| `21f519a` | Mobile hero art on the auth gate |
| `abd4889` | One-shot login hero logo glow |
| `ec76a72` | Login logo painted on the empty hero plate |
| `366594e` | Logo paint so torso and legs reveal in one motion |
| `ff38df4` | Dedicated admin export page and trainer settlements hub |

**Surfaces read in code.** Login hero (`lib/ui/components/ui/auth-split-shell.tsx`, `login-logo-glow.tsx`, `login-page.tsx`). Trainer shell, top bar, rail, account menu. Hub banners, Pulpit, Moje warsztaty, Raporty, facilities list. Admin shell, sidebar, overview, matrix title, trainers title, export page, settlements hub.

**Contracts.** [DESIGN.md](DESIGN.md) status `accepted`, updated 2026-12-16, including the auth-gate exception and the 244 px rail. [EXPERIENCE.md](EXPERIENCE.md) status `accepted`, updated 2026-12-16, including the four trainer destinations and the admin export rules. Epic admin EXPERIENCE status `accepted`, updated 2026-12-14. `modules.core-tools.design_system` is empty. There is no `BRAND.md` in the initiative. Brand rules are the [Brand & Style](DESIGN.md#brand--style) section. DESIGN.md still says the foundation mark file is not in the repository. This branch adds `public/images/brand/lpa-mark.png` and uses it in both shells.

**How this audit was grounded.** Screenrove was not called. `pick_reference` / `wait_for_pick` were not called. Findings come from the git range and the files above. No browser session was run. The custom facilitate library `_bmad/custom/facilitate-templates` was missing from disk. The `ux-audit` template still merged from `.agents/skills/bmod-method/doc-templates` with no `order_problems`.

**Inherited versus new.** On `origin/cursor/visual-ui` the trainer rail was already Pulpit, Raporty, Moje warsztaty, Placówki, Profil, and Raporty already rendered `monthTiles`. The admin rail was already Przegląd, Macierz, Trenerzy, Placówki. The month toolbar already rendered `AdminExportButtons`, and the overview panel body rendered them again. This branch replaces Profil with Rozliczenia, removes the overview body block, adds `/admin/export`, and changes the shell.

**Held on purpose.** Pulpit counters are workshops, children, and facilities, with no money amount in `pulpit-panel.tsx`. The login form still uses a black full-width **Zaloguj**, `rounded-xl`, and `focus:ring-blue-500`, which matches the [auth-gate exception](DESIGN.md#auth-gate--full-bleed-scr-01-scr-02-scr-11). `app/layout.tsx` still sets `lang="pl"`. Admin read failure still shows „Nie udało się wczytać danych.” and „Spróbuj ponownie”.

**Non-goal.** No facility `.xlsx` export. The owner deferred that. This audit does not add it and does not list it as a fix.

## Usability and task clarity

**Score: Friction.**

**F-01 — Trainer destinations.** [EXPERIENCE.md](EXPERIENCE.md) under Trener names four rail goals: Pulpit, Moje warsztaty, Placówki, Profil. The month grid and the workshop list are both Moje warsztaty. The rail at `features/account/trainer-panel-nav-items.ts` lines 18–48 is now Pulpit, Raporty, Moje warsztaty, Placówki, Rozliczenia, each with an icon. Profil is a row in `trainer-account-menu.tsx` (label „Profil”, href `/company`). Search keywords still include `/company`, so search can find Profil. The rail cannot.

Raporty as a separate rail item, and the month grid on `/reports`, were already on `origin/cursor/visual-ui`. This branch keeps that split and dresses it with promo art. `MOJE_WARSZTATY_TAB_MONTH` („Widok miesięczny”) has no TSX render. `moje-warsztaty-hub.tsx` shows filters and the workshop list.

**F-02 — Phone path.** The trainer layout diff removes `<TrainerPanelBottomTabs />`. The component file remains and is not imported. `trainer-shell.tsx` lines 72–81 open `#trainer-mobile-nav` as a dialog. A trainer who used the bottom labels now opens **Menu** first. The dialog does list the rail labels, including „Rozliczenia”.

**F-03 — Export homes.** [EXPERIENCE.md](EXPERIENCE.md) under Administrator says the month export is on Przegląd and on Macierz. The epic contract says SCR-14 is counts and both exports, and one click downloads one whole-month file.

| Entry | Base `visual-ui` | HEAD `ff38df4` |
| --- | --- | --- |
| Przegląd body | `AdminExportButtons` in the overview panel | Removed. Overview is the title plus three counts |
| Przegląd toolbar | Both downloads | Both downloads. `app/(admin)/admin/page.tsx` does not pass `hideExportButtons` |
| Macierz toolbar | Both downloads | Both downloads |
| Trenerzy toolbar | Both downloads | Both downloads |
| Rail | Four items | Fifth item „Eksport raportów” → `/admin/export` |
| `/admin/export` | Absent | List of two files. Toolbar downloads hidden |
| Menu poleceń | Two file actions on the shared toolbar pages | File actions plus a link to `/admin/export` (`admin-command-menu.tsx` lines 84–104) |

The overview body no longer contains the download block. The Przegląd toolbar still runs „Pobierz listę warsztatów .xlsx” and „Pobierz zestawienie trenerów .xlsx”. The new page repeats the same files as „Pobierz” links in a table (`admin-export-buttons.tsx` layout `list`).

```mermaid
flowchart TD
  rail[Rail: Eksport raportów]
  overview[Przegląd toolbar]
  matrix[Macierz toolbar]
  trainers[Trenerzy toolbar]
  page["/admin/export"]
  menu[Menu poleceń]
  file[Two whole-month .xlsx files]
  rail --> page
  page --> file
  overview --> file
  matrix --> file
  trainers --> file
  menu --> page
  menu --> file
```

**F-11 — Rozliczenia is a new task the map does not name.** Route `/settlements` is in `proxy.ts` protected prefixes. The hub title is „Rozliczenia”. The tagline is „Kwoty netto naliczone i oczekujące na zatwierdzenie.” Four cards show PLN totals. The table column „Ilość × stawka” renders `quantity × formatSettlementPln(rateGrosz)` (`settlement-ledger.ts` line 163). [EXPERIENCE.md](EXPERIENCE.md) says the panel shall not show the rate, and Pulpit shall not show a money amount. Pulpit still complies. Rozliczenia does not. A trainer can read a unit rate in the row.

**What still helps.** Rail labels are the Polish words, with icons beside them. Admin overview still says „Przegląd miesiąca” and shows Szkic, Złożony, and Brak. Export failure copy is still „Nie udało się pobrać pliku.” A missing month still disables download and shows „Wybierz miesiąc, żeby pobrać plik.”

## Visual hierarchy and craft

**Score: Adequate.**

The new hub language is internally consistent. `trainer-hub-page-layout.ts` sets chrome `#fcfcfc`, canvas white, hairline `border-black/10`, content `max-w-[992px]`, 24 px gutters, 13 px UI text, 22 px page titles, and 32 px pills. Promo banners share `TrainerHubPromoBanner`: rounded art, white title, tagline, and on small screens a solid `#2A5470` text plate (`trainer-hub-promo-banner.tsx` line 98).

**F-05 — Font.** `app/layout.tsx` loads `Inter` as `--font-inter`. `lib/ui/styles/theme.css` lines 3–4 set `--font-body` and `--font-display` to that variable. The base branch loaded Poppins at weights 400, 500, and 700. [DESIGN.md](DESIGN.md) typography and Do's and Don'ts say the face is Poppins and that Inter from `theme.css` stays out.

**F-06 — Rail.** Trainer `panel-rail-aside.tsx` line 35 and admin `admin-shell.tsx` line 60 use `w-64` (256 px) and `bg-[#fcfcfc]`. `--width-sidebar` remains 244 px in `theme.css` line 151 and is not what these shells use. [DESIGN.md](DESIGN.md) sets `sidebar-width` 244 px and rail fill `bg-tertiary` (`neutral-100` `#F4F5F6`). Both shells show the mark plus „Panel LifePlan Academy” at 17 px. The rail header copy in DESIGN.md is „Panel LPA”.

**F-16 — Icons and current item.** DESIGN.md says rail items have no icons in v1, current fill `neutral-200`, and a 2 px `brand-500` inset bar from 1024 px. `nav-item.tsx` still has that treatment on variant `lpa` (lines 15–20). Both live rails pass variant `trainer` (admin sidebar line 44, trainer sidebar). The trainer variant is 36 px, `rounded-lg`, icon plus medium label, and selected fill `bg-tertiary` with no inset bar (lines 22–27).

**F-10 — Picture stack and voice.** Pulpit renders a promo banner (`/images/pulpit/pulpit.png`, flipped), a greeting in `text-2xl font-bold`, a month illustration, and three KPI windows with their own art (`pulpit-panel.tsx` lines 296–430). The month task is readable. The pictures compete with it. [EXPERIENCE.md](EXPERIENCE.md) voice is imperative or a statement of absence, without slogans. Pulpit, Raporty, Moje warsztaty, and Placówki share „Każdy warsztat to początek nowej drogi.” (`report-messages.ts` line 72). Raporty already has a task sentence, `RAPORTY_PAGE_SUBTITLE`, and the banner does not use it. Rozliczenia uses its own money tagline. Login hero paint is `#f99b00` (`login-logo-glow.module.css` line 39 and `login-logo-glow.tsx` lines 67 and 80), which is not `brand-500` `#FFD803`.

**F-09 — Auth art.** The form column still matches the 2026-12-16 exception. The art column does not. `auth-split-shell.tsx` line 16 uses `/images/login/login-panel-bez-logo.png` instead of the wash `#E8F7FB` plus `RibbonFieldGradient`. The back control is a 40 px circle, label „Wróć na stronę główną”. `RibbonFieldGradient` remains only as the fallback plate inside the Pulpit month card when a month has no art (`pulpit-panel.tsx` lines 370–374).

**F-15 — Month tile.** The accepted Moje warsztaty rule paints the selected month with `brand-500`. Raporty selected tiles use `border-black/10 bg-white` on `#f7f7f7` (`raporty-hub.tsx` lines 166–168).

Admin overview and the export page use the 22 px hub title. `admin-matrix-list.tsx` line 153 and `admin-trainers-list.tsx` line 90 still use `text-display-xs`. Those two list files are outside this diff. The shell around them changed, so Macierz and Trenerzy now sit in the new chrome with the old title token. That split is visible, and it is the part that still matches the 24 px screen title in DESIGN.md.

## State and edge coverage

**Score: Friction.**

| Surface | Empty | Read or action error | Loading | Permission |
| --- | --- | --- | --- | --- |
| Login | — | Field text plus `role="alert"`; dead link „Ten link nie działa.” | Submit disables the button | Signed-in bounce in `proxy.ts` |
| Pulpit | „Brak pozycji do uzupełnienia.” on the gap list | No read-error banner in `pulpit-panel.tsx`. `app/(trainer)/pulpit/page.tsx` renders the loader result directly | No skeleton in the panel | `guardTrainerMonthsPage` |
| Raporty | Icon, title, hint, and actions inside `TrainerHubEmptyState` | Not rendered in `raporty-hub.tsx` | No skeleton in the hub | Trainer layout redirect |
| Moje warsztaty | List section owns the empty year copy | Not rendered in the hub file | No skeleton in the hub | Trainer layout redirect |
| Placówki | „Nie masz placówek.” plus hint plus „+ Dodaj placówkę” | Filter miss has „Nic nie pasuje.” and „Wyczyść filtr” | No skeleton in the list | Trainer layout |
| Rozliczenia | One table cell: „Brak pozycji do rozliczenia.” | `role="alert"` text „Nie udało się wczytać rozliczeń.” No retry button (`settlements-hub.tsx` lines 83–86) | No skeleton | Login redirect only |
| Admin overview | „Brak danych tego miesiąca.” Counts hidden. Toolbar downloads stay | `AdminReadError` with „Spróbuj ponownie” | Not in the panel | `guardAdminRoute` |
| Admin export | Disabled „Pobierz” plus „Wybierz miesiąc, żeby pobrać plik.” | „Nie udało się pobrać pliku.” Month stays | Download handler sets no pending state | `guardAdminRoute` |
| Powiadomienia | Always „Brak nowych powiadomień.” (`trainer-notifications-menu.tsx` line 42) | — | — | Trainer shell |

**F-12 — Pattern gaps.** [EXPERIENCE.md](EXPERIENCE.md) state patterns say a read error is the banner „Nie udało się wczytać danych.” plus „Spróbuj ponownie”, and an empty list is one sentence and one action, without an illustration. Rozliczenia uses a different error sentence and no retry. `TrainerHubEmptyState` (`trainer-hub-empty-state.tsx` lines 26–40) adds an icon, a 15 px title, and an optional second sentence. Promo art sits above those empty regions. The art is a page header, and the empty component is a second illustration-like block. The notifications bell is a control whose only state in code is the empty sentence. Reminder copy MSG-01 and MSG-02 remains mail in the contract. This menu does not show those sentences.

Offline copy „Brak połączenia. Zapis nie doszedł.” does not appear in the new settlements hub or the export panel.

Login reduced motion is handled. `armGlow` returns when `prefers-reduced-motion: reduce` matches, and the CSS module sets `.finish` to opacity 1 under that query, so the painted mark remains and the stroke animation does not run (`login-logo-glow.module.css` lines 151–162).

## Accessibility and keyboard

**Score: Friction.**

[EXPERIENCE.md](EXPERIENCE.md) [Accessibility floor](EXPERIENCE.md#accessibility-floor) opts this product into WCAG 2.2 AA for the sketch: text 4.5:1, focus outline 3:1, target at least 24×24 px, primary action on a narrow band at least 44 px tall, status as a word plus color, `lang="pl"`, reduced motion, labeled fields, and focus return from dialogs. That floor is in scope because the accepted contract names it.

**F-08 — Ring and height, introduced or spread by this branch.**

| Control | Evidence | Floor |
| --- | --- | --- |
| Shared focus class | `lib/ui/focus-ring.ts` lines 2–3: `outline-brand-solid`. Light `--color-focus-ring` in `theme.css` line 404 is `neutral-900`. The class does not use it | DESIGN.md: do not paint the focus ring yellow. Yellow on white is 1.39:1 |
| Where the new chrome uses that class | Trainer menu and search buttons, admin „Zwiń panel boczny”, gap-list summary | Same |
| Rail item focus | `nav-item.tsx` uses `outline-focus-ring` on both variants | Matches the neutral-900 token |
| Primary pill | Diff of `focus-ring.ts`: `min-h-11 px-4 py-3` became `h-8! min-h-8!` and 13 px type | Narrow primary height 44 px. 32 px still clears the 24 px minimum |
| Phone menu button | `trainer-top-bar.tsx` lines 108–117: `size-8` (32 px) | This is the only phone wayfinding control after F-02 |

**What holds.** `html lang="pl"`. Nav links set `aria-current="page"` when current. Icons in the rail are `aria-hidden` and the label is text. The mobile trainer dialog is `role="dialog"` and `aria-modal="true"`, named „Menu”. The logo glow SVG is `aria-hidden`. Hero photos in the auth shell and hub banners use `alt=""`. The desktop Pulpit month image uses `featuredHeroArt.alt` (a scenic description from `resolvePulpitHeroArt`). The mobile copy of that image is `alt=""` inside `aria-hidden`. Export and settlements tables have column headers. Status pills include words („Szkic”, settlement status labels). The login password button has „Pokaż hasło” / „Ukryj hasło”. Fields have `htmlFor` labels.

**Contrast this audit did not measure.** Desktop hub titles are white on a gradient over a photograph. This pass did not sample pixels. The small-screen plate is the solid `#2A5470` behind white type. A pass/fail number for the photograph is not claimed here.

**F-13 — Admin under 640 px, carried and still true.** `admin-shell.tsx` lines 57–64 keep `hidden … sm:flex`. Below 640 px the rail is not in the layout. The header has the mark, the wordmark, the role switcher, and a collapse button that is `hidden … lg:inline-flex`. There is no button that opens Macierz, Trenerzy, Eksport raportów, or Placówki. The base shell had the same `hidden sm:flex` rail and a small-screen text label „Panel LPA”, also without an opener. This branch replaced that label with the mark and left the hole. [EXPERIENCE.md](EXPERIENCE.md) says that under 1024 px the administrator opens the same rail from the header.

## Responsive and consistency

**Score: Friction** for responsive behavior and **Friction** for design consistency. The six-dimension row above splits them. This section is the template's combined heading.

**Responsive**

- Auth art changes crop at `lg` (`auth-split-shell.tsx` lines 17–21 and 104–129). The form column scrolls.
- Hub banners show a separate mobile frame under `md` and a desktop cover from `md`.
- Trainer rail is `hidden` until `md` (768 px) in `panel-rail-aside.tsx`. The accepted trainer rule hides the rail under 640 px and shows the bottom bar. From 640 px to 767 px this branch shows neither the rail nor the bottom bar. The dialog is the navigation.
- Admin rail is 256 px from 640 px up. The collapse control appears at `lg` (1024 px). From 640 px to 1023 px the rail stays open at 256 px.
- Rozliczenia table sets `min-w-[760px]` inside `overflow-x-auto` (`settlements-hub.tsx` line 108). A phone can scroll the seven columns. The accepted admin pattern turns rows into cards under 1024 px. This new trainer table does not.
- Pulpit KPI windows are one column, then `sm:grid-cols-3` from 640 px.

**Consistency, contract versus HEAD**

| Topic | Accepted contract | On this branch |
| --- | --- | --- |
| Body font | Poppins | Inter |
| Rail width and fill | 244 px, `neutral-100` | 256 px, `#fcfcfc` |
| Rail header | „Panel LPA”, no icons | Mark + „Panel LifePlan Academy”, icons, trainer variant |
| Trainer rail items | Pulpit, Moje warsztaty, Placówki, Profil | Pulpit, Raporty, Moje warsztaty, Placówki, Rozliczenia |
| Phone trainer nav | Bottom bar, full labels, under 640 px | Dialog under 768 px. Bottom-tab file unmounted |
| Admin destinations | Przegląd, Macierz, Trenerzy, Placówki | Those four plus Eksport raportów |
| Export placement | Przegląd and Macierz. Two secondary buttons | Toolbar on Przegląd, Macierz, and Trenerzy. List page with link-styled „Pobierz”. Menu link |
| Auth art | Wash `#E8F7FB` and ribbon. Black primary. Blue focus | Photo plate and `#f99b00` paint. Form half unchanged |
| Empty | One sentence, one action, no illustration | Icon, title, optional hint, promo art above |
| Rate on screen | Panel shall not show the rate | Rozliczenia column „Ilość × stawka” prints the rate in PLN |
| Focus ring | `neutral-900` | New chrome uses `outline-brand-solid` |
| Screen title | `text-display-xs` 24 px | Hub pages 22 px / `sm:text-2xl`. Macierz and Trenerzy lists still 24 px |

Yellow as a count chip appears on Pulpit: `bg-[#F8B322]` with `text-primary` (`pulpit-panel.tsx` line 452). DESIGN.md says yellow is not a status color. The number is also text, so color is not the only signal. `#F8B322` is not `brand-500`.

## Remediation backlog

Slices are for Sofia or `bmad-build`. This audit does not implement them. Default is the accepted contract. [Open questions](#open-questions) name the places an owner can keep the new work instead. Do not start R-2 and an opposite „put the buttons back on the overview body” slice in the same change.

### R-1 — Trainer phone bar

- **Severity:** High. Finding F-02.
- **Target:** `app/(trainer)/layout.tsx`, `features/account/components/trainer-shell.tsx`, `features/account/components/trainer-panel-bottom-tabs.tsx`, `features/account/trainer-panel-nav-items.ts`.
- **Fix:** Under 640 px, mount a bottom bar whose labels match the desktop rail, in the same order, with `aria-current="page"` and a 2 px brand bar on the current item. Each target is at least 44 px tall. The words stay the full Polish labels. They may wrap to two lines. They do not become icons. The full-screen menu is not the only way to those labels. This slice does not add or remove a destination. Profil stays in the account menu until OQ-1.
- **Verification:** At 390 px, the bar shows Pulpit, Raporty, Moje warsztaty, Placówki, and Rozliczenia without a dialog. Keyboard reaches each label. The current route sets `aria-current`. At 1280 px the bar is absent and the rail shows the same five labels.

### R-2 — One Przegląd, export page keeps the files

- **Severity:** High. Finding F-03.
- **Target:** `app/(admin)/admin/page.tsx`, `app/(admin)/admin/trainers/page.tsx`, `features/admin/components/admin-month-toolbar.tsx`, `features/admin/components/admin-overview-panel.tsx`. Leave `app/(admin)/admin/matrix/page.tsx` and `app/(admin)/admin/export/page.tsx` as the download homes.
- **Fix:** Pass `hideExportButtons` on Przegląd and on Trenerzy. Keep the two secondary downloads on Macierz. Keep `/admin/export` and the rail item for this slice. On an empty Przegląd month, keep „Brak danych tego miesiąca.” and add a link labeled „Eksport raportów” that keeps the selected `month` query. Menu poleceń keeps the two file actions.
- **Verification:** Przegląd shows counts and the month select, and does not show „Pobierz listę warsztatów .xlsx”. Macierz still downloads one file per click. `/admin/export?month=` downloads the same two files. Trenerzy has no download buttons. A failed download still shows „Nie udało się pobrać pliku.” and keeps the month.

### R-3 — Admin phone opener

- **Severity:** High. Finding F-13.
- **Target:** `features/account/components/admin-shell.tsx`, `features/account/components/admin-panel-sidebar.tsx`.
- **Fix:** Under 640 px, a header button opens the same admin destinations the rail shows, including „Eksport raportów” while R-2 keeps that item. Esc closes it and returns focus to the button. From 640 px to 1023 px, the same button can collapse the 256 px rail so the table has the width.
- **Verification:** At 390 px, keyboard and pointer reach Przegląd, Macierz, Trenerzy, Eksport raportów, and Placówki. At 800 px the rail can collapse. At 1280 px the desktop rail matches.

### R-4 — Rate off the settlements row

- **Severity:** High. Finding F-11.
- **Target:** `features/settlements/domain/settlement-ledger.ts`, `features/settlements/domain/settlement-messages.ts`, `features/settlements/components/settlements-hub.tsx`.
- **Fix:** Keep `/settlements`, the four net totals, and the row amount. Remove the unit rate from the visible row. The quantity column shows the quantity. It does not show `formatSettlementPln(rateGrosz)`. Pulpit still shows no money.
- **Verification:** A populated row has no second zł figure beside the net amount. The header is not „Ilość × stawka”. Pulpit KPI text is still warsztat, dziecko, and placówka counts.

### R-5 — Neutral focus and 44 px primary

- **Severity:** High. Finding F-08.
- **Target:** `lib/ui/focus-ring.ts`, hub buttons that use `TRAINER_HUB_BUTTON_PRIMARY_CLASS` and `primaryActionPillClassName`, and the phone menu button in `features/account/components/trainer-top-bar.tsx`.
- **Fix:** Point `focusRingClassName` at the `neutral-900` focus token, the same token `outline-focus-ring` already uses. Under 640 px, the primary hub action and the phone menu button are at least 44 px tall. Desktop dense toolbars may stay 32 px.
- **Verification:** The focus outline on the phone menu button is `#081A33`. The Raporty submit button is at least 44 px tall at 390 px. The body font is unchanged in this slice.

### R-6 — Rozliczenia error retry

- **Severity:** Medium. Finding F-12.
- **Target:** `features/settlements/components/settlements-hub.tsx`, `app/(trainer)/settlements/page.tsx`.
- **Fix:** When `readError` is set, show „Nie udało się wczytać danych.” and a „Spróbuj ponownie” button that refreshes the route. Keep the empty copy „Brak pozycji do rozliczenia.” as the one empty sentence, with no extra action, because the trainer cannot create a ledger row from this screen.
- **Verification:** A failed read shows the retry button and no totals. An empty ledger shows one sentence inside the table and no error banner.

### R-7 — Rozliczenia rows on a phone

- **Severity:** Medium. Finding in the responsive table above.
- **Target:** `features/settlements/components/settlements-hub.tsx`.
- **Fix:** Under 640 px, each line is a stacked block with the same column words: Placówka, Termin realizacji, Podstawa, Ilość, Kierunek, Kwota netto, Status. The status word stays visible. No horizontal scroll is required to read Placówka and Kwota netto.
- **Verification:** At 390 px the page does not scroll sideways. Each word from the header is present on the card.

### R-8 — Banner tagline names the task

- **Severity:** Medium. Finding F-10.
- **Target:** `features/report/components/trainer-hub-promo-banner.tsx` call sites in Pulpit, Raporty, Moje warsztaty, and `facility-list.tsx`.
- **Fix:** Replace „Każdy warsztat to początek nowej drogi.” on those four screens with the task sentence that screen already owns. Raporty uses `RAPORTY_PAGE_SUBTITLE`. Placówki does not use the warsztat slogan. Leave the photographs in place until OQ-2.
- **Verification:** The four banners show four different task sentences. Rozliczenia still shows its money tagline.

### R-9 — Poppins and rail tokens after the owner confirms the shell

- **Severity:** Medium. Findings F-05, F-06, and F-16. Build this only when OQ-2 chooses the accepted tokens.
- **Target:** `app/layout.tsx`, `lib/ui/styles/theme.css`, `features/account/components/panel-rail-aside.tsx`, `features/account/components/admin-shell.tsx`, `features/account/components/panel-nav-link.tsx`, `lib/ui/components/application/app-navigation/base-components/nav-item.tsx`.
- **Fix:** Load Poppins at 400, 500, and 700 on `--font-poppins`. Point `--font-body` and `--font-display` at that variable. Both shells use `var(--width-sidebar)` (244 px) and `bg-tertiary`. Current items use the `lpa` selected style: `neutral-200` fill and the inset 2 px `brand-500` bar from 1024 px. Header string is „Panel LPA”. The mark image may stay, with empty alt, beside that string.
- **Verification:** The computed body font is Poppins. The rail measures 244 px. The current item shows the yellow inset at 1280 px and the fill without the inset under 1024 px.

**Explicit non-goals**

- No facility `.xlsx` export.
- No edit to DESIGN.md, EXPERIENCE.md, the PRD, or the architecture spine in this audit.
- No package install. No Screenrove pick flow.
- No removal of the login photograph inside these slices. That choice is OQ-2.

## Assumptions

- This pass did not render the app. Scores use source, the git diff, and the accepted contracts. A pixel contrast failure on photographic heroes is not claimed.
- Raporty in the rail, and the month grid on `/reports`, are inherited from `origin/cursor/visual-ui`. They still disagree with EXPERIENCE.md. They are not credited to `ff38df4` alone.
- The admin hole under 640 px is inherited. The new header still has it, so it stays in the score.
- White text on the solid `#2A5470` plate was not laboratory-measured. The desktop photo gradient was not measured.
- R-1 keeps Rozliczenia on the phone bar because the desktop rail already shows it. A return to exactly four destinations waits on OQ-1.

## Owner resolution (2026-12-17)

The product owner closed this audit for implementation planning: **everything stays as on branch `cursor/ui-design` at HEAD** (including Claude-style trainer **Menu** on mobile with no bottom bar, five trainer rail items, `/settlements`, fifth admin item **Eksport raportów**, photographic hubs, Inter / 256 px chrome, login photo plate, export shortcuts on admin month toolbars, and settlements row copy as shipped).

Remediation slices **R-1 through R-9 are not scheduled.** Reopen only on a new owner decision or a regression bug. [EXPERIENCE.md](EXPERIENCE.md) was amended the same day to match navigation and export IA.

| ID | Was | Closed as |
| --- | --- | --- |
| OQ-1 | Trainer rail count and Profil placement | Keep Pulpit, Raporty, Moje warsztaty, Placówki, Rozliczenia; Profil in account menu |
| OQ-2 | Token rollback vs new shell | Keep current UI chrome (no R-9) |
| OQ-3 | Export homes | Keep `/admin/export` plus existing toolbar shortcuts |
| F-02 | Phone bottom bar | Accepted: Menu-only mobile nav |

`DESIGN.md` was **not** rewritten in this pass. Engineering may still align tokens in a later DESIGN amendment if the owner wants a single written visual contract.

## Open questions

No open questions remain for this audit after the owner resolution above.
