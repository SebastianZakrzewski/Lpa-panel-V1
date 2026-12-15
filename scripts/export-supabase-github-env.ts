/**
 * After `supabase status -o env >> $GITHUB_ENV`, map CLI env names to app env names.
 * Writes `KEY=value` lines suitable for appending to GITHUB_ENV.
 */
import { resolveProjectRef } from "@/lib/guard/resolve-project-ref";
import {
  resolveSupabaseAnonKey,
  resolveSupabaseUrl,
} from "@/lib/guard/resolve-supabase-url";

function stripQuotedEnv(value: string | undefined): string | undefined {
  if (!value) {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed.replace(/^["']|["']$/g, "") || undefined;
}

const pairs: Array<[string, string | undefined]> = [
  ["NEXT_PUBLIC_SUPABASE_URL", resolveSupabaseUrl()],
  ["NEXT_PUBLIC_SUPABASE_ANON_KEY", resolveSupabaseAnonKey()],
  [
    "SUPABASE_SERVICE_ROLE_KEY",
    stripQuotedEnv(process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SERVICE_ROLE_KEY),
  ],
  ["SUPABASE_PROJECT_REF", resolveProjectRef()],
  ["NEXT_PUBLIC_SITE_URL", process.env.NEXT_PUBLIC_SITE_URL ?? "http://127.0.0.1:3000"],
  ["NEXT_PUBLIC_TURNSTILE_DISABLED", "true"],
  [
    "MAILPIT_URL",
    stripQuotedEnv(process.env.MAILPIT_URL ?? process.env.INBUCKET_URL) ??
      "http://127.0.0.1:54324",
  ],
];

for (const [key, value] of pairs) {
  if (!value) {
    continue;
  }
  const safe = value.includes("\n") ? JSON.stringify(value) : value;
  process.stdout.write(`${key}=${safe}\n`);
}