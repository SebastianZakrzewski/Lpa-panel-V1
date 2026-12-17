import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

const SCAN_ROOTS = ["app", "features", "lib", "domain", "repositories"].filter((dir) => {
  try {
    statSync(join(process.cwd(), dir));
    return true;
  } catch {
    return false;
  }
});

const READ_API_PATTERNS: { name: string; re: RegExp }[] = [
  { name: "xlsx.load", re: /\.xlsx\.load\s*\(|\bxlsx\.load\s*\(/ },
  { name: "xlsx.read", re: /\.xlsx\.read\s*\(|\bxlsx\.read\s*\(/ },
  { name: "workbook xlsx.readFile", re: /\.xlsx\.readFile\s*\(/ },
  { name: "stream.xlsx.WorkbookReader", re: /stream\.xlsx\.WorkbookReader/ },
  { name: "unzipper import", re: /\bfrom\s+["']unzipper["']|\brequire\s*\(\s*["']unzipper["']\s*\)/ },
];

function walkSourceFiles(dir: string): string[] {
  const entries = readdirSync(dir, { withFileTypes: true });
  const out: string[] = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkSourceFiles(full));
    } else if (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) {
      out.push(full);
    }
  }
  return out;
}

function findReadApiViolations(source: string): string[] {
  const hits: string[] = [];
  for (const { name, re } of READ_API_PATTERNS) {
    if (re.test(source)) {
      hits.push(name);
    }
  }
  return hits;
}

describe("xlsx read API guard (E06.2 follow-up)", () => {
  it("does not use exceljs read APIs or unzipper under app/features/lib", () => {
    const violations: { file: string; apis: string[] }[] = [];
    for (const root of SCAN_ROOTS) {
      const absRoot = join(process.cwd(), root);
      for (const filePath of walkSourceFiles(absRoot)) {
        const rel = filePath.replace(`${process.cwd()}/`, "");
        const text = readFileSync(filePath, "utf8");
        const apis = findReadApiViolations(text);
        if (apis.length > 0) {
          violations.push({ file: rel, apis });
        }
      }
    }
    expect(violations).toEqual([]);
  });

  it("matcher detects synthetic offending strings (negative self-check)", () => {
    const synthetic = `
      import unzipper from "unzipper";
      await wb.xlsx.load(buf);
      await wb.xlsx.read(buf);
      await workbook.xlsx.readFile("/tmp/x.xlsx");
      new ExcelJS.stream.xlsx.WorkbookReader();
    `;
    const hits = findReadApiViolations(synthetic);
    expect(hits).toContain("xlsx.load");
    expect(hits).toContain("xlsx.read");
    expect(hits).toContain("workbook xlsx.readFile");
    expect(hits).toContain("stream.xlsx.WorkbookReader");
    expect(hits).toContain("unzipper import");
  });
});