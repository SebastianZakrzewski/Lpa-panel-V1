#!/usr/bin/env node
import { execSync } from "node:child_process";

const files = execSync('git ls-files "**/*.{ts,tsx}"', { encoding: "utf8" })
  .trim()
  .split("\n")
  .filter(Boolean)
  .filter(
    (f) =>
      !f.startsWith("lib/ui/") &&
      !f.startsWith("_bmad/") &&
      !f.startsWith("_bmad-output/") &&
      !f.startsWith(".agents/"),
  );

const NEXT_SPECIAL = new Set(["page.tsx", "layout.tsx", "route.ts", "not-found.tsx"]);
const KEBAB_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\.(?:test|spec))?\.(ts|tsx)$/;
const violations = [];

for (const file of files) {
  const base = file.split("/").pop() ?? file;
  if (NEXT_SPECIAL.has(base)) continue;
  if (base.endsWith(".types.ts")) continue;
  if (!KEBAB_RE.test(base)) {
    violations.push(file);
  }
}

if (violations.length > 0) {
  console.error("check-kebab-filenames: files must use kebab-case names:");
  for (const v of violations) {
    console.error(`  ${v}`);
  }
  process.exit(1);
}

console.log("check-kebab-filenames: ok");