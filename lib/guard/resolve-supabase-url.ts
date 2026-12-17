export function stripEnvQuotes(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

/** Local Supabase API URL from CI (`API_URL`) or Next public env. */
export function resolveSupabaseUrl(): string | undefined {
  const raw =
    process.env.NEXT_PUBLIC_SUPABASE_URL ??
    process.env.API_URL ??
    process.env.SUPABASE_URL;
  if (!raw?.trim()) {
    return undefined;
  }
  return stripEnvQuotes(raw);
}

/** Anon/publishable key for local REST checks (`ANON_KEY` from `supabase status -o env`). */
export function resolveSupabaseAnonKey(): string | undefined {
  const raw =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.ANON_KEY ??
    process.env.PUBLISHABLE_KEY;
  if (!raw?.trim()) {
    return undefined;
  }
  return stripEnvQuotes(raw);
}