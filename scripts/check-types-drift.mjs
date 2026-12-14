#!/usr/bin/env node
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const committedPath = "lib/supabase/database.types.ts";
const committed = readFileSync(committedPath, "utf8");

const dir = mkdtempSync(join(tmpdir(), "lpa-types-"));
const generatedPath = join(dir, "database.types.ts");

try {
  execSync(`npx supabase gen types --local --schema lpa > "${generatedPath}"`, {
    stdio: ["ignore", "pipe", "inherit"],
    env: process.env,
  });
  const generated = readFileSync(generatedPath, "utf8");
  if (generated.trim() !== committed.trim()) {
    console.error("types-drift: committed database.types.ts does not match `supabase gen types --local --schema lpa`.");
    console.error("Regenerate with: npx supabase gen types --local --schema lpa > lib/supabase/database.types.ts");
    process.exit(1);
  }
  console.log("types-drift: ok");
} finally {
  rmSync(dir, { recursive: true, force: true });
}