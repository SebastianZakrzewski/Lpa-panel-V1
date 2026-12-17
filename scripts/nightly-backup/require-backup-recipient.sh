#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
PUBKEY="${NIGHTLY_BACKUP_PUBKEY_PATH:-$ROOT/ops/backup/backup-recipient.pub}"

if [[ ! -f "$PUBKEY" ]]; then
  printf 'nightly-backup: public recipient key missing; refusing to encrypt\n' >&2
  exit 1
fi