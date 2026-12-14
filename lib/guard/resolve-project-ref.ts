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
    if (temp) {
      return temp;
    }
  } catch {
    // local CLI temp state not available
  }

  try {
    const config = readFileSync("supabase/config.toml", "utf8");
    const match = config.match(/^project_id\s*=\s*"([^"]+)"/m);
    if (match?.[1]?.trim()) {
      return match[1].trim();
    }
  } catch {
    // not in a supabase project root
  }

  return undefined;
}