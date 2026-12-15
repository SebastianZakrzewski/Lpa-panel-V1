---
id: 1
type: story
title: "Przypomnienie i spóźnienie"
parent: epic-powiadomienia
covers: [FR-39, FR-40, FR-64, FR-65, FR-66]
okrs: [OKR-1]
invariants: []
context: [_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md, _bmad-output/initiative-panel-lpa-v1/tickets/epic-powiadomienia/ux-epic-powiadomienia/EXPERIENCE.md, _bmad-output/initiative-panel-lpa-v1/tickets/epic-powiadomienia/ux-epic-powiadomienia/ux-epic-powiadomienia.md, _bmad-output/initiative-panel-lpa-v1/tickets/epic-powiadomienia/ux-epic-powiadomienia/msg-przypomnienie.html, _bmad-output/initiative-panel-lpa-v1/tickets/epic-powiadomienia/arch-epic-powiadomienia/arch-epic-powiadomienia.md, _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md]
after: ['4.1', '1.1', '3.1']
refined: true
hitl: false
risk: high
---

# Przypomnienie i spóźnienie

## Description

A confirmed trainer receives one day-1 reminder and one day-6 late notice. A backlog month receives neither. The same production route deletes orphan uploads and pings n8n.

## Requirements

- **E05-REQ-01 — Hourly route:** The production cron route shall run hourly every day.
- **E05-REQ-02 — Production only:** The cron route shall run only in production.
- **E05-REQ-03 — Cron secret:** The cron route shall refuse a call that lacks CRON_SECRET.
- **E05-REQ-04 — Before 08:00:** IF the Warsaw civil time is before 08:00, THEN the mail module shall not send.
- **E05-REQ-05 — At 08:00:** WHEN the Warsaw civil time is 08:00 or later, the mail module shall send a due mail.
- **E05-REQ-06 — Sweep before 08:00:** The cron route shall delete orphan uploads before 08:00 Europe/Warsaw.
- **E05-REQ-07 — Orphan age:** The cron route shall delete an unattached object older than 24 hours.
- **E05-REQ-08 — One bucket:** The cron route shall limit that delete to lpa-workshop-files.
- **E05-REQ-09 — One classifier:** The mail module shall call classifyMonths.
- **E05-REQ-10 — No second classifier:** The mail module shall not add a second month classifier.
- **E05-REQ-11 — Day 1:** WHEN the Warsaw civil date is day 1, the mail module shall send MSG-01 for the previous month.
- **E05-REQ-12 — Not an obligation:** IF that previous month is not an obligation, THEN the mail module shall skip MSG-01.
- **E05-REQ-13 — Backlog reminder:** IF that previous month is backlog, THEN the mail module shall skip MSG-01.
- **E05-REQ-14 — Already submitted:** IF that previous month is submitted, THEN the mail module shall still send MSG-01.
- **E05-REQ-15 — Day 6:** WHEN the Warsaw civil date is day 6, the mail module shall send MSG-02 for the previous month.
- **E05-REQ-16 — Backlog late:** IF that month is backlog, THEN the mail module shall skip MSG-02.
- **E05-REQ-17 — No backfill:** IF day 6 is already past on the first production run, THEN the mail module shall skip MSG-02.
- **E05-REQ-18 — One late notice:** The mail module shall send MSG-02 once per trainer per month.
- **E05-REQ-19 — Civil dates:** The mail module shall use Warsaw civil dates for day 1 and day 6.
- **E05-REQ-20 — Claim first:** The cron route shall insert the send row with sent_at null before calling Resend.
- **E05-REQ-21 — Idempotency key:** The cron route shall pass an idempotency key of trainer, kind, and month.
- **E05-REQ-22 — Stamp sent:** The cron route shall set sent_at after Resend accepts the send.
- **E05-REQ-23 — Failed send:** IF Resend rejects the send, THEN the cron route shall leave sent_at null.
- **E05-REQ-24 — Retry:** The mail module shall retry a row while sent_at is null.
- **E05-REQ-25 — One row:** IF two runs claim one triple, THEN the panel shall keep one send row.
- **E05-REQ-26 — No lifetime number:** The repository shall not store the provider key lifetime.
- **E05-REQ-27 — Confirmed only:** The mail module shall mail only a confirmed Auth user.
- **E05-REQ-28 — Trainer role:** The mail module shall mail only an account with the trainer role.
- **E05-REQ-29 — Skip backup user:** The mail module shall not mail the technical user backup.
- **E05-REQ-30 — Null month:** WHEN first_reporting_month is null, the mail module shall send no mail.
- **E05-REQ-31 — No rate:** The mail body shall not include a rate.
- **E05-REQ-32 — No PESEL:** The mail body shall not include a PESEL.
- **E05-REQ-33 — No child:** The mail body shall not include a child identity.
- **E05-REQ-34 — No other trainer:** The mail body shall not include another trainer's data.
- **E05-REQ-35 — Subject one:** The MSG-01 subject shall be the settled reminder sentence.
- **E05-REQ-36 — Subject two:** The MSG-02 subject shall be the settled late sentence.
- **E05-REQ-37 — Button:** The mail button shall read „Otwórz raport”.
- **E05-REQ-38 — Duty line:** The mail shall include „Ta wiadomość dotyczy obowiązku raportu.”
- **E05-REQ-39 — No opt-out:** The mail shall not include an opt-out control.
- **E05-REQ-40 — Short HTML:** The mail shall use short HTML, the E01 text wordmark, and one pill button.
- **E05-REQ-41 — No image:** The mail shall not include an image.
- **E05-REQ-42 — Month link:** The mail link shall open /months for that month.
- **E05-REQ-43 — Return path:** WHEN login starts from that link, the login action shall return to that URL.
- **E05-REQ-44 — Relative only:** The login action shall accept only a same-origin relative return path.
- **E05-REQ-45 — Reject other paths:** IF the return path is not relative and same-origin, THEN the login action shall ignore it.
- **E05-REQ-46 — SCR-01 home:** WHEN login starts on SCR-01, the panel shall open the role home.
- **E05-REQ-47 — Ping name:** WHEN the pass finishes, the cron route shall call n8n with reminder-cron.
- **E05-REQ-48 — Name only:** The cron route shall not send a payload other than that job name.
- **E05-REQ-49 — Ping failure:** IF the n8n call fails, THEN the cron route shall keep the send rows.
- **E05-REQ-50 — Counts log:** The cron log shall record counts and a month.
- **E05-REQ-51 — No recipient log:** The cron log shall not record a recipient address.
- **E05-REQ-52 — Preview off:** The cron route shall not run in Preview.
- **E05-REQ-53 — Local off:** The cron route shall not run in local or CI.
- **E05-REQ-54 — Service import:** Only the cron module shall import the service-role client.
- **E05-REQ-55 — G10 table:** This story shall add lpa.notification_sends with the G10 unique triple.
- **E05-REQ-56 — RLS:** The panel shall enable RLS on notification_sends with no authenticated policy.

## Invariants & Boundaries

- Binding invariants: none. INV-8 stays on E04. This story does not submit a report.
- Must not change: E04 `classifyMonths`, E03 submit gates, E01 SCR-01 role home when login starts there.
- Must not change: the spine text of AD-17. AD-68 records the narrower MSG-02 rule in the epic note.
- Non-goal: the nightly archive. Story 2 owns `nightly-backup`.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E05-REQ-04, E05-REQ-05, E05-REQ-06 | Injected clock at 07:59 and 08:00 Europe/Warsaw, including 2026-03-29 and 2026-10-25 | No send before 08:00. A due mail sends at 08:00. The orphan delete runs at both times | Vitest unit, injected clock |
| E05-REQ-11, E05-REQ-12, E05-REQ-13, E05-REQ-14, E05-REQ-19 | Day 1 at 08:00 Warsaw for 2026-03-01 and 2026-11-01. Previous month obligation, backlog, absent, and submitted | MSG-01 only for an obligation that is not backlog, including a submitted month. March and November cover both DST offsets | Vitest unit, injected clock |
| E05-REQ-15, E05-REQ-16, E05-REQ-17, E05-REQ-18 | Day 6 at 08:00 for 2026-03-06 and 2026-11-06, then a later hour, then a month whose day 6 is already past | One MSG-02 on day 6. Retry while sent_at is null. No historical backfill | Vitest unit, injected clock |
| E05-REQ-09, E05-REQ-10, E05-REQ-27, E05-REQ-28, E05-REQ-29, E05-REQ-30 | Confirmed trainer, unconfirmed account, admin-only account, backup user, null first_reporting_month | Mail only for the confirmed trainer. Backlog and a null month send nothing | Vitest unit |
| E05-REQ-20, E05-REQ-21, E05-REQ-22, E05-REQ-23, E05-REQ-24, E05-REQ-25 | Two concurrent claims, then a provider reject, then a retry | One row. sent_at stays null on reject. The retry uses the same idempotency key. sent_at is set after accept | Vitest integration, ephemeral Supabase |
| E05-REQ-07, E05-REQ-08, E05-REQ-55, E05-REQ-56 | Object older than 24 hours with no document row, and an authenticated select | The object is deleted. Authenticated has no policy on notification_sends | pgTAP and integration |
| E05-REQ-35, E05-REQ-36, E05-REQ-37, E05-REQ-38, E05-REQ-39, E05-REQ-40, E05-REQ-41, E05-REQ-42 | Rendered MSG-01 and MSG-02 | Settled subjects, „Otwórz raport”, the duty line, one pill, no image, month URL | Vitest unit, and the HTML sample |
| E05-REQ-43, E05-REQ-44, E05-REQ-45, E05-REQ-46 | Mail login, a foreign URL, and a SCR-01 login | Return to the month URL. A foreign path is ignored. SCR-01 opens the role home | Playwright, mobile, `@example.com` |
| E05-REQ-01, E05-REQ-02, E05-REQ-03, E05-REQ-47, E05-REQ-48, E05-REQ-49, E05-REQ-50, E05-REQ-51, E05-REQ-52, E05-REQ-53, E05-REQ-54 | Production route shape, Preview, and local | Hourly production route, secret required, job name only, counts log, cron off outside production, one service-role importer | Review of the diff, plus a route test on ephemeral Supabase |

Verify: On a mobile viewport a confirmed trainer opens the month from the mail, a backlog month produces no mail, and a SCR-01 login still opens the role home.

## References

- parent — _bmad-output/initiative-panel-lpa-v1/tickets/epic-powiadomienia/epic-powiadomienia.md
- design — _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md
- design — _bmad-output/initiative-panel-lpa-v1/tickets/epic-powiadomienia/ux-epic-powiadomienia/EXPERIENCE.md#screens-and-routes
- design — _bmad-output/initiative-panel-lpa-v1/tickets/epic-powiadomienia/ux-epic-powiadomienia/EXPERIENCE.md#key-flows
- design — _bmad-output/initiative-panel-lpa-v1/tickets/epic-powiadomienia/ux-epic-powiadomienia/EXPERIENCE.md#state-patterns
- design — _bmad-output/initiative-panel-lpa-v1/tickets/epic-powiadomienia/ux-epic-powiadomienia/EXPERIENCE.md#component-patterns
- design — _bmad-output/initiative-panel-lpa-v1/tickets/epic-powiadomienia/ux-epic-powiadomienia/EXPERIENCE.md#microcopy-and-accessibility
- design — _bmad-output/initiative-panel-lpa-v1/tickets/epic-powiadomienia/ux-epic-powiadomienia/msg-przypomnienie.html
- architecture — _bmad-output/initiative-panel-lpa-v1/tickets/epic-powiadomienia/arch-epic-powiadomienia/arch-epic-powiadomienia.md#story-seam-contracts
- architecture — _bmad-output/initiative-panel-lpa-v1/tickets/epic-powiadomienia/arch-epic-powiadomienia/arch-epic-powiadomienia.md#ad-66--morning-send-gate
- architecture — _bmad-output/initiative-panel-lpa-v1/tickets/epic-powiadomienia/arch-epic-powiadomienia/arch-epic-powiadomienia.md#ad-67--claim-before-send
- architecture — _bmad-output/initiative-panel-lpa-v1/tickets/epic-powiadomienia/arch-epic-powiadomienia/arch-epic-powiadomienia.md#ad-68--no-late-notice-backfill
- architecture — _bmad-output/initiative-panel-lpa-v1/tickets/epic-powiadomienia/arch-epic-powiadomienia/arch-epic-powiadomienia.md#ad-69--confirmed-trainer-recipients
- architecture — _bmad-output/initiative-panel-lpa-v1/tickets/epic-powiadomienia/arch-epic-powiadomienia/arch-epic-powiadomienia.md#ad-70--ping-when-the-pass-finishes
- architecture — _bmad-output/initiative-panel-lpa-v1/tickets/epic-powiadomienia/arch-epic-powiadomienia/arch-epic-powiadomienia.md#ad-72--mail-return-path
- architecture — _bmad-output/initiative-panel-lpa-v1/tickets/epic-powiadomienia/arch-epic-powiadomienia/arch-epic-powiadomienia.md#ad-74--transactional-html
- architecture — _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md#testing-standard

## Notes

- Decision: 2026-12-15 — Phase 1 design note added at `docs/engineering/implementation/e05-1-przypomnienie-design.md` on branch `cursor/story-przypomnienie-i-spoznienie`. Phase 2 implemented per approved design in PR #30. No merge sign-off claimed.
- Decision: 2026-12-15 Winston under owner autonomy 2026-12-15: E05.1 design approved with changes (G10 explicit REVOKE + CHECK; shared isSafeRelativeReturnPath; VERCEL_ENV gate + timingSafeEqual; vercel.json crons in repo; bounded orphan sweep; Resend 24h idempotency residual risk accepted; LPA_TECHNICAL_EMAILS) — architect design sign-off point
- Decision: 2026-12-14 05:40 Europe/Warsaw — Story draft. `refined: false` until the owner approves the text. The plan stays `draft`. Depends on E04 story 1, E01 story 1, and E03 story 1.
- Decision: 2026-12-14 05:49 Europe/Warsaw — Owner approved this story. `refined: true`. The plan is `ready-for-dev`. Work has not started. It still waits on E04 story 1, E01 story 1, and E03 story 1.
- Decision: 2026-12-14 05:40 Europe/Warsaw — MSG-02 does not backfill months already past day 6. AD-17 in the spine is not edited.
- Assumption: 2026-03-29 and 2026-10-25 stand for the two Warsaw offset changes. Day 1 on 2026-03-01 and 2026-11-01, and day 6 on 2026-03-06 and 2026-11-06, cover both offsets.
- Open question: The provider idempotency-key lifetime is checked at implementation. No number is stored until that check.
- Risk: high. A wrong recipient or a double send exposes one trainer's month link. The claim row and the recipient filter are the checks.
