import { beforeEach, describe, expect, it, vi } from "vitest";

const getUser = vi.fn();
const signUp = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => ({
    auth: { getUser, signUp },
  })),
}));

describe("signupAction session guard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
  });

  it("refuses signup when a session already exists", async () => {
    process.env.NEXT_PUBLIC_TURNSTILE_DISABLED = "true";
    getUser.mockResolvedValue({ data: { user: { id: "existing" } } });

    const { signupAction } = await import("@/features/account/actions/signup-action");
    const result = await signupAction({
      email: "trainer@example.com",
      password: "haslo1234",
      captchaToken: "local-bypass",
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.formError).toBe("Nie udało się wysłać linku.");
    }
    expect(signUp).not.toHaveBeenCalled();
  });
});