#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";

const files = execSync(
  'git ls-files "*.test.ts" "*.test.tsx" "*.spec.ts" "*.spec.tsx" e2e/**/*.ts',
  { encoding: "utf8" },
)
  .trim()
  .split("\n")
  .filter(Boolean);

const SKIP_RE = /\b(it|test|describe)\.skip\b/;
const ISSUE_RE = /(?:LIN-\d+|[A-Z]+-\d+)/;

const violations = [];

for (const file of files) {
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, index) => {
    if (SKIP_RE.test(line) && !ISSUE_RE.test(line)) {
      violations.push(`${file}:${index + 1}: ${line.trim()}`);
    }
  });
}

if (violations.length > 0) {
  console.error("check-test-skips: skipped tests must cite an issue id on the same line:");
  for (const v of violations) {
    console.error(`  ${v}`);
  }
  process.exit(1);
}

console.log("check-test-skips: ok");