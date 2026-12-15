import { describe, expect, it, vi } from "vitest";

const requireSessionUser = vi.fn();

vi.mock("@/features/account/server/load-session-roles", () => ({
  requireSessionUser: (...args: unknown[]) => requireSessionUser(...args),
}));

describe("unit / require admin facilities access (E02-REQ-91, 93, AD-38)", () => {
  it("allows an admin session", async () => {
    requireSessionUser.mockResolvedValue({
      ok: true,
      session: { userId: "admin-1", roles: ["admin"] },
    });
    const { requireAdminFacilitiesAccess } = await import(
      "@/features/facilities/server/require-admin-facilities-access"
    );
    const result = await requireAdminFacilitiesAccess();
    expect(result.ok).toBe(true);
  });

  it("allows a dual-role session without extra flags (E02-REQ-92)", async () => {
    requireSessionUser.mockResolvedValue({
      ok: true,
      session: { userId: "dual-1", roles: ["trainer", "admin"] },
    });
    const { requireAdminFacilitiesAccess } = await import(
      "@/features/facilities/server/require-admin-facilities-access"
    );
    const result = await requireAdminFacilitiesAccess();
    expect(result.ok).toBe(true);
  });

  it("forbids a trainer-only session (E02-REQ-93)", async () => {
    requireSessionUser.mockResolvedValue({
      ok: true,
      session: { userId: "trainer-1", roles: ["trainer"] },
    });
    const { requireAdminFacilitiesAccess } = await import(
      "@/features/facilities/server/require-admin-facilities-access"
    );
    const result = await requireAdminFacilitiesAccess();
    expect(result).toEqual({ ok: false, reason: "forbidden" });
  });
});