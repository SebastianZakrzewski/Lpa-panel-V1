import { beforeEach, describe, expect, it, vi } from "vitest";

const getUser = vi.fn();
const signUp = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => ({
    auth: { getUser, signUp },
  })),
}));

describe("signupAction Auth options", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
    process.env.NEXT_PUBLIC_TURNSTILE_DISABLED = "false";
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = "1x00000000000000000000AA";
    getUser.mockResolvedValue({ data: { user: null } });
    signUp.mockResolvedValue({ data: { user: { identities: [{ id: "1" }] } }, error: null });
  });

  it("passes captchaToken and signup_source in signUp options when Turnstile is on", async () => {
    const { signupAction } = await import("@/features/account/actions/signup-action");
    await signupAction({
      email: "trainer@example.com",
      password: "haslo1234",
      captchaToken: "turnstile-token",
    });

    expect(signUp).toHaveBeenCalledWith(
      expect.objectContaining({
        email: "trainer@example.com",
        password: "haslo1234",
        options: expect.objectContaining({
          captchaToken: "turnstile-token",
          data: expect.objectContaining({ signup_source: "lpa_panel", app: "lpa" }),
        }),
      }),
    );
  });
});