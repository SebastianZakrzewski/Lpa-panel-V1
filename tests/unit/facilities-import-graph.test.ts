import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

function facilityModuleFiles(): string[] {
  const raw = execSync(`git ls-files 'features/facilities/**'`, { encoding: "utf8" }).trim();
  return raw ? raw.split("\n").filter((file) => /\.(ts|tsx)$/.test(file)) : [];
}

describe("E08-05-REQ-09 — facilities must not import report repositories", () => {
  it("has no import from features/report/repositories", () => {
    const forbidden = "features/report/repositories";
    for (const file of facilityModuleFiles()) {
      const content = readFileSync(path.join(process.cwd(), file), "utf8");
      expect(content, file).not.toMatch(new RegExp(`from ["']@/${forbidden}`));
      expect(content, file).not.toMatch(new RegExp(`from ["']\\.\\./.*${forbidden}`));
    }
  });
});