#!/usr/bin/env bash
set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=common.sh
source "$SCRIPT_DIR/common.sh"

disable_xtrace

if [[ -z "${BACKUP_DATABASE_URL:-}" ]]; then
  printf 'nightly-backup: BACKUP_DATABASE_URL is not set\n' >&2
  exit 1
fi

OUT_FILE="${1:?output sql path}"
require_cmd pg_dump

if is_dry_run; then
  log_count "dry-run schema dump skipped"
  printf '%s\n' '-- dry-run lpa schema dump' >"$OUT_FILE"
  exit 0
fi

pg_dump "$BACKUP_DATABASE_URL" \
  --schema="$NIGHTLY_BACKUP_SCHEMA" \
  --no-owner \
  --no-acl \
  --file="$OUT_FILE"