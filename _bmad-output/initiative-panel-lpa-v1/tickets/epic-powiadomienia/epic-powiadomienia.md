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
  - _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md
  - _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md
after:
  - epic-terminy-i-statusy
refined: false
risk: medium
---

# Powiadomienia

## Description

CAP-6. A trainer receives the 1st-of-month reminder for the previous month and one late notice. A backlog month receives neither. The nightly copy of schema `lpa` and the panel files, and the n8n dead-man watcher, fold in here because they share the cron route. No stories are written yet.

## Outcome

Trener dostaje przypomnienie o obowiązku i sygnał spóźnienia.

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 | Udział trenerów z listy Fundacji, którzy złożyli raport miesiąca (zerowy albo z warsztatami) | Raporty poza panelem | Brak progu w źródle | Wszyscy z listy (KS-1) | Źródło nie daje progu ponad Good | Macierz administratora kontra lista. E06 is the instrument. | not sliced |

## Invariants

This epic adds no local invariant. The late notice follows INV-8, which E04 owns. A backlog month still needs a report and gets no mail.

## Done when

- OKR-1 Good is everyone on the list filing. This epic reminds that obligation and does not mail a backlog month.
- On day 1 the trainer receives one reminder for the previous month when that month is an obligation and is not backlog (FR-64, FR-65).
- A late month that is not backlog produces one late notice (FR-40, FR-66).
- Neither message includes a rate, a PESEL, a child's identity, or another trainer's data.
- The same production cron route deletes unattached uploads and calls the n8n watcher with the job name only.
- A nightly job copies schema `lpa` and the panel files to an EU bucket. Only the owner holds the decryption key.

## Boundaries

- Non-goal: a separate epic for backup or the watcher.
- Non-goal: computing the month class. E04 owns ordinary, late, and backlog.
- Touch point: Resend for MSG-01 and MSG-02.
- Touch point: the n8n watcher and the nightly file copy; owner: this epic.

## References

- parent — `_bmad-output/initiative-panel-lpa-v1/initiative-panel-lpa-v1.md`, Capabilities CAP-6, Done when phase-2 is not this epic
- prd — `_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v1.md`, Epic map E05, FR-39, FR-40, FR-64–FR-66
- ux — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md`, Messages
- architecture — `_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md`, AD-17, D13, V-04b

## Notes

- Decision: 2026-12-14 — The nightly R2 copy and the n8n watcher fold into this epic. They share the cron route with the reminder. No E07.
- Waits on epic-terminy-i-statusy because: the mail uses the month class and skips a backlog month.
