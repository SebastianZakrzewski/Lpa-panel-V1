#!/usr/bin/env bash
set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
# shellcheck source=common.sh
source "$SCRIPT_DIR/common.sh"

disable_xtrace

"$SCRIPT_DIR/require-backup-recipient.sh"

STAGING=""
cleanup() {
  if [[ -n "$STAGING" && -d "$STAGING" ]]; then
    rm -rf "$STAGING"
  fi
}
trap cleanup EXIT

STAGING="$(mktemp -d)"
if [[ -n "${GITHUB_OUTPUT:-}" ]]; then
  {
    printf 'staging_dir=%s\n' "$STAGING"
  } >>"$GITHUB_OUTPUT"
fi
PUBKEY="${NIGHTLY_BACKUP_PUBKEY_PATH:-$ROOT/ops/backup/backup-recipient.pub}"
ARCHIVE_KEY="${NIGHTLY_BACKUP_OBJECT_KEY:-lpa-panel/$(date -u +%Y-%m-%d)/archive.age}"

SCHEMA_SQL="$STAGING/schema-lpa.sql"
STORAGE_DIR="$STAGING/storage"
ARCHIVE_AGE="$STAGING/archive.age"

mkdir -p "$STORAGE_DIR"

"$SCRIPT_DIR/dump-lpa-schema.sh" "$SCHEMA_SQL"
node "$SCRIPT_DIR/fetch-workshop-files.mjs" "$STORAGE_DIR"

if is_dry_run; then
  log_count "dry-run pack and upload skipped"
  exit 0
fi

require_cmd tar
require_cmd age
require_cmd aws

(
  cd "$STAGING"
  tar -cf - schema-lpa.sql storage
) | age -r "$PUBKEY" -o "$ARCHIVE_AGE"

if [[ -z "${R2_ENDPOINT:-}" || -z "${R2_BUCKET_NAME:-}" ]]; then
  printf 'nightly-backup: R2 env incomplete\n' >&2
  exit 1
fi

export AWS_ACCESS_KEY_ID="${R2_ACCESS_KEY_ID:?}"
export AWS_SECRET_ACCESS_KEY="${R2_SECRET_ACCESS_KEY:?}"
export AWS_DEFAULT_REGION="auto"

aws --endpoint-url "$R2_ENDPOINT" s3 cp "$ARCHIVE_AGE" "s3://${R2_BUCKET_NAME}/${ARCHIVE_KEY}"

HEAD_JSON="$(aws --endpoint-url "$R2_ENDPOINT" s3api head-object --bucket "$R2_BUCKET_NAME" --key "$ARCHIVE_KEY")"
UPLOAD_BYTES="$(printf '%s' "$HEAD_JSON" | node -e '
const fs = require("node:fs");
const j = JSON.parse(fs.readFileSync(0, "utf8"));
if (!j.ContentLength || Number(j.ContentLength) < 1) process.exit(1);
process.stdout.write(String(j.ContentLength));
')"
log_count "upload_bytes=${UPLOAD_BYTES}"

if [[ -z "${N8N_WATCHER_WEBHOOK_URL:-}" ]]; then
  printf 'nightly-backup: watcher webhook URL not set\n' >&2
  exit 1
fi

curl -fsS -X POST \
  -H 'content-type: text/plain; charset=utf-8' \
  --data 'nightly-backup' \
  "$N8N_WATCHER_WEBHOOK_URL"

log_count "backup complete"