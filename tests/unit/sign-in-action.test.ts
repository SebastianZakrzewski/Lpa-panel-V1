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

describe("signInAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    roleQuery.select.mockReturnValue(roleQuery);
  });

  it("signs out when the role query fails after a password grant", async () => {
    signInWithPassword.mockResolvedValue({ error: null });
    getUser.mockResolvedValue({ data: { user: { id: "user-1" } } });
    roleQuery.eq.mockResolvedValue({ data: null, error: { message: "denied" } });

    vi.resetModules();
    const { signInAction } = await import("@/features/account/actions/sign-in-action");
    const result = await signInAction({
      email: "trainer@example.com",
      password: "haslo1234",
    });

    expect(result.ok).toBe(false);
    expect(signOut).toHaveBeenCalledTimes(1);
  });

  it("redirects trainers to /pulpit when roles include trainer", async () => {
    signInWithPassword.mockResolvedValue({ error: null });
    getUser.mockResolvedValue({ data: { user: { id: "user-1" } } });
    roleQuery.eq.mockResolvedValue({ data: [{ role: "trainer" }], error: null });

    vi.resetModules();
    const { signInAction } = await import("@/features/account/actions/sign-in-action");
    const result = await signInAction({
      email: "trainer@example.com",
      password: "haslo1234",
    });

    expect(result).toEqual({ ok: true, redirectTo: "/pulpit" });
    expect(signOut).not.toHaveBeenCalled();
  });

  it("redirects admins to /admin when roles include admin", async () => {
    signInWithPassword.mockResolvedValue({ error: null });
    getUser.mockResolvedValue({ data: { user: { id: "user-1" } } });
    roleQuery.eq.mockResolvedValue({ data: [{ role: "admin" }], error: null });

    vi.resetModules();
    const { signInAction } = await import("@/features/account/actions/sign-in-action");
    const result = await signInAction({
      email: "admin@example.com",
      password: "haslo1234",
    });

    expect(result).toEqual({ ok: true, redirectTo: "/admin" });
  });

  it("redirects dual-role accounts to /pulpit", async () => {
    signInWithPassword.mockResolvedValue({ error: null });
    getUser.mockResolvedValue({ data: { user: { id: "user-1" } } });
    roleQuery.eq.mockResolvedValue({
      data: [{ role: "trainer" }, { role: "admin" }],
      error: null,
    });

    vi.resetModules();
    const { signInAction } = await import("@/features/account/actions/sign-in-action");
    const result = await signInAction({
      email: "dual@example.com",
      password: "haslo1234",
    });

    expect(result).toEqual({ ok: true, redirectTo: "/pulpit" });
  });

  it("returns credential error without signing out when password grant fails", async () => {
    signInWithPassword.mockResolvedValue({ error: { message: "Invalid login credentials" } });

    const { signInAction } = await import("@/features/account/actions/sign-in-action");
    const result = await signInAction({
      email: "trainer@example.com",
      password: "wrong-pass",
    });

    expect(result.ok).toBe(false);
    expect(signOut).not.toHaveBeenCalled();
  });
});