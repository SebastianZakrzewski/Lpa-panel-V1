import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

function stripTsComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
}

describe("E01-REQ-87 — roles from lpa.user_roles", () => {
  it("loads session roles through fetchUserRoles in server layouts", () => {
    const loader = readFileSync("features/account/server/load-session-roles.ts", "utf8");
    expect(loader).toContain("fetchUserRoles");
    const trainerLayout = stripTsComments(readFileSync("app/(trainer)/layout.tsx", "utf8"));
    expect(trainerLayout).toMatch(/await\s+requireTrainerShellSession\s*\(/);
    const adminLayout = stripTsComments(readFileSync("app/(admin)/layout.tsx", "utf8"));
    expect(adminLayout).toMatch(/await\s+requireSessionUser\s*\(/);
    expect(loader).toMatch(/Promise\.all/);
  });
});