---
type: epic
title: "Powiadomienia"
parent: initiative-panel-lpa-v1
covers: ["CAP-6", "E05"]
okrs: ["OKR-1"]
invariants: []
sources:
  - _bmad-output/initiative-panel-lpa-v1/initiative-panel-lpa-v1.md
  - _bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v1.md
companions:
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md
  - _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md
  - _bmad-output/initiative-panel-lpa-v1/tickets/epic-powiadomienia/arch-epic-powiadomienia/arch-epic-powiadomienia.md
  - _bmad-output/initiative-panel-lpa-v1/tickets/epic-powiadomienia/ux-epic-powiadomienia/ux-epic-powiadomienia.md
after:
  - epic-konto-i-profil-trenera
  - epic-raport-miesiaca-i-warsztaty
  - epic-terminy-i-statusy
refined: true
risk: medium
---

# Powiadomienia

## Description

CAP-6. A trainer receives the 1st-of-month reminder for the previous month and one late notice. A backlog month receives neither. The Vercel cron job `reminder-cron` sends that mail, deletes orphan uploads, and pings n8n. A separate nightly GitHub Actions job `nightly-backup` copies schema `lpa` and the panel files, then pings the same watcher. Both stories are approved. This epic is refined.

## Outcome

Trener dostaje przypomnienie o obowiązku i sygnał spóźnienia.

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 | Udział trenerów z listy Fundacji, którzy złożyli raport miesiąca (zerowy albo z warsztatami) | Raporty poza panelem | Brak progu w źródle | Wszyscy z listy (KS-1) | Źródło nie daje progu ponad Good | Macierz administratora kontra lista. E06 is the instrument. | story 1, approved 2026-12-14 05:49 Europe/Warsaw |

## Invariants

This epic adds no local invariant. The late notice follows INV-8, which E04 owns. A backlog month still needs a report and gets no mail.

## Requirements

Parent PRD clauses this epic owns. Story files hold the journey detail. OKR-1 has no numeric band. The matrix in E06 measures it.

- **FR-39 (OKR-1) — Przypomnienie:** Panel shall wysłać trenerowi przypomnienie o obowiązku raportu.
- **FR-40 (OKR-1) — Sygnał spóźnienia:** WHEN raport jest spóźniony i nie jest zaległy, panel shall powiadomić trenera.
- **FR-64 (OKR-1) — Dzień miesiąca:** Panel shall wysłać przypomnienie e-mailem w 1. dniu miesiąca.
- **FR-65 (OKR-1) — Bez zaległego przypomnienia:** Panel shall nie wysyłać przypomnienia za miesiąc zaległy.
- **FR-66 (OKR-1) — Bez zaległego sygnału:** Panel shall nie wysyłać powiadomienia o spóźnieniu za miesiąc zaległy.

## Done when

- OKR-1 Good is everyone on the list filing. This epic reminds that obligation and does not mail a backlog month.
- On Warsaw day 1, at or after 08:00 Europe/Warsaw, the trainer receives one reminder for the previous month when that month is an obligation and is not backlog (FR-64, FR-65).
- On Warsaw day 6 of the following month, a late month that is not backlog produces one late notice. Months already late before the first production run get no backfill (FR-40, FR-66).
- Neither message includes a rate, a PESEL, a child's identity, or another trainer's data.
- The production cron route deletes unattached uploads on every run and, when the pass finishes, calls n8n with the job name `reminder-cron` only.
- A nightly GitHub Actions job copies schema `lpa` and the panel files to an EU bucket and calls n8n with the job name `nightly-backup` only. Only the owner holds the decryption key.

## Boundaries

- Non-goal: a separate epic for backup or the watcher.
- Non-goal: computing the month class. E04 owns ordinary, late, and backlog.
- Touch point: Resend for MSG-01 and MSG-02.
- Touch point: the n8n watcher and the nightly file copy; owner: this epic.

## References

- parent — `_bmad-output/initiative-panel-lpa-v1/initiative-panel-lpa-v1.md`, Capabilities CAP-6, Done when phase-2 is not this epic
- prd — `_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v1.md`, Epic map E05, FR-39, FR-40, FR-64–FR-66
- ux — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-powiadomienia/ux-epic-powiadomienia/ux-epic-powiadomienia.md`
- ux — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md`, Messages
- architecture — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-powiadomienia/arch-epic-powiadomienia/arch-epic-powiadomienia.md`, AD-66–AD-74
- architecture — `_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md`, AD-17, D13, V-04b

## Notes

- Decision: 2026-12-14 — The nightly R2 copy and the n8n watcher fold into this epic. No E07.
- Source conflict: The first decision said the copy shares the cron route with the reminder. The spine uses two jobs and one watcher.
- Decision: 2026-12-14 05:40 Europe/Warsaw — Owner accepted the E05 pack and chose these short notes instead of separate full reviews. The mail route is the Vercel cron job `reminder-cron`. The copy is the GitHub Actions job `nightly-backup`. One n8n watcher receives both job names. Local decisions are AD-66 through AD-74. AD-75 through AD-79 stay reserved. The story files stay drafts (`refined: false`). This epic stays `refined: false` until the owner approves both stories.
- Decision: 2026-12-14 05:49 Europe/Warsaw — Owner approved both story drafts. Both stories are `refined: true`. This epic is `refined: true`. Plans are `ready-for-dev`. Work has not started.
- Source conflict: The spine Mail section still says the route runs hourly during send days. AD-17 superseded that phrase. This pass does not edit the spine.
- Waits on epic-terminy-i-statusy because: the mail uses the month class and skips a backlog month.
- Waits on epic-konto-i-profil-trenera because: the mail goes to a confirmed trainer, and a mail login returns to the month URL.
- Waits on epic-raport-miesiaca-i-warsztaty because: the link opens that month route, and the orphan sweep deletes objects that epic leaves behind.
- Open question: Resend sending subdomain, the DNS records Resend shows, and `EMAIL_FROM` on the pattern `panel@updates.example.com`. Owner.
- Open question: Preview Resend key and recipient allow-list. Production Resend key and `CRON_SECRET` in Vercel Production only. Owner.
- Open question: n8n workflow, webhook secrets, and the address that receives the stale-ping mail. Export JSON with no secrets. Owner.
- Open question: Cloudflare R2 bucket with EU jurisdiction, and the `age` private key only with the owner. The public key file is added by the owner. No key bytes in this pass.
- Open question: GitHub environment secrets for the read-only database role, the backup user key, the webhook URL, and the R2 credentials. Owner.
- Open question: After the `backup` Auth user exists, how many trainer rows does it have? Count only. No row contents in git.
- Open question: Whether a duty mail needs an opt-out. The duty line is a product reading, not a legal opinion. Owner and the Foundation.
- Open question: The owner still has to commit the `lpa` baseline pull. G10 is additive. This note stays draft until that SQL is in the repo.
