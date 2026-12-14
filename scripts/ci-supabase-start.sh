#!/usr/bin/env bash
set -euo pipefail

EXCLUDES="studio,imgproxy,logflare,vector,supavisor"

cleanup() {
  npx supabase stop --no-backup 2>/dev/null || true
  docker ps -aq --filter "name=supabase_" 2>/dev/null | xargs -r docker rm -f 2>/dev/null || true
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