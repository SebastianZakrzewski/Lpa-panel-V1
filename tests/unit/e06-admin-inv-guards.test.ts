import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { ADMIN_SIGNED_DOWNLOAD_EXPIRES_SECONDS } from "@/features/admin/repositories/admin-workshop-storage";

describe("INV-6 / INV-9 / E06-REQ-38 guards", () => {
  it("admin UI does not offer accept or return (INV-6, E06-REQ-38, E06-REQ-39)", () => {
    const files = execSync(
      `git grep -n 'Akceptuj' -- features/admin 'app/(admin)' || true`,
      { encoding: "utf8" },
    ).trim();
    expect(files).toBe("");
  });

  it("does not add accounting role (INV-9, E06-REQ-65)", () => {
    const content = readFileSync("features/account/domain/app-role.ts", "utf8");
    expect(content).not.toMatch(/accounting/);
  });

  it("signed download TTL is 60 seconds (E06-REQ-44)", () => {
    expect(ADMIN_SIGNED_DOWNLOAD_EXPIRES_SECONDS).toBe(60);
  });

  it("action schemas are strict (zod .strict)", () => {
    const content = readFileSync(
      "features/admin/actions/admin-action-schema.ts",
      "utf8",
    );
    expect(content).toMatch(/\.strict\(\)/);
  });
});