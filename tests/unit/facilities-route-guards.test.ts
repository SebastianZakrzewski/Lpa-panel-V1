import { describe, expect, it } from "vitest";

import { resolveRoleHomePath } from "@/features/account/domain/role-home";
import { hasTrainerAccess } from "@/features/account/domain/app-role";

describe("unit / facilities access (E02-REQ-01, AD-38)", () => {
  it("admin-only role is not trainer access (forbidden facilities)", () => {
    const roles = new Set(["admin"] as const);
    expect(hasTrainerAccess(roles)).toBe(false);
  });

  it("dual role keeps trainer home for shell switcher (E02-REQ-05)", () => {
    expect(resolveRoleHomePath([{ role: "trainer" }, { role: "admin" }])).toBe(
      "/months",
    );
    expect(hasTrainerAccess(new Set(["trainer", "admin"]))).toBe(true);
  });
});