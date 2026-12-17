#!/usr/bin/env bash
# Local pre-push gate (owner decision 2026-12-15). See docs/engineering/process/implementation-workflow.md.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

CONTAINER="lpa-prepush-gate-$$"
PORT=""
DB_URL=""
SELECTED_IMAGE=""
PG_MAJOR=""
DOCKER=(docker)
PSQL_RUNNER=(node scripts/prepush-exec-psql.mjs)

log() {
  printf 'prepush-gate: %s\n' "$*"
}

fail() {
  printf 'prepush-gate: ERROR: %s\n' "${*}" >&2
  exit 1
}

assert_git_tree_matches_secret_scan() {
  if ! git diff --quiet --exit-code HEAD; then
    fail "working tree differs from HEAD; commit or stash before secret-scan (scanner uses git ls-files, same as CI on the pushed commit)"
  fi
  local untracked
  untracked="$(git ls-files --others --exclude-standard)"
  if [[ -n "$untracked" ]]; then
    fail "untracked files present; commit or remove before secret-scan (scanner uses git ls-files only): ${untracked//$'\n'/, }"
  fi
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
  local primary="${PREPUSH_PG_IMAGE:-postgres:17}"
  local tag="${primary##*:}"
  if [[ "$tag" == "$primary" || "$tag" == *"/"* ]]; then
    tag="17"
    primary="postgres:17"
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

derive_postgres_major() {
  local tag="${SELECTED_IMAGE##*:}"
  tag="${tag%%/*}"
  if [[ "$tag" =~ ^([0-9]+) ]]; then
    PG_MAJOR="${BASH_REMATCH[1]}"
  else
    fail "could not derive Postgres major version from image ${SELECTED_IMAGE}"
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
      derive_postgres_major
      return 0
    fi
    log "pull failed for ${img}, trying next mirror"
  done < <(postgres_image_candidates)
  fail "could not pull postgres image (set PREPUSH_PG_IMAGE or check registry access)"
}

install_pgtap_in_container() {
  local pkg="postgresql-${PG_MAJOR}-pgtap"
  log "installing ${pkg} inside container"
  "${DOCKER[@]}" exec "$CONTAINER" bash -c \
    "export DEBIAN_FRONTEND=noninteractive; apt-get update -qq && apt-get install -y -qq ${pkg} >/dev/null"
}

exec_psql_file() {
  local file="$1"
  local tap_flag=()
  if [[ "${2:-}" == "--tap" ]]; then
    tap_flag=(--tap)
  fi
  "${PSQL_RUNNER[@]}" "${tap_flag[@]}" "$DB_URL" "$file"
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
    exec_psql_file "$migration"
  done
}

run_pgtap_via_psql() {
  local testfile
  shopt -s nullglob
  local tests=(supabase/tests/*.sql)
  shopt -u nullglob
  for testfile in "${tests[@]}"; do
    log "pgTAP $(basename "$testfile")"
    exec_psql_file "$testfile" --tap
  done
}

try_pgtap_pg_prove_in_container() {
  if ! "${DOCKER[@]}" exec "$CONTAINER" command -v pg_prove >/dev/null 2>&1; then
    return 1
  fi
  log "pgTAP via pg_prove inside container"
  local tmpdir
  tmpdir="$(mktemp -d)"
  cp supabase/tests/*.sql "$tmpdir/"
  "${DOCKER[@]}" cp "$tmpdir/." "${CONTAINER}:/tmp/pgtap-tests/"
  rm -rf "$tmpdir"
  "${DOCKER[@]}" exec -e PGHOST=127.0.0.1 -e PGUSER=postgres -e PGPASSWORD=postgres \
    -e PGDATABASE=postgres "$CONTAINER" \
    pg_prove -r /tmp/pgtap-tests
}

run_pgtap() {
  local db_url_ssl="${DB_URL}?sslmode=disable"
  local use_supabase_cli=false
  if [[ "${DOCKER[0]}" == "docker" ]]; then
    use_supabase_cli=true
  fi

  if [[ "$use_supabase_cli" == true ]]; then
    log "pgTAP via supabase test db --db-url"
    npx supabase test db --db-url "$db_url_ssl" --yes
    return 0
  fi

  if try_pgtap_pg_prove_in_container; then
    return 0
  fi

  log "pgTAP via guarded psql with TAP output checks (supabase CLI needs unsandboxed docker)"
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
  log "starting ${SELECTED_IMAGE} (Postgres ${PG_MAJOR}) on 127.0.0.1:${PORT}"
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
  exec_psql_file scripts/prepush-postgres-stubs.sql
  printf '%s\n' "CREATE EXTENSION IF NOT EXISTS pgtap;" | "${PSQL_RUNNER[@]}" "$DB_URL" "-"

  log "apply migrations (filename order; no seed — pgTAP fixtures are self-contained)"
  apply_lpa_migrations

  log "minimal app_config row for workshop historical guard (E08-03)"
  printf '%s\n' \
    "INSERT INTO lpa.app_config (id, launch_at, reporting_deadline_day, reporting_start_month)" \
    "VALUES (true, timestamptz '2025-01-01 00:00:00+00', 5, DATE '2026-01-01')" \
    "ON CONFLICT (id) DO NOTHING;" | "${PSQL_RUNNER[@]}" "$DB_URL" "-"

  log "pgTAP"
  run_pgtap
}

main() {
  resolve_docker

  log "typecheck"
  npm run typecheck

  log "lint"
  npm run lint

  assert_git_tree_matches_secret_scan

  log "secret-scan"
  npm run secret-scan

  log "unit"
  npm run test:unit

  run_db_gate

  run_integration_if_configured

  log "all prepush steps passed"
}

main "$@"