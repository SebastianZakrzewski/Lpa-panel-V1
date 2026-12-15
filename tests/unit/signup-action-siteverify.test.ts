import { beforeEach, describe, expect, it, vi } from "vitest";

const getUser = vi.fn();
const signUp = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => ({
    auth: { getUser, signUp },
  })),
}));

describe("signupAction AD-34", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
    process.env.NEXT_PUBLIC_TURNSTILE_DISABLED = "true";
    getUser.mockResolvedValue({ data: { user: null } });
    signUp.mockResolvedValue({ data: { user: { identities: [{ id: "1" }] } }, error: null });
  });

  it("does not call Cloudflare siteverify (E01-REQ-05)", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const { signupAction } = await import("@/features/account/actions/signup-action");
    await signupAction({
      email: "trainer@example.com",
      password: "haslo1234",
      captchaToken: "local-bypass",
    });

    const calledSiteverify = fetchSpy.mock.calls.some((call) =>
      String(call[0]).toLowerCase().includes("siteverify"),
    );
    expect(calledSiteverify).toBe(false);
    fetchSpy.mockRestore();
  });
});