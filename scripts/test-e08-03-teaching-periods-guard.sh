#!/usr/bin/env bash
# E08-03-REQ-06: migration must abort when teaching_periods=0 exists before tightening the check.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

CONTAINER="lpa-e08-03-guard-$$"
PORT=""
DB_URL=""
DOCKER=(docker)
PSQL_RUNNER=(node scripts/prepush-exec-psql.mjs)
E08_03_MIGRATION="supabase/migrations/20251216130000_e08_03_report_month_workshop_columns.sql"

log() {
  printf 'e08-03-guard: %s\n' "$*"
}

fail() {
  printf 'e08-03-guard: ERROR: %s\n' "$*" >&2
  exit 1
}

cleanup() {
  "${DOCKER[@]}" rm -f "$CONTAINER" >/dev/null 2>&1 || true
}
trap cleanup EXIT

if docker info >/dev/null 2>&1; then
  DOCKER=(docker)
elif sudo docker info >/dev/null 2>&1; then
  DOCKER=(sudo docker)
else
  fail "docker not available"
fi

PORT="$(
  python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1]); s.close()'
)"
DB_URL="postgresql://postgres:postgres@127.0.0.1:${PORT}/postgres?sslmode=disable"

IMAGE="${PREPUSH_PG_IMAGE:-postgres:17}"
log "pull ${IMAGE}"
"${DOCKER[@]}" pull "$IMAGE" >/dev/null

log "start container on port ${PORT}"
"${DOCKER[@]}" run -d --name "$CONTAINER" -e POSTGRES_PASSWORD=postgres -p "127.0.0.1:${PORT}:5432" "$IMAGE" >/dev/null
for _ in $(seq 1 60); do
  if printf 'SELECT 1;\n' | "${PSQL_RUNNER[@]}" "$DB_URL" - >/dev/null 2>&1; then
    break
  fi
  sleep 0.5
done

exec_psql_file() {
  local file="$1"
  "${PSQL_RUNNER[@]}" "$DB_URL" "$file"
}

log "apply stubs"
exec_psql_file scripts/prepush-postgres-stubs.sql

log "apply migrations through E08-02"
shopt -s nullglob
for migration in supabase/migrations/*.sql; do
  base="$(basename "$migration")"
  if [[ "$base" == "20251216130000_e08_03_report_month_workshop_columns.sql" ]]; then
    break
  fi
  log "  ${base}"
  exec_psql_file "$migration"
done
shopt -u nullglob

log "insert workshop with teaching_periods=0"
printf '%s\n' "
DO \$do\$
DECLARE
  uid uuid := gen_random_uuid();
  wid uuid := gen_random_uuid();
  m date := date_trunc('month', now())::date;
BEGIN
  INSERT INTO auth.users (
    id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at
  )
  VALUES (
    uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
    'guard@example.com', 'unused', now(), '{}'::jsonb,
    jsonb_build_object('app', 'lpa', 'signup_source', 'lpa_panel'), now(), now()
  );
  INSERT INTO lpa.app_config (id, launch_at, reporting_deadline_day, reporting_start_month)
  VALUES (true, m, 15, m)
  ON CONFLICT (id) DO NOTHING;
  INSERT INTO lpa.workshops (
    id, trainer_id, delivery_date, teaching_periods, state, version
  )
  VALUES (wid, uid, m + 5, 0, 'draft', 1);
END
\$do\$;
" | "${PSQL_RUNNER[@]}" "$DB_URL" -

log "expect E08-03 migration to fail"
set +e
exec_psql_file "$E08_03_MIGRATION" >/tmp/e08-03-guard.out 2>&1
status=$?
set -e
if [[ "$status" -eq 0 ]]; then
  fail "migration succeeded but should have aborted on teaching_periods=0"
fi
if ! grep -q 'E08-03: teaching_periods=0' /tmp/e08-03-guard.out; then
  cat /tmp/e08-03-guard.out >&2
  fail "migration failed for unexpected reason (expected E08-03 guard message)"
fi

log "teaching_periods=0 guard passed"