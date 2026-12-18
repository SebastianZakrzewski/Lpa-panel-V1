/**
 * @vitest-environment jsdom
 */
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  OAUTH_RETURN_PATH_COOKIE,
} from "@/lib/auth/oauth-return-path-cookie";

const signInWithOAuth = vi.fn();

vi.mock("@/lib/supabase/client", () => ({
  createUserSupabaseClient: () => ({
    auth: { signInWithOAuth },
  }),
}));

function readCookie(name: string): string | undefined {
  const prefix = `${name}=`;
  for (const part of document.cookie.split(";")) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      return trimmed.slice(prefix.length);
    }
    if (trimmed === `${name}=`) {
      return "";
    }
  }
  return undefined;
}

describe("GoogleOAuthButton", () => {
  const origin = "http://localhost:3000";

  beforeEach(() => {
    cleanup();
    vi.clearAllMocks();
    document.cookie = "";
    signInWithOAuth.mockResolvedValue({ error: null });
  });

  afterEach(() => {
    cleanup();
    document.cookie = "";
  });

  async function importButton() {
    const mod = await import("@/components/ui/google-oauth-button");
    return mod.GoogleOAuthButton;
  }

  it("calls signInWithOAuth with google provider and /auth/callback redirectTo", async () => {
    const GoogleOAuthButton = await importButton();
    const user = userEvent.setup();
    render(<GoogleOAuthButton label="Kontynuuj z Google" returnPath="/reports" />);

    await user.click(screen.getByRole("button", { name: "Kontynuuj z Google" }));

    await waitFor(() => {
      expect(signInWithOAuth).toHaveBeenCalledWith({
        provider: "google",
        options: { redirectTo: `${origin}/auth/callback` },
      });
    });
  });

  it("sets lpa_oauth_return_path cookie for a safe relative returnPath", async () => {
    const GoogleOAuthButton = await importButton();
    const user = userEvent.setup();
    render(<GoogleOAuthButton label="Kontynuuj z Google" returnPath="/reports" />);

    await user.click(screen.getByRole("button", { name: "Kontynuuj z Google" }));

    await waitFor(() => {
      expect(signInWithOAuth).toHaveBeenCalled();
    });
    expect(decodeURIComponent(readCookie(OAUTH_RETURN_PATH_COOKIE) ?? "")).toBe("/reports");
  });

  it("clears the return-path cookie when returnPath is absent", async () => {
    document.cookie = `${OAUTH_RETURN_PATH_COOKIE}=%2Fold; path=/`;
    const GoogleOAuthButton = await importButton();
    const user = userEvent.setup();
    render(<GoogleOAuthButton label="Kontynuuj z Google" />);

    await user.click(screen.getByRole("button", { name: "Kontynuuj z Google" }));

    await waitFor(() => {
      expect(signInWithOAuth).toHaveBeenCalled();
    });
    const value = readCookie(OAUTH_RETURN_PATH_COOKIE);
    expect(value === undefined || value === "").toBe(true);
  });

  it("does not set cookie for unsafe returnPath values", async () => {
    const GoogleOAuthButton = await importButton();
    const user = userEvent.setup();
    const unsafePaths = ["https://evil.example.com", "//evil.example.com"];

    for (const unsafe of unsafePaths) {
      document.cookie = "";
      const { unmount } = render(
        <GoogleOAuthButton label="Kontynuuj z Google" returnPath={unsafe} />,
      );
      await user.click(screen.getByRole("button", { name: "Kontynuuj z Google" }));
      await waitFor(() => {
        expect(signInWithOAuth).toHaveBeenCalled();
      });
      const value = readCookie(OAUTH_RETURN_PATH_COOKIE);
      expect(value === undefined || value === "").toBe(true);
      unmount();
      signInWithOAuth.mockClear();
    }
  });

  it("disables the button while OAuth is pending", async () => {
    signInWithOAuth.mockImplementation(() => new Promise(() => {}));
    const GoogleOAuthButton = await importButton();
    const user = userEvent.setup();
    render(<GoogleOAuthButton label="Kontynuuj z Google" />);

    const button = screen.getByRole("button", { name: "Kontynuuj z Google" });
    await user.click(button);
    await waitFor(() => {
      expect(button.hasAttribute("disabled")).toBe(true);
    });
    expect(button.getAttribute("aria-busy")).toBe("true");
  });

  it("on oauth error clears cookie, shows alert, and re-enables", async () => {
    document.cookie = `${OAUTH_RETURN_PATH_COOKIE}=%2Freports; path=/`;
    signInWithOAuth.mockResolvedValue({
      error: { message: "provider down" },
    });
    const GoogleOAuthButton = await importButton();
    const user = userEvent.setup();
    render(<GoogleOAuthButton label="Kontynuuj z Google" returnPath="/reports" />);

    const button = screen.getByRole("button", { name: "Kontynuuj z Google" });
    await user.click(button);

    await waitFor(() => {
      expect(screen.getByRole("alert").textContent).toBe(
        "Nie udało się przejść do logowania Google.",
      );
    });
    expect(button.hasAttribute("disabled")).toBe(false);
    const value = readCookie(OAUTH_RETURN_PATH_COOKIE);
    expect(value === undefined || value === "").toBe(true);
  });

  it("on thrown error clears cookie, shows alert, and re-enables", async () => {
    document.cookie = `${OAUTH_RETURN_PATH_COOKIE}=%2Freports; path=/`;
    signInWithOAuth.mockRejectedValue(new Error("network"));
    const GoogleOAuthButton = await importButton();
    const user = userEvent.setup();
    render(<GoogleOAuthButton label="Kontynuuj z Google" returnPath="/reports" />);

    const button = screen.getByRole("button", { name: "Kontynuuj z Google" });
    await user.click(button);

    await waitFor(() => {
      expect(screen.getByRole("alert").textContent).toBe(
        "Nie udało się przejść do logowania Google.",
      );
    });
    expect(button.hasAttribute("disabled")).toBe(false);
    const value = readCookie(OAUTH_RETURN_PATH_COOKIE);
    expect(value === undefined || value === "").toBe(true);
  });
});

describe("google oauth cookie helpers", () => {
  beforeEach(() => {
    document.cookie = "";
  });

  afterEach(() => {
    document.cookie = "";
  });

  it("buildGoogleOAuthCallbackRedirectTo uses origin and /auth/callback", async () => {
    const { buildGoogleOAuthCallbackRedirectTo } = await import(
      "@/components/ui/google-oauth-button"
    );
    expect(buildGoogleOAuthCallbackRedirectTo("http://127.0.0.1:3000")).toBe(
      "http://127.0.0.1:3000/auth/callback",
    );
  });
});