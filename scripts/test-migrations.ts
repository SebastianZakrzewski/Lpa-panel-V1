import { execSync } from "node:child_process";

import {
  assertSafeProjectRef,
  parseDeniedRefs,
} from "@/lib/guard/project-ref-guard";
import { resolveProjectRef } from "@/lib/guard/resolve-project-ref";

function run(cmd: string) {
  console.log(`> ${cmd}`);
  execSync(cmd, { stdio: "inherit", env: process.env });
}

const guard = assertSafeProjectRef({
  projectRef: resolveProjectRef(),
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
  deniedRefs: parseDeniedRefs(process.env.LPA_DENIED_PROJECT_REFS),
});

if (!guard.ok) {
  console.error(`test-migrations: ${guard.reason}`);
  process.exit(1);
}

run("npx supabase db reset --no-seed");
run("npx supabase db reset");
console.log("test-migrations: empty and seeded resets passed");