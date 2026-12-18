/**
 * @vitest-environment jsdom
 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const replace = vi.fn();
let mockReason: string | null = null;
let mockReturnPath: string | null = null;

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
  useSearchParams: () => ({
    get: (key: string) => {
      if (key === "reason") {
        return mockReason;
      }
      if (key === "returnPath") {
        return mockReturnPath;
      }
      return null;
    },
  }),
}));

vi.mock("@/features/account/actions/sign-in-action", () => ({
  signInAction: vi.fn(),
}));

vi.mock("@/features/account/actions/resend-confirmation-action", () => ({
  resendConfirmationAction: vi.fn(),
}));

vi.mock("@/components/ui/auth-view", () => ({
  useAuthViewSwitch: () => vi.fn(),
}));

vi.mock("@/components/ui/google-oauth-button", () => ({
  GoogleOAuthButton: () => <button type="button">Kontynuuj z Google</button>,
}));

describe("LoginPage OAuth reason banners", () => {
  beforeEach(() => {
    cleanup();
    vi.clearAllMocks();
    mockReason = null;
    mockReturnPath = null;
  });

  afterEach(() => {
    cleanup();
  });

  async function renderLogin() {
    const { LoginPage } = await import("@/components/ui/login-page");
    return render(<LoginPage />);
  }

  it("shows oauth_cancelled alert", async () => {
    mockReason = "oauth_cancelled";
    await renderLogin();
    expect(screen.getByRole("alert").textContent).toBe(
      "Logowanie przez Google zostało przerwane.",
    );
  });

  it("shows oauth_failed alert", async () => {
    mockReason = "oauth_failed";
    await renderLogin();
    expect(screen.getByRole("alert").textContent).toBe(
      "Nie udało się zalogować przez Google. Spróbuj ponownie.",
    );
  });

  it("shows no_access alert", async () => {
    mockReason = "no_access";
    await renderLogin();
    expect(screen.getByRole("alert").textContent).toBe(
      "To konto nie ma dostępu do panelu. Skontaktuj się z administratorem.",
    );
  });

  it("shows otp_expired status copy without oauth alert", async () => {
    mockReason = "otp_expired";
    await renderLogin();
    expect(screen.getByRole("status").textContent).toBe("Ten link nie działa.");
    expect(screen.queryByRole("alert")).toBeNull();
  });
});