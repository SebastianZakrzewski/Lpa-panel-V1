#!/usr/bin/env bash
# Local pre-push gate (owner decision 2026-12-15). See docs/engineering/process/implementation-workflow.md.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

CONTAINER="lpa-prepush-gate-$$"
PORT=""
DB_URL=""
DOCKER=(docker)

log() {
  printf 'prepush-gate: %s\n' "$*"
}

fail() {
  printf 'prepush-gate: ERROR: %s\n' "$*" >&2
  exit 1
}

resolve_docker() {
  if docker info >/dev/null 2>&1; then
    DOCKER=(docker)
    return
  fi
  if sudo docker info >/dev/null 2>&1; then
    DOCKER=(sudo docker)
    return
  fi
  fail "docker is not available (install docker and ensure the daemon is running)"
}

pick_port() {
  PORT="$(
    python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1]); s.close()'
  )"
}

cleanup_container() {
  if [[ -n "${CONTAINER:-}" ]]; then
    "${DOCKER[@]}" rm -f "$CONTAINER" >/dev/null 2>&1 || true
  fi
}

install_pgtap_in_container() {
  log "installing postgresql-16-pgtap inside container"
  "${DOCKER[@]}" exec "$CONTAINER" bash -c \
    'export DEBIAN_FRONTEND=noninteractive; apt-get update -qq && apt-get install -y -qq postgresql-16-pgtap >/dev/null'
}

apply_lpa_migrations() {
  local migration
  shopt -s nullglob
  local files=(supabase/migrations/*.sql)
  shopt -u nullglob
  if ((${#files[@]} == 0)); then
    fail "no files in supabase/migrations/"
  fi
  for migration in "${files[@]}"; do
    log "migration $(basename "$migration")"
    psql "$DB_URL" -v ON_ERROR_STOP=1 -q -f "$migration"
  done
}

run_pgtap() {
  if npx supabase test db --remote="$DB_URL" --yes; then
    return 0
  fi
  log "supabase test db --remote failed; retrying with direct psql on supabase/tests/*.sql"
  local testfile
  shopt -s nullglob
  local tests=(supabase/tests/*.sql)
  shopt -u nullglob
  for testfile in "${tests[@]}"; do
    log "pgTAP $(basename "$testfile")"
    psql "$DB_URL" -v ON_ERROR_STOP=1 -q -f "$testfile"
  done
}

run_integration_if_configured() {
  if [[ -z "${SUPABASE_URL:-${NEXT_PUBLIC_SUPABASE_URL:-}}" ]] ||
    [[ -z "${SUPABASE_SERVICE_ROLE_KEY:-}" ]] ||
    [[ -z "${NEXT_PUBLIC_SUPABASE_ANON_KEY:-${SUPABASE_ANON_KEY:-}}" ]]; then
    log "integration: skipped (no loopback Supabase env; tests use skipIf without a local stack)"
    return 0
  fi
  local url="${SUPABASE_URL:-$NEXT_PUBLIC_SUPABASE_URL}"
  case "$url" in
    http://127.0.0.1:* | http://localhost:*)
      log "integration: npm run test:integration"
      npm run test:integration
      ;;
    *)
      log "integration: skipped (Supabase URL is not loopback)"
      ;;
  esac
}

run_db_gate() {
  trap cleanup_container EXIT
  pick_port
  log "starting postgres:16 on 127.0.0.1:${PORT}"
  "${DOCKER[@]}" run -d --name "$CONTAINER" \
    -e POSTGRES_PASSWORD=postgres \
    -p "127.0.0.1:${PORT}:5432" \
    postgres:16 >/dev/null

  for _ in $(seq 1 60); do
    if "${DOCKER[@]}" exec "$CONTAINER" pg_isready -U postgres -q; then
      break
    fi
    sleep 1
  done
  "${DOCKER[@]}" exec "$CONTAINER" pg_isready -U postgres -q

  install_pgtap_in_container

  DB_URL="postgresql://postgres:postgres@127.0.0.1:${PORT}/postgres"

  log "auth/storage stubs"
  psql "$DB_URL" -v ON_ERROR_STOP=1 -q -f scripts/prepush-postgres-stubs.sql
  psql "$DB_URL" -v ON_ERROR_STOP=1 -q -c "CREATE EXTENSION IF NOT EXISTS pgtap;"

  log "apply migrations (same order as supabase/migrations/, seeded reset not required for pgTAP)"
  apply_lpa_migrations

  log "pgTAP"
  run_pgtap
}

main() {
  resolve_docker

  log "typecheck"
  npm run typecheck

  log "lint"
  npm run lint

  log "unit"
  npm run test:unit

  run_db_gate

  run_integration_if_configured

  log "all prepush steps passed"
}

main "$@"