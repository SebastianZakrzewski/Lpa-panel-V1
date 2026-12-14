#!/usr/bin/env node
import { execSync } from "node:child_process";
import { readFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const committedPath = "lib/supabase/database.types.ts";
function normalizeTypes(source) {
  let text = source.replace(/^\/\*\*[\s\S]*?\*\/\s*/m, "").trim();
  // PostgREST version metadata varies between ephemeral local stacks (supabase/cli#6390).
  text = text.replace(/\n\s*__InternalSupabase:\s*\{[\s\S]*?\}\s*,?/m, "");

  const dbStart = text.indexOf("export type Database");
  if (dbStart === -1) {
    return collapseForCompare(text.trim());
  }

  const braceStart = text.indexOf("{", dbStart);
  if (braceStart === -1) {
    return collapseForCompare(text.trim());
  }

  let depth = 0;
  for (let i = braceStart; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === "{") depth += 1;
    else if (ch === "}") {
      depth -= 1;
      if (depth === 0) {
        return collapseForCompare(text.slice(dbStart, i + 1).trim());
      }
    }
  }

  return collapseForCompare(text.trim());
}

/** Generator output is oxfmt-style (no semicolons); committed file may differ cosmetically. */
function collapseForCompare(text) {
  return text
    .replace(/;/g, "")
    .replace(/"([A-Za-z_][\w]*)":/g, "$1:")
    .replace(/\s+/g, " ")
    .trim();
}

const committed = readFileSync(committedPath, "utf8");

const dir = mkdtempSync(join(tmpdir(), "lpa-types-"));
const generatedPath = join(dir, "database.types.ts");

try {
  execSync(`npx supabase gen types --local --schema lpa > "${generatedPath}"`, {
    stdio: ["ignore", "pipe", "inherit"],
    env: process.env,
  });
  const generated = readFileSync(generatedPath, "utf8");
  const normalizedGenerated = normalizeTypes(generated);
  const normalizedCommitted = normalizeTypes(committed);
  if (normalizedGenerated !== normalizedCommitted) {
    console.error("types-drift: committed database.types.ts does not match `supabase gen types --local --schema lpa`.");
    console.error("Regenerate with: npx supabase gen types --local --schema lpa > lib/supabase/database.types.ts");
    console.error(
      `Normalized lengths: committed=${normalizedCommitted.length}, generated=${normalizedGenerated.length}`,
    );
    console.error("--- committed (normalized) ---\n" + normalizedCommitted);
    console.error("--- generated (normalized) ---\n" + normalizedGenerated);
    process.exit(1);
  }
  console.log("types-drift: ok");
} finally {
  rmSync(dir, { recursive: true, force: true });
}