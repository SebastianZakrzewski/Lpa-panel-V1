import { describe, expect, it } from "vitest";

import { resolveRoleHomePath } from "@/features/account/domain/role-home";

describe("resolveRoleHomePath", () => {
  it("opens /months for trainer only", () => {
    expect(resolveRoleHomePath([{ role: "trainer" }])).toBe("/months");
  });

  it("opens /admin for admin only", () => {
    expect(resolveRoleHomePath([{ role: "admin" }])).toBe("/admin");
  });

  it("opens /months for dual role (AD-24)", () => {
    expect(
      resolveRoleHomePath([
        { role: "trainer" },
        { role: "admin" },
      ]),
    ).toBe("/months");
  });

  it("returns null when no roles", () => {
    expect(resolveRoleHomePath([])).toBeNull();
  });
});