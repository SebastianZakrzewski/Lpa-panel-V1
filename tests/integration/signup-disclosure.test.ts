import { beforeEach, describe, expect, it, vi } from "vitest";

const getUser = vi.fn();
const signUp = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => ({
    auth: { getUser, signUp },
  })),
}));

describe("integration / signup non-disclosure via signupAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
    process.env.NEXT_PUBLIC_TURNSTILE_DISABLED = "true";
    getUser.mockResolvedValue({ data: { user: null } });
  });

  it("returns check-mail through signupAction without a taken-address sentence", async () => {
    signUp.mockResolvedValue({
      data: { user: null },
      error: { message: "User already registered" },
    });

    const { signupAction } = await import("@/features/account/actions/signup-action");
    const result = await signupAction({
      email: "trainer@example.com",
      password: "haslo1234",
      captchaToken: "local-bypass",
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.view).toBe("check-mail");
    }
    const serialized = JSON.stringify(result);
    expect(serialized).not.toMatch(/zajęt|już istnieje|already registered/i);
  });
});