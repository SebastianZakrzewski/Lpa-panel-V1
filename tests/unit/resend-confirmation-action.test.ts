import { describe, expect, it, vi } from "vitest";

const getUser = vi.fn();
const resend = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => ({
    auth: {
      getUser,
      resend,
    },
  })),
}));

describe("resendConfirmationAction", () => {
  it("returns check-mail when a session is already present", async () => {
    getUser.mockResolvedValue({ data: { user: { id: "u1" } } });
    vi.resetModules();
    const { resendConfirmationAction } = await import(
      "@/features/account/actions/resend-confirmation-action"
    );
    const result = await resendConfirmationAction("trainer@example.com");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.view).toBe("check-mail");
    }
    expect(resend).not.toHaveBeenCalled();
  });

  it("returns the resend error sentence when Auth resend fails", async () => {
    getUser.mockResolvedValue({ data: { user: null } });
    resend.mockResolvedValue({ error: { message: "rate limited" } });
    vi.resetModules();
    const { resendConfirmationAction } = await import(
      "@/features/account/actions/resend-confirmation-action"
    );
    const result = await resendConfirmationAction("trainer@example.com");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.formError).toBe("Nie udało się wysłać linku.");
    }
  });

  it("rejects non-string input before trimming", async () => {
    vi.resetModules();
    const { resendConfirmationAction } = await import(
      "@/features/account/actions/resend-confirmation-action"
    );
    const result = await resendConfirmationAction({ email: "trainer@example.com" });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.formError).toBe("Nie udało się wysłać linku.");
    }
  });
});