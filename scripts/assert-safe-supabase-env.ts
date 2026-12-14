import {
  assertSafeProjectRef,
  parseDeniedRefs,
} from "@/lib/guard/project-ref-guard";
import { resolveProjectRef } from "@/lib/guard/resolve-project-ref";
import { resolveSupabaseUrl } from "@/lib/guard/resolve-supabase-url";

const result = assertSafeProjectRef({
  projectRef: resolveProjectRef(),
  supabaseUrl: resolveSupabaseUrl(),
  deniedRefs: parseDeniedRefs(process.env.LPA_DENIED_PROJECT_REFS),
});

if (!result.ok) {
  console.error(`assert-safe-supabase-env: ${result.reason}`);
  process.exit(1);
}

console.log("assert-safe-supabase-env: ok");