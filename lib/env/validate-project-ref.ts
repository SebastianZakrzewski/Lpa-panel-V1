import {
  assertSafeProjectRef,
  parseDeniedRefs,
} from "@/lib/guard/project-ref-guard";

export function validateRuntimeProjectRef(): void {
  const result = assertSafeProjectRef({
    projectRef: process.env.SUPABASE_PROJECT_REF ?? process.env.SUPABASE_PROJECT_ID,
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
    deniedRefs: parseDeniedRefs(process.env.LPA_DENIED_PROJECT_REFS),
  });

  if (!result.ok) {
    throw new Error(`Unsafe Supabase environment: ${result.reason}`);
  }
}