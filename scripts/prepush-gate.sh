#!/usr/bin/env bash
# Local pre-push gate (owner decision 2026-12-15). See docs/engineering/process/implementation-workflow.md.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

CONTAINER="lpa-prepush-gate-$$"
PORT=""
DB_URL=""
SELECTED_IMAGE=""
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

postgres_image_candidates() {
  local primary="${PREPUSH_PG_IMAGE:-postgres:16}"
  local tag="${primary##*:}"
  if [[ "$tag" == "$primary" || "$tag" == *"/"* ]]; then
    tag="16"
    primary="postgres:16"
  fi
  local repo="${primary%:*}"
  if [[ "$repo" == "$primary" ]]; then
    repo="postgres"
    primary="postgres:${tag}"
  fi

  echo "$primary"
  if [[ "$repo" == "postgres" && "$tag" =~ ^[0-9]+([.][0-9]+)?$ ]]; then
    echo "mirror.gcr.io/library/postgres:${tag}"
    echo "public.ecr.aws/docker/library/postgres:${tag}"
  fi
}

pull_postgres_image() {
  local img
  while IFS= read -r img; do
    [[ -z "$img" ]] && continue
    log "pull ${img}"
    if "${DOCKER[@]}" pull "$img" >/dev/null 2>&1; then
      SELECTED_IMAGE="$img"
      log "using image ${SELECTED_IMAGE}"
      return 0
    fi
    log "pull failed for ${img}, trying next mirror"
  done < <(postgres_image_candidates)
  fail "could not pull postgres image (set PREPUSH_PG_IMAGE or check registry access)"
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

run_pgtap_via_psql() {
  local testfile
  shopt -s nullglob
  local tests=(supabase/tests/*.sql)
  shopt -u nullglob
  for testfile in "${tests[@]}"; do
    log "pgTAP $(basename "$testfile")"
    psql "$DB_URL" -v ON_ERROR_STOP=1 -q -f "$testfile"
  done
}

run_pgtap() {
  local db_url_ssl="${DB_URL}?sslmode=disable"
  if [[ "${DOCKER[0]}" == "docker" ]]; then
    log "pgTAP via supabase test db --db-url"
    if npx supabase test db --db-url "$db_url_ssl" --yes; then
      return 0
    fi
    log "supabase test db failed; falling back to psql on supabase/tests/*.sql"
  else
    log "pgTAP via psql (supabase CLI needs unsandboxed docker for test db runner)"
  fi
  run_pgtap_via_psql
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
  pull_postgres_image
  log "starting ${SELECTED_IMAGE} on 127.0.0.1:${PORT}"
  "${DOCKER[@]}" run -d --name "$CONTAINER" \
    -e POSTGRES_PASSWORD=postgres \
    -p "127.0.0.1:${PORT}:5432" \
    "$SELECTED_IMAGE" >/dev/null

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

  log "apply migrations (filename order; no seed — pgTAP fixtures are self-contained)"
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