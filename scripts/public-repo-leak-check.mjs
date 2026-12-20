#!/usr/bin/env node
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

/**
 * Allowlist (documented inline):
 * - Planning and BMAD paths are checked by spec_lint, not this scanner.
 * - lib/ui/ Untitled UI starter assets.
 * - supabase/config.toml Supabase CLI template defaults (local Inbucket only).
 */
const SKIP_PREFIXES = [
  "_bmad-output/",
  "_bmad/",
  ".agents/",
  ".claude/",
  "node_modules/",
  "lib/ui/",
  "supabase/config.toml",
];

const SKIP_SUFFIXES = [".png", ".jpg", ".jpeg", ".gif", ".webp", ".ico", ".lock"];
const SKIP_FILES = new Set(["package-lock.json", "npm-shrinkwrap.json"]);

const files = execSync("git ls-files -z", { encoding: "buffer" })
  .toString("utf8")
  .split("\0")
  .filter(Boolean)
  .filter((rel) => !SKIP_PREFIXES.some((p) => rel === p || rel.startsWith(p)))
  .filter((rel) => !SKIP_SUFFIXES.some((s) => rel.endsWith(s)))
  .filter((rel) => !SKIP_FILES.has(rel));

const EMAIL_RE = /\b[A-Za-z0-9._%+-]+@(?!example\.com\b)[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
const PESEL_RE = /(?<!\d)\b\d{11}\b(?!\d)/g;
const AMOUNT_RE =
  /\b\d{1,3}(?:[ \u00a0.,]\d{3})+(?:[.,]\d{2})?\s*(?:PLN|zł|USD|EUR)\b/gi;
const SERVICE_ROLE_RE = /\bservice_role\b.*\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/i;
const JWT_RE = /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g;

const findings = [];

for (const rel of files) {
  if (rel === ".env.example") continue;
  let text;
  try {
    text = readFileSync(rel, "utf8");
  } catch {
    continue;
  }

  for (const re of [EMAIL_RE, PESEL_RE, AMOUNT_RE, SERVICE_ROLE_RE, JWT_RE]) {
    const matches = text.match(re);
    if (!matches) continue;
    for (const m of matches) {
      if (m.includes("replace-with-")) continue;
      if (rel === "package.json" && m.includes("2.114")) continue;
      if (
        rel.startsWith("tests/") &&
        /@(?:[A-Za-z0-9.-]+\.)?(?:invalid|test)\b/i.test(m)
      ) {
        continue;
      }
      findings.push({ file: rel, match: m.slice(0, 80) });
    }
  }
}

if (findings.length > 0) {
  console.error("public-repo-leak-check: possible leaks:");
  for (const f of findings) {
    console.error(`  ${f.file}: ${f.match}`);
  }
  process.exit(1);
}

try {
  execSync("node scripts/run-gitleaks.mjs", { stdio: "inherit" });
} catch {
  process.exit(1);
}

console.log("public-repo-leak-check: ok");