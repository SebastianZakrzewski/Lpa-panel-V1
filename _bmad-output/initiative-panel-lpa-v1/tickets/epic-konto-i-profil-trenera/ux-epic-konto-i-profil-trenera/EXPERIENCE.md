---
name: Konto i profil trenera
status: draft
sources:
  - ../../../ux-system-panel-lpa-v1/DESIGN.md
  - ../../../ux-system-panel-lpa-v1/EXPERIENCE.md
updated: 2026-12-16
---

# Doświadczenie — Konto i profil trenera

Behavioral contract for E01. Tokens come from the parent [DESIGN.md](../../../ux-system-panel-lpa-v1/DESIGN.md). Shared shell, voice, and state rules come from the parent [EXPERIENCE.md](../../../ux-system-panel-lpa-v1/EXPERIENCE.md). This file adds only the account epic.

UI sentences live under [Microcopy and accessibility](#microcopy-and-accessibility). Elsewhere, „quotes” are those sentences.

## Screens and routes

The gate has no rail. After a session, the parent shell applies. Trainer narrow nav stays Miesiące, Placówki, Profil firmy.

| ID | Surface | Route | Reached from | Purpose |
| --- | --- | --- | --- | --- |
| SCR-02 | Rejestracja | `/signup` | Gate link „Załóż konto trenera” | Email, password, Turnstile |
| SCR-16 | Sprawdź skrzynkę | `/signup` | Every SCR-02 submit | Same content for a new or existing address |
| SCR-01 | Logowanie | `/login` | Gate, SCR-16, spent or expired confirmation link | Later login, plus „Wyślij nowy link” |
| SCR-04 | Profil firmy | `/company` | Valid confirmation link, trainer nav | Company name, NIP, address |
| SCR-11 | Żądanie linku | `/forgot-password` | „Nie pamiętam hasła” | Recovery request |
| SCR-12 | Nowe hasło | `/reset-password` | MSG-03 | New password and repeat |
| SCR-13 | Link hasła | `/reset-password` | Expired or invalid recovery link | Path back to SCR-11 |
| SCR-18 | Przełącznik ról | both shells | Dual-role session | „Mój raport” or „Administracja” |

`/auth/confirm` does not paint a page. A valid code starts the session and redirects to `/company`. A spent or expired code redirects to `/login`. Auth uses one `otp_expired` result for both, so the panel does not split them. The confirmation link and the recovery link each last 1 hour.

Homes after every later login, including password reset (W2, W4):

| Roles on the account | Home |
| --- | --- |
| Trainer only | `/months` |
| Admin only | `/admin` |
| Trainer and admin | `/months` |

The confirmation redirect is `/company` even when the account also has the admin role. The next login uses the table above. No last-used-role cookie.

## Key flows

### UJ-1 — Konto gotowe do pracy

Protagonist: a trainer with no account. Requirements: FR-01, FR-03, FR-04, FR-58, NFR-02, NFR-05.

1. The trainer opens SCR-02 and enters an email and a password. The form has no certificate field, no consent checkbox, and no privacy notice (S4, FR-58).
2. Submit always opens SCR-16, including when the address is already registered (S1). The screen shows that typed address.
3. The trainer opens the confirmation link within 1 hour.
4. The callback exchanges the code, starts the session, and opens SCR-04. That visit is the first login (W2, FR-01).
5. The trainer may leave every field blank and may open `/months` from the shell. A blank profile does not block a later report (A18).
6. „Zapisz” stores any subset of the three fields, then opens `/months`.

Climax: the link starts the session and opens the company profile.

Failure: an empty field, a password under 8 characters, a Turnstile failure, or an expired link. The panel does not say the email is taken. SCR-04 stays closed until the link succeeds.

### UJ-7 — Nie pamiętam hasła

Protagonist: a person who cannot sign in. Requirements: D-UX-5, OD-3, S2.

1. On SCR-01 the person chooses „Nie pamiętam hasła”.
2. SCR-11 takes an email and submits.
3. The panel shows the same result sentence when the account exists and when it does not.
4. MSG-03 carries one link to SCR-12. The link lives 1 hour, the same lifetime as the confirmation link. The body has no password.
5. SCR-12 takes a new password of at least 8 characters and a repeat. No character class is required. Existing passwords stay valid.
6. Save opens the role home from [Screens and routes](#screens-and-routes).
7. An expired or invalid recovery link opens SCR-13, then SCR-11.

Climax: the new password is saved and the role home is open.

Failure: the two fields differ, the new password is under 8 characters, or the link is dead. The previous password stays until save succeeds.

### Later login

Protagonist: a confirmed account, including the trainers who already confirmed before this panel.

1. The person submits SCR-01.
2. One role opens that role's home. Two roles open `/months` (W4).
3. A login attempt before confirmation uses the same sentence as a wrong email or password (S1).

Climax: the role home opens.

Failure: empty fields, or the shared credentials sentence. The sentence does not say that the address is unconfirmed.

### Spent or expired confirmation link

Protagonist: a trainer who opens the confirmation link again, or too late.

1. `/auth/confirm` receives `otp_expired` for a spent link and for an expired link.
2. The panel opens SCR-01 with „Ten link nie działa.” and „Wyślij nowy link”. It does not say the address is confirmed.
3. „Wyślij nowy link” uses the email field and does not require the password.
4. The next screen is SCR-16. The sentence is the same whether or not a mail is sent.

Climax: the trainer can sign in, or can ask for a new confirmation mail, from one screen.

Failure: the send fails. SCR-01 stays, with the send banner. The email field stays.

### Role switch

Protagonist: an account that holds trainer and admin.

1. The first login from the confirmation link still opens `/company`.
2. A later login opens `/months`.
3. SCR-18 is at the bottom of the desktop rail. Below 640 px, and when the admin rail is collapsed, SCR-18 is in the header (W4).
4. „Mój raport” goes to `/months`. „Administracja” goes to `/admin`.
5. The panel reads `lpa.user_roles` for that navigation. It does not read a JWT role claim.

Climax: the other shell is visible, and the selected button matches it.

Failure: the destination fails to load. The current shell stays, with the load-error banner and „Spróbuj ponownie”.

## State patterns

Parent rows apply: field error plus a summary, focus on the first error, offline banner, and „Nie znaleziono.” for the wrong role. Additions:

| Surface | Empty | Loading | Error | Focus | Offline | Permission |
| --- | --- | --- | --- | --- | --- | --- |
| SCR-02 | Blank fields. No illustration | Primary disabled. Fields stay. A page skeleton would wipe them | Turnstile or send failure banner | 2 px `{semantic.focus-ring}` | Parent offline banner. Fields stay | Public. Not applicable |
| SCR-16 | The typed address and the actions | Resend disabled. Text stays | Send banner. Address stays | Same ring | Parent offline banner | Public. Not applicable |
| SCR-01 | Blank fields. A dead confirmation link adds the banner and „Wyślij nowy link” | Primary disabled. The new-link control disables on send | Shared credentials sentence, or the send banner | Same ring | Parent offline banner | Unconfirmed uses that same credentials sentence |
| SCR-04 | Blank fields and „Zapisz” | Field skeleton on load. Save disables „Zapisz” | Save banner, or the NIP error | Summary, then the first bad field | Parent offline banner. Not marked saved | Another trainer's URL: „Nie znaleziono.” |
| SCR-11 | Email field | Primary disabled | Send banner | Same ring | Parent offline banner | Same sentence if no account |
| SCR-12 | Two password fields | Primary disabled | Length or mismatch on the field | First bad field | Parent offline banner. Old password stays | Bad link routes to SCR-13 first |
| SCR-13 | Dead-link sentence and one action | Not applicable. No fetch on arrival | Not applicable | Action in tab order | The following request uses the SCR-11 banner | Does not say if an account exists |
| SCR-18 | Current role pressed | Destination skeleton | Parent load banner. Current shell stays | Buttons in visual order | Parent offline banner | Hidden when the account has one role |

SCR-16 resend keyframes: K0 shows the address and an enabled resend. K1 disables resend. K2a adds the resend success sentence. K2b shows the send banner and enables resend again. No client countdown. A server refusal uses K2b.

SCR-04 save keyframes: K0 is the current values. K1 disables „Zapisz”. K2a shows the success sentence, then `/months`. K2b keeps the values and shows the save banner.

IF the profile fields differ from the saved values, THEN the panel shall warn before navigation.

IF the trainer has not edited the profile, THEN the panel shall navigate without that warning.

WHEN registration is submitted, the panel shall open SCR-16.

WHEN the address already has an account, the panel shall open that same SCR-16 content.

IF the trainer logs in before confirmation, THEN the panel shall show the shared credentials sentence.

WHEN a valid confirmation link arrives within 1 hour, the panel shall start the session.

WHEN that session starts, the panel shall open `/company`.

WHEN the confirmation link is spent or expired, the panel shall open SCR-01 with the dead-link sentence.

WHEN the trainer uses „Wyślij nowy link” on that screen, the panel shall open SCR-16.

The panel shall not say whether that address exists.

IF the company profile is blank, THEN the panel shall still open `/months` from the shell.

WHEN the trainer saves the profile, the panel shall store any subset of the three fields.

IF the NIP field is empty, THEN the panel shall accept the profile save.

IF the stripped NIP is not 10 digits, THEN the panel shall show the NIP length error.

The panel shall strip spaces and dashes before the NIP length check.

The panel shall not require a NIP checksum.

The panel shall not require a unique NIP.

IF a field matches the PESEL-like digit check, THEN the panel shall show the digit-sequence error on that field.

The panel shall not print the word PESEL.

The new-password label shall state the 8-character minimum before typing.

IF a new password has fewer than 8 characters, THEN the panel shall show the length error.

The panel shall not require a character class on a new password.

WHEN password save succeeds, the panel shall open the role home.

WHEN one role is on the account, the panel shall open that role home on a later login.

WHEN both roles are on the account, the panel shall open `/months` on a later login.

The panel shall place SCR-18 at the bottom of the desktop rail.

WHEN the viewport is below 640 px, the panel shall place SCR-18 in the header.

WHEN the admin rail is collapsed, the panel shall place SCR-18 in the header.

IF the account has one role, THEN the panel shall hide SCR-18.

## Component patterns

No new component and no new token — **except** SCR-01, SCR-02, and **SCR-11** in the **auth full-bleed** shell (`(auth-full)`, `lib/ui/components/ui/`). Owner decision 2026-12-16: gate keeps a dedicated 1:1 visual skin (see parent [DESIGN.md](../../../ux-system-panel-lpa-v1/DESIGN.md#auth-gate--full-bleed-scr-01-scr-02-scr-11)). Flows, microcopy below, Turnstile, and edge states still apply; only the gate control chrome diverges from parent `input` / `button` tokens. SCR-12 and SCR-13 stay on `(auth)` layout with parent components.

| Use | Parent piece | Rule |
| --- | --- | --- |
| SCR-01, SCR-02, SCR-11 (full-bleed only) | gate markup in `components/ui` | Native inputs and gate-styled buttons per DESIGN.md § Auth gate. Do not replace with base `Input` / `Button` without owner approval. |
| SCR-02, SCR-04, SCR-12 | `input`, `form` | Label on every field. `isInvalid` ties the message to the field. (SCR-04 and SCR-12 on `(auth)` only; SCR-02 full-bleed uses gate markup.) |
| Primary actions | `button` | `{semantic.bg-brand-solid}` and `{semantic.text-primary_on-brand}`. Pill. At least 44 px tall on a narrow screen. **Not** on auth full-bleed primary CTA (black button per DESIGN.md). |
| SCR-18 | two `button`s | Group label „Rola”. The current target uses `aria-pressed="true"`. |
| Turnstile | Auth captcha widget | On SCR-02, before the primary button, in tab order. The action sends the token and does not call siteverify. |
| Banners | error region | Not PRO `alerts`. |
| Confirmation template and MSG-03 | mail | Short HTML. Text wordmark „Kamiński Foundation”. No image logo. One sentence. One pill button using the same brand pair. Sender pattern `panel@updates.example.com`. |

The confirmation button label is „Potwierdź adres”. The MSG-03 button label is „Ustaw nowe hasło”. Neither mail includes a password, a report, a rate, or a PESEL.

## Microcopy and accessibility

Voice matches the parent: Polish, imperative or a plain statement, no exclamation mark, no emoji, no diminutive. The example address below is `osoba@example.com`.

### SCR-02 Rejestracja

- Title: „Rejestracja”
- Labels: „E-mail”, „Hasło (co najmniej 8 znaków)”
- Primary: „Załóż konto”
- Secondary link: „Masz konto? Zaloguj”
- Empty: „Uzupełnij e-mail.” / „Uzupełnij hasło.”
- Short password: „Hasło ma mniej niż 8 znaków.”
- Turnstile: „Potwierdź, że nie jesteś automatem.”
- Send failure: „Nie udało się wysłać linku.”
- Do not write „e-mail zajęty” or any taken-email line.

### SCR-16 Sprawdź skrzynkę

- Title: „Sprawdź skrzynkę”
- Body: „Wysłaliśmy link na osoba@example.com.” The address is the one just typed.
- Lifetime: „Link działa przez 1 godzinę.”
- Resend: „Wyślij link ponownie”
- Resend success: „Wysłaliśmy link ponownie.”
- Other address: „Użyj innego adresu” clears SCR-02.
- Links: „Zaloguj się”, „Nie pamiętam hasła”
- The same strings render when the address is already registered.
- „Wyślij nowy link” on SCR-01 opens this same screen.

### SCR-01 Logowanie

- Title: „Logowanie”
- Labels: „E-mail”, „Hasło”
- Primary: „Zaloguj”
- Links: „Nie pamiętam hasła”, „Załóż konto trenera”
- Wrong pair, and login before confirmation: „E-mail lub hasło jest niepoprawne.”
- Spent or expired confirmation link: „Ten link nie działa.” Control: „Wyślij nowy link”. The password is not required for that control.

### SCR-04 Profil firmy

- Title: „Profil firmy”
- Labels: „Nazwa firmy”, „NIP”, „Adres”
- Primary: „Zapisz”
- NIP, only when the stripped value is not 10 digits: „NIP ma 10 cyfr.”
- Digit-sequence rejection, on the field that failed: „To pole nie przyjmuje tego ciągu cyfr.”
- Save failure: „Nie udało się zapisać.”
- Save success: „Profil zapisany.”
- Leave warning title: „Masz niezapisane zmiany.”
- Leave warning actions: „Zostań”, „Wyjdź”

### SCR-11 Żądanie linku (full-bleed)

Rendered in `forgot-password-page` inside `AuthSplitShell`. Same gate chrome as SCR-01 / SCR-02 (DESIGN.md § Auth gate).

- Title: „Nie pamiętam hasła”
- Intro (helper under title): „Podaj e-mail powiązany z kontem. Wyślemy link do ustawienia nowego hasła.”
- Label: „E-mail” (gate implementation may show „Adres e-mail” until copy is aligned)
- Primary: „Wyślij link”
- Result (always, including when no account): „Jeśli konto istnieje, wysłaliśmy link do ustawienia hasła.” — `role="status"`
- Empty e-mail: „Uzupełnij e-mail.”
- Back: „Wróć do logowania” (switches to SCR-01 in shell or `/login`)
- Entry: „Nie pamiętam hasła” on SCR-01; SCR-13 primary routes here; SCR-16 link may full-navigate to `/forgot-password`
- No Google block on this screen

### SCR-12, SCR-13

- SCR-12 labels: „Nowe hasło (co najmniej 8 znaków)”, „Powtórz hasło”
- SCR-12 primary: „Zapisz hasło”
- Mismatch: „Hasła są różne.”
- SCR-13: „Ten link nie działa. Poproś o nowy.” Primary: „Wyślij nowy link”

### SCR-18 and shared banners

- Group: „Rola”
- Buttons: „Mój raport”, „Administracja”
- Load error: „Nie udało się wczytać danych.” Action: „Spróbuj ponownie”
- Offline: „Brak połączenia. Zapis nie doszedł.”
- Wrong role or another trainer's profile: „Nie znaleziono.”
- Month-list reminder for E03, while the company name is empty: „Uzupełnij profil firmy.”

### Mails

Confirmation template. Subject: „Potwierdź adres e-mail”. Sentence: „Potwierdź adres w ciągu 1 godziny, aby otworzyć profil firmy.” Button: „Potwierdź adres”.

MSG-03. Subject: „Ustaw nowe hasło”. Sentence: „Link działa przez 1 godzinę.” Button: „Ustaw nowe hasło”.

### Accessibility

- Page language is `pl`.
- Target is WCAG 2.2 AA, which is the parent floor and is wider than NFR-05.
- Text contrast stays at least 4.5:1. The focus ring and field border stay at least 3:1 against the canvas.
- Keyboard order on SCR-02 is email, password, Turnstile, „Załóż konto”, then the login link (NFR-05).
- SCR-18 is in that same tab order, in both shells.
- The error summary is a region above the fields. Focus moves to the first invalid field.
- The leave warning is one dialog. Esc chooses „Zostań” and returns focus to the control that tried to leave.
- `prefers-reduced-motion` drops motion on that dialog. The gate has no decorative motion.
- The mail pill is navy text on yellow, the parent brand pair. The mail has no image that would need a text alternative.
