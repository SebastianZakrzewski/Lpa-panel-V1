import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

function stripTsComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
}

describe("E01-REQ-87 — roles from lpa.user_roles", () => {
  it("loads session roles through fetchUserRoles in server layouts", () => {
    const loader = readFileSync("features/account/server/load-session-roles.ts", "utf8");
    expect(loader).toContain("fetchUserRoles");
    for (const path of ["app/(trainer)/layout.tsx", "app/(admin)/layout.tsx"]) {
      const source = stripTsComments(readFileSync(path, "utf8"));
      expect(source).toMatch(/await\s+requireSessionUser\s*\(/);
    }
  });
});