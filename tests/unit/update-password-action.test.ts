import { beforeEach, describe, expect, it, vi } from "vitest";

const updateUser = vi.fn();
const signOut = vi.fn().mockResolvedValue({ error: null });
const getUser = vi.fn();
const roleQuery = {
  select: vi.fn().mockReturnThis(),
  eq: vi.fn(),
};

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => ({
    auth: { updateUser, getUser, signOut },
    from: vi.fn(() => roleQuery),
  })),
}));

describe("updatePasswordAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    roleQuery.select.mockReturnValue(roleQuery);
    getUser.mockResolvedValue({ data: { user: { id: "user-1" } } });
    updateUser.mockResolvedValue({ error: null });
    roleQuery.eq.mockResolvedValue({ data: [{ role: "trainer" }], error: null });
  });

  it("rejects mismatched passwords", async () => {
    const { updatePasswordAction } = await import(
      "@/features/account/actions/update-password-action"
    );
    const result = await updatePasswordAction({
      password: "haslo1234",
      passwordConfirm: "inne1234",
    });
    expect(result.ok).toBe(false);
    expect(result).toMatchObject({
      fieldErrors: { passwordConfirm: "Hasła są różne." },
    });
    expect(updateUser).not.toHaveBeenCalled();
  });

  it("redirects to role home after save", async () => {
    const { updatePasswordAction } = await import(
      "@/features/account/actions/update-password-action"
    );
    const result = await updatePasswordAction({
      password: "haslo1234",
      passwordConfirm: "haslo1234",
    });
    expect(result).toEqual({ ok: true, redirectTo: "/months" });
  });
});