# Backup restore drill checklist (E05-REQ-83..88)

Owner manual procedure. Record **counts only** — no personal data in notes.

## Before production launch

- [ ] Run once on an **ephemeral** Supabase project (schema `lpa` only).
- [ ] **Never** point the drill at production (REQ-88).

## Quarterly after launch

- [ ] Repeat the same ephemeral drill every quarter (REQ-84).

## Steps

1. Download the latest encrypted archive from the EU R2 bucket (owner credentials).
2. Decrypt with the owner-held age private key (REQ-70).
3. Restore the `pg_dump` SQL into the ephemeral database (`lpa` schema only).
4. Restore Storage objects into bucket `lpa-workshop-files`.
5. Record **table row counts** for each table in schema `lpa` (REQ-86).
6. Record **object count** in `lpa-workshop-files` (REQ-86).
7. Discard the ephemeral project after recording (REQ-87).

## Connection note

`pg_dump` and restore use the **direct/session** Postgres host from the Supabase dashboard, not the transaction pooler port.