import {
  assertSafeProjectRef,
  parseDeniedRefs,
} from "@/lib/guard/project-ref-guard";
import { resolveProjectRef } from "@/lib/guard/resolve-project-ref";

const result = assertSafeProjectRef({
  projectRef: resolveProjectRef(),
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
  deniedRefs: parseDeniedRefs(process.env.LPA_DENIED_PROJECT_REFS),
});

if (!result.ok) {
  console.error(`assert-safe-supabase-env: ${result.reason}`);
  process.exit(1);
}

console.log("assert-safe-supabase-env: ok");