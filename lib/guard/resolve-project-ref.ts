import { readFileSync } from "node:fs";

/** Resolve local project ref from env or Supabase CLI temp state (never a committed production ref). */
export function resolveProjectRef(): string | undefined {
  const fromEnv =
    process.env.SUPABASE_PROJECT_REF ??
    process.env.SUPABASE_PROJECT_ID ??
    process.env.PROJECT_REF;
  if (fromEnv?.trim()) {
    return fromEnv.trim();
  }
  try {
    const temp = readFileSync("supabase/.temp/project-ref", "utf8").trim();
    return temp || undefined;
  } catch {
    return undefined;
  }
}