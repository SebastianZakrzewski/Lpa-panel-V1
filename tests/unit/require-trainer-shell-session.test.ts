import { beforeEach, describe, expect, it, vi } from "vitest";

const getUser = vi.fn();
const fetchUserRoles = vi.fn();
const readCachedTrainerMenuIdentity = vi.fn();

vi.mock("@/lib/supabase/request-client", () => ({
  getRequestServerSupabaseClient: async () => ({
    auth: { getUser },
  }),
}));

vi.mock("@/features/account/repositories/user-roles-repository", () => ({
  fetchUserRoles: (...args: unknown[]) => fetchUserRoles(...args),
}));

vi.mock("@/features/account/server/cached-trainer-menu-identity", () => ({
  readCachedTrainerMenuIdentity: (...args: unknown[]) => readCachedTrainerMenuIdentity(...args),
}));

describe("requireTrainerShellSession", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
    getUser.mockResolvedValue({
      data: { user: { id: "user-1", email: "trainer@example.com" } },
    });
    fetchUserRoles.mockResolvedValue({
      roles: [{ role: "trainer" }],
      error: null,
    });
    readCachedTrainerMenuIdentity.mockResolvedValue({
      displayName: "Trener",
      avatarUrl: null,
    });
  });

  it("loads roles and menu identity in parallel after getUser", async () => {
    const { requireTrainerShellSession } = await import(
      "@/features/account/server/load-session-roles"
    );
    const result = await requireTrainerShellSession();
    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.session.userId).toBe("user-1");
    expect(result.identity.displayName).toBe("Trener");
    expect(fetchUserRoles).toHaveBeenCalledWith(expect.anything(), "user-1");
    expect(readCachedTrainerMenuIdentity).toHaveBeenCalledWith("user-1");
  });

  it("fails closed when roles cannot be loaded", async () => {
    fetchUserRoles.mockResolvedValue({ roles: [], error: new Error("roles") });
    const { requireTrainerShellSession } = await import(
      "@/features/account/server/load-session-roles"
    );
    const result = await requireTrainerShellSession();
    expect(result).toEqual({ ok: false });
  });
});