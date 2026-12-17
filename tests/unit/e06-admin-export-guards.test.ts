import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

function gitGrep(pattern: string): string {
  try {
    return execSync(`git grep -n '${pattern}' -- 'features' 'app' || true`, {
      encoding: "utf8",
    }).trim();
  } catch {
    return "";
  }
}

describe("E06 export guards (E06-REQ-93, delta 2)", () => {
  it("does not import service-role from export modules", () => {
    const hits = execSync(
      `git grep -l '@/lib/supabase/service' -- 'app/api/exports' 'features/admin' || true`,
      { encoding: "utf8" },
    )
      .trim()
      .split("\n")
      .filter(Boolean);
    expect(hits).toEqual([]);
  });

  it("does not call licence_amount in export code (E06-REQ-109)", () => {
    const hits = execSync(
      `git grep -n 'licence_amount' -- 'app/api/exports' 'features/admin' || true`,
      { encoding: "utf8" },
    ).trim();
    expect(hits).toBe("");
  });

  it("exceljs is not imported from use client modules (delta 2)", () => {
    const clientFiles = execSync(`git grep -l '"use client"' -- 'features' 'app' || true`, {
      encoding: "utf8",
    })
      .trim()
      .split("\n")
      .filter(Boolean);
    for (const filePath of clientFiles) {
      const text = readFileSync(filePath, "utf8");
      expect(text.includes("exceljs"), filePath).toBe(false);
    }
    const pkg = readFileSync("package.json", "utf8");
    expect(pkg).toMatch(/"exceljs": "4\.4\.0"/);
  });
});