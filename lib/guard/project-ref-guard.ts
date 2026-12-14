/**
 * AD-18 (D9): refuse production and denylisted Supabase project refs for seed and test tooling.
 * No production ref values are committed; denied refs come from LPA_DENIED_PROJECT_REFS at runtime.
 */

export function isLocalSupabaseUrl(url: string | null | undefined): boolean {
  if (!url?.trim()) {
    return false;
  }
  try {
    const host = new URL(url.trim()).hostname.toLowerCase();
    if (host === "127.0.0.1" || host === "localhost") {
      return true;
    }
    if (host === "kong" || host.endsWith(".local")) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function parseDeniedRefs(envValue: string | undefined): string[] {
  if (!envValue?.trim()) {
    return [];
  }
  return envValue
    .split(/[,;\s]+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export type ProjectRefGuardResult =
  | { ok: true }
  | { ok: false; reason: string };

export function assertSafeProjectRef(input: {
  projectRef: string | null | undefined;
  supabaseUrl: string | null | undefined;
  deniedRefs: Iterable<string>;
}): ProjectRefGuardResult {
  const ref = input.projectRef?.trim();
  if (!ref) {
    return { ok: false, reason: "Missing Supabase project ref." };
  }

  for (const denied of input.deniedRefs) {
    const d = denied.trim();
    if (d && ref === d) {
      return { ok: false, reason: "Project ref matches denylist (LPA_DENIED_PROJECT_REFS)." };
    }
  }

  if (!isLocalSupabaseUrl(input.supabaseUrl)) {
    return {
      ok: false,
      reason:
        "Supabase URL must point at local ephemeral supabase start (127.0.0.1 or localhost).",
    };
  }

  return { ok: true };
}