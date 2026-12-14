import { beforeEach, describe, expect, it, vi } from "vitest";

const getUser = vi.fn();
const signInWithPassword = vi.fn();
const signOut = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => ({
    auth: {
      getUser,
      signInWithPassword,
      signOut,
    },
    from: vi.fn(() => ({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockResolvedValue({ data: [], error: null }),
      }),
    })),
  })),
}));

describe("integration / signInAction role failure", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
    signInWithPassword.mockResolvedValue({
      data: { user: { id: "trainer-1" } },
      error: null,
    });
    signOut.mockResolvedValue({ error: null });
  });

  it("signs out through signInAction when the role lookup returns no roles", async () => {
    const { signInAction } = await import("@/features/account/actions/sign-in-action");
    const result = await signInAction({
      email: "trainer@example.com",
      password: "haslo1234",
    });

    expect(signOut).toHaveBeenCalledTimes(1);
    expect(result.ok).toBe(false);
  });
});