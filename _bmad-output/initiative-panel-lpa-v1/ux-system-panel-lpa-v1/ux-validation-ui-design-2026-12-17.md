# UX validation — `cursor/ui-design` (2026-12-17)

Reviewer role: Sally. Compared [DESIGN.md](DESIGN.md) and [EXPERIENCE.md](EXPERIENCE.md) on `integration/panel-v1` (after docs PR #61) with the UI at `origin/cursor/ui-design` `b2bcb0c`.

Rule used here: when the screen and the doc disagree about what the trainer sees, the branch wins, and the doc is corrected. W3, W4, W5, and W6 are owner-approved overrides of branch behavior. Those stay in the docs as the target. The gap list says the branch does not do them yet.

This file does not sign off the epic.

## What already matched

- Trainer rail: Pulpit `/pulpit`, Raporty `/reports`, Moje warsztaty `/months`, Placówki `/facilities`, Rozliczenia `/settlements`. Icons from `@untitledui/icons`. Profil is `TrainerAccountMenu` → `/company`, label „Profil”.
- No mounted bottom bar. `trainer-panel-bottom-tabs.tsx` exists and is not imported.
- Header **Menu** is `md:hidden` and opens a full-screen `role="dialog"` (`aria-label="Menu"`). Close control „Zamknij menu”. Escape closes it.
- Rail width `w-64` (256 px), trainer chrome `#fcfcfc`, wordmark „Panel LifePlan Academy” at about 17 px with `lpa-mark.png`.
- Root font is Inter (`--font-inter` on body and display).
- Trainer nav variant: height 36 px, `font-medium`, selected `bg-tertiary`, no inset bar.
- Admin nav includes „Eksport raportów” → `/admin/export`. Order: Przegląd, Macierz, Trenerzy, Eksport raportów, Placówki.
- Login art column is photographic (`login-panel-bez-logo.png`) plus logo glow. Not the 2026-12-16 wash.
- Hub banners use `next/image`. Tagline „Każdy warsztat to początek nowej drogi.”
- Notifications title „Powiadomienia”, body „Brak nowych powiadomień.”
- SCR-22 is not mounted. Add-workshop entries do not open a month picker.
- Profile heading „Profil firmy”. Success „Profil zapisany.”

## Gaps, and the doc change

| ID | Branch | Doc before this review | Doc now |
| --- | --- | --- | --- |
| UX-1 | Trainer items are 36 px, `font-medium`, selected `bg-tertiary`. Admin variant `lpa` still has `bg-quaternary` and a 2 px inset bar. | Amendment said both variants use `bg-tertiary` and no inset, and labels are semibold. Rail table still described 244 px, no icons, and a bottom bar below 640 px. | Rail table and amendment match the branch. Admin inset stays. |
| UX-2 | Menu breakpoint is `md` (768 px), not 640 px. | EXPERIENCE said `md` in one paragraph and the DESIGN table said 640 px and a five-item bottom bar including Profil. | Both say Menu below `md`. No bottom bar. |
| UX-3 | Logout is „Wyloguj” inside the account menu at the rail footer. On a phone that menu sits inside the Menu dialog. The header has no separate logout control. | EXPERIENCE said phone logout is in the header and in Menu. | EXPERIENCE matches the branch. |
| UX-4 | Search results are `TRAINER_PANEL_NAV_ITEMS` only (five hubs). `SEARCH_KEYWORDS` contains `/company` and nothing reads it. Button copy „Szukaj w panelu…”. Dialog placeholder „Szukaj sekcji panelu…”. Ctrl+K is wired. | FR-125 acceptance and EXPERIENCE said search includes Profil. | Docs match the branch. Adding Profil is an open question, default no. |
| UX-5 | Empty bell copy is exactly „Brak nowych powiadomień.” | EXPERIENCE said an unspecified Polish empty state. | Exact sentence is in EXPERIENCE and the PRD copy table. |
| UX-6 | Profile labels: „Imię”, „Nazwisko”, „Telefon”, „E-mail rozliczeniowy”, and two long radio sentences (invoice activity / contract). Not „Telefon kontaktowy”, „E-mail do rozliczeń”, „Faktura”, or „Umowa zlecenie”. | EXPERIENCE, PRD acceptance, and the copy table used the shorter labels. Foundation text still said invoice fields are out of launch. | Docs use the branch sentences. Invoice fields are in launch when that radio is selected. |
| UX-7 | On `/facilities/{id}` the rail replaces the five hubs with „Wróć do placówek”, „Dane placówki”, and „Kontakt”. The account menu stays. | Docs described the five hubs as the only rail. | EXPERIENCE records the facility-record rail. |
| UX-8 | `Calendar` receives no locale. Default children include English „Today” and `aria-label="Date"`. Week start follows the runtime locale, not a pinned Monday. | EXPERIENCE changelog said the branch calendar is `pl-PL`. | Docs state the W6 target ( `pl-PL`, Monday) and that `b2bcb0c` does not do it. Story 15. Not an accepted a11y deviation. |
| UX-9 | Hub and login rasters are mostly multi-megabyte PNG. One rendered file is `warsztat-window (2).png`. Several files look unused (`login.webp`, `login-mobile.png`, `placowki1.webp`, `hero-grudzien.png`). Month hero is `/miesiace/grudzien.png`. | DESIGN said the branch already ships WebP under 400 KB with no spaces. | DESIGN separates the W5 target from the branch bytes. Story 18. Visual layout of the banners stays. |
| UX-10 | Export name cell is still the company name, fallback „Profil bez nazwy firmy”. Contract save nulls company columns, and the DB CHECK requires that. | EXPERIENCE export section still said company name only, while FR-127 already had the personal-name rule. | EXPERIENCE states both: branch today, W3 target in story 17. |
| UX-11 | Wordmark lives in the top bar and in the mobile Menu, not in a „Panel LPA” rail title. `PanelRailHeader` still says „Panel LPA” and is not the trainer rail header. | DESIGN rail header row said „Panel LPA”. | DESIGN names the wordmark the trainer actually sees. |
| UX-12 | Screen inventory SCR-04 still described an optional phone and an empty save. The extended form requires given name, family name, and a settlement choice. Reporting is still allowed when the company block is empty. | Inventory row and the „invoice fields are out of launch” sentence. | Inventory and foundation paragraph match the form. |

## Accepted accessibility deviations

Kept from the 2026-12-17 amendment, confirmed on the branch:

1. Focus ring on hub chrome is `outline-brand-solid` (yellow). Contrast on white is below the AA non-text target. Do not swap it back to `neutral-900` without a new owner decision.
2. Primary hub pills are 32 px (`h-8`).
3. Rozliczenia uses a horizontally scrolling table at narrow widths. No separate stacked-card pattern.
4. The shared tagline is decorative. The page title carries the task name.
5. SCR-22 HTML mockup stays in the repo and is not mounted.
6. Trainer nav rows are 36 px. Header icon buttons (search, bell, Menu) are 32 px.
7. The brand image uses an empty alt because the wordmark text is beside it.

Not accepted, even though the branch shows them:

- English „Today” / „Date” on the workshop calendar (UX-8, story 15, W6).
- Spaced filename and multi-megabyte rasters (UX-9, story 18, W5).
- Audit recommendations R-1 through R-9 in `ux-audit-branding-ui-2026-12-17.md` stay unplanned. This validation does not revive them.

## Story map

| Gap | Story |
| --- | --- |
| UX-1, UX-2, UX-3, UX-4, UX-5, UX-7, UX-11, shell tokens, login art | 14 |
| UX-8, add-workshop without SCR-22, report screens | 15 |
| UX-6, UX-10 profile half | 16 |
| UX-10 export half, Rozliczenia and Eksport behavior | 17 |
| UX-9, screenshot parity, leftover English after story 15, lint leftovers | 18 |
