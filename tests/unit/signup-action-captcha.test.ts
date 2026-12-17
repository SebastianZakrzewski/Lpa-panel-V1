import { beforeEach, describe, expect, it, vi } from "vitest";

const getUser = vi.fn();
const signUp = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => ({
    auth: { getUser, signUp },
  })),
}));

describe("signupAction captcha failures", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
    process.env.NEXT_PUBLIC_TURNSTILE_DISABLED = "false";
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = "1x00000000000000000000AA";
    getUser.mockResolvedValue({ data: { user: null } });
  });

  it("returns the Turnstile failure sentence and does not treat captcha errors as success", async () => {
    signUp.mockResolvedValue({
      data: { user: null },
      error: { message: "Captcha verification failed" },
    });

    const { signupAction } = await import("@/features/account/actions/signup-action");
    const result = await signupAction({
      email: "trainer@example.com",
      password: "haslo1234",
      captchaToken: "bad-token",
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.fieldErrors?.captcha).toBe("Potwierdź, że nie jesteś automatem.");
      expect(result.formError).toBeUndefined();
    }
  });
});