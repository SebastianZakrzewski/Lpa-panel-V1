import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("admin client viewport guards (BUG-008 / REM-05)", () => {
  const files = [
    "features/admin/components/admin-command-menu.tsx",
    "features/admin/components/admin-matrix-list.tsx",
    "features/admin/components/admin-trainers-list.tsx",
  ];

  it("does not read window during useState initialization", () => {
    for (const file of files) {
      const source = readFileSync(file, "utf8");
      expect(source).not.toMatch(/useState\(\(\)\s*=>[\s\S]*?typeof window/);
      expect(source).toMatch(/useState\(false\)/);
    }
  });
});