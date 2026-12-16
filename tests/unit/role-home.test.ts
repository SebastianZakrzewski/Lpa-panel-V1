import { describe, expect, it } from "vitest";

import { resolveRoleHomePath } from "@/features/account/domain/role-home";

describe("resolveRoleHomePath", () => {
  it("opens /pulpit for trainer only", () => {
    expect(resolveRoleHomePath([{ role: "trainer" }])).toBe("/pulpit");
  });

  it("opens /admin for admin only", () => {
    expect(resolveRoleHomePath([{ role: "admin" }])).toBe("/admin");
  });

  it("opens /pulpit for dual role (AD-97)", () => {
    expect(
      resolveRoleHomePath([
        { role: "trainer" },
        { role: "admin" },
      ]),
    ).toBe("/pulpit");
  });

  it("returns null when no roles", () => {
    expect(resolveRoleHomePath([])).toBeNull();
  });
});