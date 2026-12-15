import { beforeEach, describe, expect, it, vi } from "vitest";

const notFound = vi.fn();
const redirect = vi.fn();
const requireSessionUser = vi.fn();

vi.mock("next/navigation", () => ({
  notFound: (...args: unknown[]) => {
    notFound(...args);
    throw new Error("notFound");
  },
  redirect: (...args: unknown[]) => {
    redirect(...args);
    throw new Error("redirect");
  },
}));

vi.mock("@/features/account/server/load-session-roles", () => ({
  requireSessionUser: (...args: unknown[]) => requireSessionUser(...args),
}));

describe("unit / requireTrainerFacilitiesAccess", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
  });

  it("forbidden role triggers notFound without facility fetch (E02-REQ-01, AD-38)", async () => {
    requireSessionUser.mockResolvedValue({
      ok: true,
      session: { userId: "admin-1", roles: ["admin"] },
    });

    const { guardTrainerFacilitiesPage } = await import(
      "@/features/facilities/server/require-trainer-facilities-access"
    );

    await expect(guardTrainerFacilitiesPage()).rejects.toThrow("notFound");
    expect(notFound).toHaveBeenCalled();
  });

  it("anonymous user is redirected to login", async () => {
    requireSessionUser.mockResolvedValue({ ok: false });

    const { guardTrainerFacilitiesPage } = await import(
      "@/features/facilities/server/require-trainer-facilities-access"
    );

    await expect(guardTrainerFacilitiesPage()).rejects.toThrow("redirect");
    expect(redirect).toHaveBeenCalledWith("/login");
  });
});