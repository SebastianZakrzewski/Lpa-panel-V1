import { beforeEach, describe, expect, it, vi } from "vitest";

const signOut = vi.fn().mockResolvedValue({ error: null });
const signInWithPassword = vi.fn();
const getUser = vi.fn();
const roleQuery = {
  select: vi.fn().mockReturnThis(),
  eq: vi.fn(),
};

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => ({
    auth: { signInWithPassword, signOut, getUser },
    from: vi.fn(() => roleQuery),
  })),
}));

describe("integration / signInAction role failure", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    roleQuery.select.mockReturnValue(roleQuery);
    signInWithPassword.mockResolvedValue({ error: null });
    getUser.mockResolvedValue({ data: { user: { id: "trainer-1" } } });
    roleQuery.eq.mockResolvedValue({ data: [], error: null });
  });

  it("signs out through signInAction when the role lookup returns no roles", async () => {
    vi.resetModules();
    const { signInAction } = await import("@/features/account/actions/sign-in-action");
    const result = await signInAction({
      email: "trainer@example.com",
      password: "haslo1234",
    });

    expect(signOut).toHaveBeenCalledTimes(1);
    expect(result.ok).toBe(false);
  });
});