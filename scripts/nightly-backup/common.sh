#!/usr/bin/env bash
# Shared helpers for nightly backup (E05.2). Never print secret env values.
set -euo pipefail

NIGHTLY_BACKUP_WORKSHOP_BUCKET="lpa-workshop-files"
NIGHTLY_BACKUP_SCHEMA="lpa"

log_count() {
  printf 'nightly-backup: %s\n' "$1"
}

disable_xtrace() {
  set +x
}

require_cmd() {
  if ! command -v "$1" >/dev/null 2>&1; then
    printf 'nightly-backup: required command missing: %s\n' "$1" >&2
    exit 1
  fi
}

is_dry_run() {
  [[ "${BACKUP_DRY_RUN:-}" == "1" ]]
}

assert_backup_database_url_no_password() {
  local url="${1:?}"
  case "$url" in
    *://*:*@*)
      printf 'nightly-backup: BACKUP_DATABASE_URL must not embed userinfo password\n' >&2
      exit 1
      ;;
  esac
}