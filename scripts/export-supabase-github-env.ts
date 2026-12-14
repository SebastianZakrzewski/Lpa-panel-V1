/**
 * After `supabase status -o env >> $GITHUB_ENV`, map CLI env names to app env names.
 * Writes `KEY=value` lines suitable for appending to GITHUB_ENV.
 */
import { resolveProjectRef } from "@/lib/guard/resolve-project-ref";
import {
  resolveSupabaseAnonKey,
  resolveSupabaseUrl,
} from "@/lib/guard/resolve-supabase-url";

const pairs: Array<[string, string | undefined]> = [
  ["NEXT_PUBLIC_SUPABASE_URL", resolveSupabaseUrl()],
  ["NEXT_PUBLIC_SUPABASE_ANON_KEY", resolveSupabaseAnonKey()],
  ["SUPABASE_PROJECT_REF", resolveProjectRef()],
  ["NEXT_PUBLIC_SITE_URL", process.env.NEXT_PUBLIC_SITE_URL ?? "http://127.0.0.1:3000"],
  ["NEXT_PUBLIC_TURNSTILE_DISABLED", "true"],
];

for (const [key, value] of pairs) {
  if (!value) {
    continue;
  }
  const safe = value.includes("\n") ? JSON.stringify(value) : value;
  process.stdout.write(`${key}=${safe}\n`);
}