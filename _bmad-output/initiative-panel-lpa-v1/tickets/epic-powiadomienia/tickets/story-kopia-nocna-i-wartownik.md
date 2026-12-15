---
id: 2
type: story
title: "Kopia nocna i wartownik"
parent: epic-powiadomienia
covers: []
okrs: []
invariants: []
context: [_bmad-output/initiative-panel-lpa-v1/tickets/epic-powiadomienia/arch-epic-powiadomienia/arch-epic-powiadomienia.md, _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md, _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/schema-map-panel-lpa-v1.md]
after: ['3.1', 1]
refined: true
hitl: true
risk: high
---

# Kopia nocna i wartownik

## Description

The owner gets a nightly encrypted copy of schema `lpa` and the panel files in the EU, and a signal when the cron or that copy goes quiet.

## Requirements

- **E05-REQ-57 — Nightly:** The backup workflow shall run once each night.
- **E05-REQ-58 — Schema lpa:** The backup workflow shall dump schema lpa only.
- **E05-REQ-59 — Panel files:** The backup workflow shall copy files from lpa-workshop-files.
- **E05-REQ-60 — Read-only role:** The backup workflow shall dump with a read-only role limited to lpa.
- **E05-REQ-61 — Not service role:** The backup workflow shall not use the service-role key.
- **E05-REQ-62 — Backup user:** The backup workflow shall read files as the technical user backup.
- **E05-REQ-63 — Select only:** The backup user shall have SELECT only on lpa-workshop-files.
- **E05-REQ-64 — No other bucket:** The backup user shall not read another bucket.
- **E05-REQ-65 — No panel role:** The backup user shall have no panel role.
- **E05-REQ-66 — Age:** The backup workflow shall encrypt the archive with age.
- **E05-REQ-67 — Public key file:** The backup workflow shall encrypt to ops/backup/backup-recipient.pub.
- **E05-REQ-68 — Missing key:** IF that public key file is absent, THEN the backup workflow shall refuse to encrypt.
- **E05-REQ-69 — No private key:** The repository shall not contain the age private key.
- **E05-REQ-70 — Owner holds key:** The owner shall hold the age private key.
- **E05-REQ-71 — EU bucket:** The backup workflow shall upload the archive to an EU R2 bucket.
- **E05-REQ-72 — Thirty days:** The bucket lifecycle shall keep each archive for 30 days.
- **E05-REQ-73 — Not in GitHub:** The backup workflow shall not store the archive in GitHub.
- **E05-REQ-74 — Backup ping:** WHEN the backup job succeeds, the workflow shall call n8n with nightly-backup.
- **E05-REQ-75 — Ping name only:** The backup workflow shall not send a payload other than that job name.
- **E05-REQ-76 — Export:** The repository shall hold the n8n export with no secrets.
- **E05-REQ-77 — Both names:** The n8n export shall name reminder-cron and nightly-backup.
- **E05-REQ-78 — Cron stale:** The n8n workflow shall email the owner when the cron ping is 2 hours stale.
- **E05-REQ-79 — Backup stale:** The n8n workflow shall email the owner when the backup ping is 26 hours stale.
- **E05-REQ-80 — Weekly alive:** The n8n workflow shall send one alive email each week.
- **E05-REQ-81 — Secrets:** The workflow shall read dump, file, webhook, and R2 secrets from GitHub environment secrets.
- **E05-REQ-82 — No secret echo:** The workflow log shall not print those secrets.
- **E05-REQ-83 — Drill before launch:** The owner shall run the restore drill once before production launch.
- **E05-REQ-84 — Drill quarter:** The owner shall run that drill once each quarter after launch.
- **E05-REQ-85 — Ephemeral:** The owner shall run the drill on an ephemeral project that contains only lpa.
- **E05-REQ-86 — Counts only:** The owner shall record table counts and object counts from the drill.
- **E05-REQ-87 — Discard:** The owner shall discard the drill project after the counts.
- **E05-REQ-88 — Not production:** The owner shall not point the drill at production.

## Invariants & Boundaries

- Binding invariants: none. This story does not send MSG-01 or MSG-02.
- Must not change: the Vercel cron route from story 1, except that the n8n export names `reminder-cron`.
- Must not change: E03 bucket rules. This story uses the `backup` SELECT policy that epic adds.
- Non-goal: a project-wide point-in-time restore. V-04 forbids it for a panel-only incident.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E05-REQ-57, E05-REQ-58, E05-REQ-59, E05-REQ-60, E05-REQ-61, E05-REQ-66, E05-REQ-67, E05-REQ-68 | Workflow file and a missing public key file | Nightly job, schema lpa, panel files, read-only role, age, refuse when the public key file is absent | Review of the diff |
| E05-REQ-62, E05-REQ-63, E05-REQ-64, E05-REQ-65 | Policy for the backup user | SELECT on lpa-workshop-files only. No panel role. No write and no delete | pgTAP, with the E03 bucket migration |
| E05-REQ-69, E05-REQ-71, E05-REQ-72, E05-REQ-73, E05-REQ-81, E05-REQ-82 | Workflow and repo search | No private key, no archive artifact, EU bucket lifecycle 30 days, secrets only from the GitHub environment | Review of the diff |
| E05-REQ-74, E05-REQ-75, E05-REQ-76, E05-REQ-77, E05-REQ-78, E05-REQ-79, E05-REQ-80 | Exported n8n JSON | Job names reminder-cron and nightly-backup. Stale mail at 2 hours and 26 hours. One weekly alive mail. No secret in the JSON | Review of the export |
| E05-REQ-83, E05-REQ-84, E05-REQ-85, E05-REQ-86, E05-REQ-87, E05-REQ-88 | Owner restore drill | Decrypt, restore schema lpa, restore panel files, record counts only, discard the ephemeral project, do not point at production | Manual checklist, counts only |

Verify: The owner checklist records table counts and object counts from an ephemeral project, and the repo holds no private key and no archive.

## References

- parent — _bmad-output/initiative-panel-lpa-v1/tickets/epic-powiadomienia/epic-powiadomienia.md
- architecture — _bmad-output/initiative-panel-lpa-v1/tickets/epic-powiadomienia/arch-epic-powiadomienia/arch-epic-powiadomienia.md#ad-71--age-archive
- architecture — _bmad-output/initiative-panel-lpa-v1/tickets/epic-powiadomienia/arch-epic-powiadomienia/arch-epic-powiadomienia.md#ad-73--two-jobs-one-watcher
- architecture — _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md#ci-tests-observability-backups
- architecture — _bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/schema-map-panel-lpa-v1.md

## Notes

- Decision: 2026-12-14 05:40 Europe/Warsaw — Story draft. `refined: false` until the owner approves the text. The plan stays `draft`. Depends on E03 story 1 and on story 1.
- Decision: 2026-12-14 05:49 Europe/Warsaw — Owner approved this story. `refined: true`. The plan is `ready-for-dev`. Work has not started. It still waits on E03 story 1 and on story 1.
- Decision: 2026-12-14 05:40 Europe/Warsaw — The owner adds `ops/backup/backup-recipient.pub` before the first run. This story commits no key bytes.
- Open question: Trainer-row count for the `backup` Auth user. Count only. Story 1 already excludes that user from mail.
- Open question: GitHub environment secrets, the R2 bucket, and the n8n alert address. Owner, outside the repo.
- Risk: high. A dump of the wrong schema or a private key in git is the failure. The diff review and the drill counts are the checks.
- Decision: 2026-12-15 — Phase 1 pushed design note `docs/engineering/implementation/e05-2-kopia-nocna-design.md` on branch `cursor/story-kopia-nocna-i-wartownik`. Ticket 2 plan `in-progress`. Architect design deltas (2026-12-15) incorporated; see `docs/engineering/implementation/autonomous-decisions.md`.
- Decision: 2026-12-15 — Phase 2 implements those design deltas (`app_metadata.lpa_backup`, BYPASSRLS dump role, postgresql-client-17, head-object before ping, workflow hardening). Independent review pending.
