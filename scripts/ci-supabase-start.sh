#!/usr/bin/env bash
set -euo pipefail

EXCLUDES="studio,imgproxy,logflare,vector,supavisor"

free_supabase_host_ports() {
  if command -v fuser >/dev/null 2>&1; then
    for port in 54321 54322 54323 54324; do
      fuser -k "${port}/tcp" 2>/dev/null || true
    done
  fi
}

cleanup() {
  npx supabase stop --no-backup 2>/dev/null || true
  docker ps -aq --filter "name=supabase_" 2>/dev/null | xargs -r docker rm -f 2>/dev/null || true
  free_supabase_host_ports
}

for attempt in 1 2 3; do
  cleanup
  if npx supabase start -x "$EXCLUDES"; then
    exit 0
  fi
  echo "supabase start attempt ${attempt} failed; retrying after cleanup..." >&2
  sleep 15
done

echo "supabase start failed after 3 attempts" >&2
exit 1