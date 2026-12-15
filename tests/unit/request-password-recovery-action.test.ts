import { beforeEach, describe, expect, it, vi } from "vitest";

const resetPasswordForEmail = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => ({
    auth: { resetPasswordForEmail },
  })),
}));

describe("requestPasswordRecoveryAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns the recovery sentence on Auth error", async () => {
    resetPasswordForEmail.mockResolvedValue({ error: { message: "rate", code: "over" } });
    const { requestPasswordRecoveryAction } = await import(
      "@/features/account/actions/request-password-recovery-action"
    );
    const result = await requestPasswordRecoveryAction({ email: "trainer@example.com" });
    expect(result).toEqual({
      ok: true,
      message: "Jeśli konto istnieje, wysłaliśmy link do ustawienia hasła.",
    });
  });
});