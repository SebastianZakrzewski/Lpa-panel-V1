import { execSync } from "node:child_process";

import {
  assertSafeProjectRef,
  parseDeniedRefs,
} from "@/lib/guard/project-ref-guard";
import { resolveProjectRef } from "@/lib/guard/resolve-project-ref";
import { resolveSupabaseUrl } from "@/lib/guard/resolve-supabase-url";

function run(cmd: string) {
  console.log(`> ${cmd}`);
  execSync(cmd, { stdio: "inherit", env: process.env });
}

const guard = assertSafeProjectRef({
  projectRef: resolveProjectRef(),
  supabaseUrl: resolveSupabaseUrl(),
  deniedRefs: parseDeniedRefs(process.env.LPA_DENIED_PROJECT_REFS),
});

if (!guard.ok) {
  console.error(`test-migrations: ${guard.reason}`);
  process.exit(1);
}

run("npx supabase db reset --no-seed");
run("node scripts/verify-handle-new-lpa-user-unchanged.mjs");
run("npx supabase db reset");
run("node scripts/verify-handle-new-lpa-user-unchanged.mjs");
run("bash scripts/test-e08-03-teaching-periods-guard.sh");
console.log("test-migrations: empty and seeded resets passed");