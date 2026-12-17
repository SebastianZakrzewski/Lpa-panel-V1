import { execSync } from "node:child_process";
import path from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = path.resolve(import.meta.dirname, "../..");

describe("age private key guard (E05-REQ-69)", () => {
  it("does not commit age private key material under ops/backup", () => {
    const result = execSync('rg -n "AGE-SECRET-KEY|BEGIN AGE PRIVATE" ops/backup || true', {
      cwd: ROOT,
      encoding: "utf8",
    });
    expect(result.trim()).toBe("");
  });
});