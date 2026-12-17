import { beforeEach, describe, expect, it, vi } from "vitest";

const getUser = vi.fn();
const signUp = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => ({
    auth: { getUser, signUp },
  })),
}));

describe("signupAction non-disclosure", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
    process.env.NEXT_PUBLIC_TURNSTILE_DISABLED = "true";
    getUser.mockResolvedValue({ data: { user: null } });
  });

  it("returns check-mail for an already-registered Auth error without exposing the address", async () => {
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
      expect(result.email).toBe("trainer@example.com");
    }
    if (!result.ok || "formError" in result) {
      expect(String((result as { formError?: string }).formError ?? "")).not.toMatch(/already|zajęt/i);
    }
  });
});