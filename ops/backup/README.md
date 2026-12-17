# Panel backup archive (age)

Production nightly backup encrypts to `backup-recipient.pub` in this directory.

- The owner may commit the **public** recipient key here when ready.
- The **private** decryption key stays with the owner only and must never enter this repository.
- Until the public key file exists, `scripts/nightly-backup/require-backup-recipient.sh` refuses to run.

See `docs/engineering/implementation/e05-2-kopia-nocna-design.md` and `docs/engineering/operations/backup-restore-drill-checklist.md`.