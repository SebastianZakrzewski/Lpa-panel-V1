import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { OAUTH_RETURN_PATH_COOKIE } from "@/lib/auth/oauth-return-path-cookie";

const exchangeCodeForSession = vi.fn();
const signOut = vi.fn().mockResolvedValue({ error: null });
const getUser = vi.fn();
const rpc = vi.fn();
const roleQuery = {
  select: vi.fn().mockReturnThis(),
  eq: vi.fn(),
};

const cookiesGet = vi.fn();
const scheduleAfterResponse = vi.fn((fn: () => void | Promise<void>) => {
  void Promise.resolve(fn()).catch(() => {});
});
const sendOnboardingEmailsOnce = vi.fn().mockResolvedValue(undefined);

vi.mock("@/lib/server/schedule-after-response", () => ({
  scheduleAfterResponse: (fn: () => void | Promise<void>) => scheduleAfterResponse(fn),
}));

vi.mock("@/app/api/cron/notices/send-onboarding-emails-once", () => ({
  sendOnboardingEmailsOnce: (userId: string) => sendOnboardingEmailsOnce(userId),
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({
    get: cookiesGet,
  })),
}));

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => ({
    auth: { exchangeCodeForSession, signOut, getUser },
    from: vi.fn(() => roleQuery),
    rpc,
  })),
}));

const PANEL_SITE_URL = "http://127.0.0.1:3000";
const FOREIGN_REQUEST_ORIGIN = "http://127.0.0.1:3999";

function callbackUrl(search = ""): string {
  return `${FOREIGN_REQUEST_ORIGIN}/auth/callback${search}`;
}

function setCookieHeader(value: string): HeadersInit {
  return { Cookie: `${OAUTH_RETURN_PATH_COOKIE}=${encodeURIComponent(value)}` };
}

function expectClearsOAuthCookie(response: Response) {
  const setCookies = response.headers.getSetCookie?.() ?? [];
  const raw =
    setCookies.length > 0
      ? setCookies.join("; ")
      : (response.headers.get("set-cookie") ?? "");
  expect(raw).toContain(`${OAUTH_RETURN_PATH_COOKIE}=`);
  expect(raw.toLowerCase()).toMatch(/max-age=0/);
}

function expectLocalSignOut() {
  expect(signOut).toHaveBeenCalledTimes(1);
  expect(signOut).toHaveBeenCalledWith({ scope: "local" });
}

describe("GET /auth/callback", () => {
  const previous = process.env.NEXT_PUBLIC_SITE_URL;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
    roleQuery.select.mockReturnValue(roleQuery);
    cookiesGet.mockReturnValue(undefined);
    exchangeCodeForSession.mockResolvedValue({ error: null });
    rpc.mockResolvedValue({ data: "existing", error: null });
  });

  afterEach(() => {
    if (previous === undefined) {
      delete process.env.NEXT_PUBLIC_SITE_URL;
    } else {
      process.env.NEXT_PUBLIC_SITE_URL = previous;
    }
  });

  it("redirects access_denied to login with oauth_cancelled and clears cookie", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = PANEL_SITE_URL;
    const { GET } = await import("@/app/auth/callback/route");
    const response = await GET(new Request(callbackUrl("?error=access_denied")));
    expect(response.headers.get("location")).toBe(
      `${PANEL_SITE_URL}/login?reason=oauth_cancelled`,
    );
    expectClearsOAuthCookie(response);
    expect(signOut).not.toHaveBeenCalled();
  });

  it("redirects other oauth errors to login with oauth_failed and clears cookie", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = PANEL_SITE_URL;
    const { GET } = await import("@/app/auth/callback/route");
    const response = await GET(new Request(callbackUrl("?error=server_error")));
    expect(response.headers.get("location")).toBe(`${PANEL_SITE_URL}/login?reason=oauth_failed`);
    expectClearsOAuthCookie(response);
    expect(signOut).not.toHaveBeenCalled();
  });

  it("redirects missing code to login with oauth_failed", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = PANEL_SITE_URL;
    const { GET } = await import("@/app/auth/callback/route");
    const response = await GET(new Request(callbackUrl()));
    expect(response.headers.get("location")).toBe(`${PANEL_SITE_URL}/login?reason=oauth_failed`);
    expectClearsOAuthCookie(response);
    expect(exchangeCodeForSession).not.toHaveBeenCalled();
    expect(signOut).not.toHaveBeenCalled();
  });

  it("redirects when exchangeCodeForSession fails", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = PANEL_SITE_URL;
    exchangeCodeForSession.mockResolvedValue({ error: { message: "invalid_grant" } });
    const { GET } = await import("@/app/auth/callback/route");
    const response = await GET(new Request(callbackUrl("?code=bad")));
    expect(response.headers.get("location")).toBe(`${PANEL_SITE_URL}/login?reason=oauth_failed`);
    expect(signOut).not.toHaveBeenCalled();
    expectClearsOAuthCookie(response);
  });

  it("provisions a new Google user, redirects to company, and clears cookie", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = PANEL_SITE_URL;
    getUser.mockResolvedValue({
      data: {
        user: {
          id: "google-new",
          identities: [{ provider: "google" }],
        },
      },
    });
    roleQuery.eq
      .mockResolvedValueOnce({ data: [], error: null })
      .mockResolvedValueOnce({ data: [{ role: "trainer" }], error: null });
    rpc.mockResolvedValue({ data: "created", error: null });

    const { GET } = await import("@/app/auth/callback/route");
    const response = await GET(new Request(callbackUrl("?code=pkce-code")));
    expect(rpc).toHaveBeenCalledWith("provision_google_trainer");
    expect(response.headers.get("location")).toBe(`${PANEL_SITE_URL}/company`);
    expectClearsOAuthCookie(response);
    expect(signOut).not.toHaveBeenCalled();
  });

  it("signs out when provision leaves no roles (existing revoked trainer)", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = PANEL_SITE_URL;
    getUser.mockResolvedValue({
      data: {
        user: {
          id: "google-revoked",
          identities: [{ provider: "google" }],
        },
      },
    });
    roleQuery.eq
      .mockResolvedValueOnce({ data: [], error: null })
      .mockResolvedValueOnce({ data: [], error: null });
    rpc.mockResolvedValue({ data: "existing", error: null });

    const { GET } = await import("@/app/auth/callback/route");
    const response = await GET(new Request(callbackUrl("?code=pkce-code")));
    expect(response.headers.get("location")).toBe(`${PANEL_SITE_URL}/login?reason=no_access`);
    expectLocalSignOut();
    expectClearsOAuthCookie(response);
  });

  it("signs out when provision returns ineligible and roles stay empty", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = PANEL_SITE_URL;
    getUser.mockResolvedValue({
      data: {
        user: {
          id: "google-ineligible",
          identities: [{ provider: "google" }],
        },
      },
    });
    roleQuery.eq
      .mockResolvedValueOnce({ data: [], error: null })
      .mockResolvedValueOnce({ data: [], error: null });
    rpc.mockResolvedValue({ data: "ineligible", error: null });

    const { GET } = await import("@/app/auth/callback/route");
    const response = await GET(new Request(callbackUrl("?code=pkce-code")));
    expect(response.headers.get("location")).toBe(`${PANEL_SITE_URL}/login?reason=no_access`);
    expectLocalSignOut();
    expectClearsOAuthCookie(response);
  });

  it("does not provision a role-less non-Google user", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = PANEL_SITE_URL;
    getUser.mockResolvedValue({
      data: {
        user: {
          id: "email-only",
          identities: [{ provider: "email" }],
        },
      },
    });
    roleQuery.eq.mockResolvedValueOnce({ data: [], error: null });

    const { GET } = await import("@/app/auth/callback/route");
    const response = await GET(new Request(callbackUrl("?code=pkce-code")));
    expect(rpc).not.toHaveBeenCalled();
    expect(response.headers.get("location")).toBe(`${PANEL_SITE_URL}/login?reason=no_access`);
    expectLocalSignOut();
    expectClearsOAuthCookie(response);
  });

  it("returns a returning trainer to a safe returnPath cookie", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = PANEL_SITE_URL;
    getUser.mockResolvedValue({
      data: {
        user: { id: "trainer-1", identities: [{ provider: "google" }] },
      },
    });
    roleQuery.eq.mockResolvedValueOnce({ data: [{ role: "trainer" }], error: null });
    cookiesGet.mockReturnValue({ value: "/reports?year=2026" });

    const { GET } = await import("@/app/auth/callback/route");
    const response = await GET(
      new Request(callbackUrl("?code=pkce-code"), {
        headers: setCookieHeader("/reports?year=2026"),
      }),
    );
    expect(rpc).not.toHaveBeenCalled();
    expect(response.headers.get("location")).toBe(`${PANEL_SITE_URL}/reports?year=2026`);
    expectClearsOAuthCookie(response);
  });

  it.each([
    "https://evil.example.com",
    "//evil.example.com",
    "/admin/matrix",
    "/auth/callback",
    "/auth/confirm",
    "/api/cron/notices",
  ])(
    "falls back to /pulpit for unsafe returnPath cookie %s",
    async (unsafeReturnPath) => {
      process.env.NEXT_PUBLIC_SITE_URL = PANEL_SITE_URL;
      vi.resetModules();
      getUser.mockResolvedValue({
        data: {
          user: { id: "trainer-1", identities: [{ provider: "google" }] },
        },
      });
      roleQuery.eq.mockResolvedValue({ data: [{ role: "trainer" }], error: null });
      cookiesGet.mockReturnValue(undefined);

      const { GET } = await import("@/app/auth/callback/route");
      const response = await GET(
        new Request(callbackUrl("?code=pkce-code"), {
          headers: setCookieHeader(unsafeReturnPath),
        }),
      );
      expect(response.headers.get("location")).toBe(`${PANEL_SITE_URL}/pulpit`);
      expectClearsOAuthCookie(response);
    },
  );

  it("redirects admin-only users without cookie to /admin", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = PANEL_SITE_URL;
    getUser.mockResolvedValue({
      data: {
        user: { id: "admin-1", identities: [{ provider: "google" }] },
      },
    });
    roleQuery.eq.mockResolvedValueOnce({ data: [{ role: "admin" }], error: null });

    const { GET } = await import("@/app/auth/callback/route");
    const response = await GET(new Request(callbackUrl("?code=pkce-code")));
    expect(response.headers.get("location")).toBe(`${PANEL_SITE_URL}/admin`);
    expectClearsOAuthCookie(response);
  });

  it("redirects dual-role users without cookie to /pulpit", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = PANEL_SITE_URL;
    getUser.mockResolvedValue({
      data: {
        user: { id: "dual-1", identities: [{ provider: "google" }] },
      },
    });
    roleQuery.eq.mockResolvedValueOnce({
      data: [{ role: "trainer" }, { role: "admin" }],
      error: null,
    });

    const { GET } = await import("@/app/auth/callback/route");
    const response = await GET(new Request(callbackUrl("?code=pkce-code")));
    expect(response.headers.get("location")).toBe(`${PANEL_SITE_URL}/pulpit`);
    expectClearsOAuthCookie(response);
  });

  it("signs out when user_roles query fails", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = PANEL_SITE_URL;
    getUser.mockResolvedValue({
      data: {
        user: { id: "user-1", identities: [{ provider: "google" }] },
      },
    });
    roleQuery.eq.mockResolvedValueOnce({ data: null, error: { message: "denied" } });

    const { GET } = await import("@/app/auth/callback/route");
    const response = await GET(new Request(callbackUrl("?code=pkce-code")));
    expect(response.headers.get("location")).toBe(`${PANEL_SITE_URL}/login?reason=oauth_failed`);
    expectLocalSignOut();
    expectClearsOAuthCookie(response);
  });

  it("signs out when the post-provision role query fails", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = PANEL_SITE_URL;
    getUser.mockResolvedValue({
      data: {
        user: {
          id: "google-new",
          identities: [{ provider: "google" }],
        },
      },
    });
    roleQuery.eq
      .mockResolvedValueOnce({ data: [], error: null })
      .mockResolvedValueOnce({ data: null, error: { message: "denied" } });
    rpc.mockResolvedValue({ data: "created", error: null });

    const { GET } = await import("@/app/auth/callback/route");
    const response = await GET(new Request(callbackUrl("?code=pkce-code")));
    expect(response.headers.get("location")).toBe(`${PANEL_SITE_URL}/login?reason=oauth_failed`);
    expectLocalSignOut();
    expectClearsOAuthCookie(response);
  });

  it("signs out when provision RPC fails", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = PANEL_SITE_URL;
    getUser.mockResolvedValue({
      data: {
        user: {
          id: "google-new",
          identities: [{ provider: "google" }],
        },
      },
    });
    roleQuery.eq.mockResolvedValueOnce({ data: [], error: null });
    rpc.mockResolvedValue({ data: null, error: { message: "rpc failed" } });

    const { GET } = await import("@/app/auth/callback/route");
    const response = await GET(new Request(callbackUrl("?code=pkce-code")));
    expect(response.headers.get("location")).toBe(`${PANEL_SITE_URL}/login?reason=oauth_failed`);
    expectLocalSignOut();
    expectClearsOAuthCookie(response);
  });

  it("schedules onboarding after successful OAuth callback with roles", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = PANEL_SITE_URL;
    getUser.mockResolvedValue({
      data: {
        user: {
          id: "oauth-trainer",
          identities: [{ provider: "google" }],
        },
      },
    });
    roleQuery.eq.mockResolvedValueOnce({ data: [{ role: "trainer" }], error: null });

    const { GET } = await import("@/app/auth/callback/route");
    const response = await GET(new Request(callbackUrl("?code=pkce-code")));
    expect(response.status).toBeGreaterThanOrEqual(300);
    expect(scheduleAfterResponse).toHaveBeenCalledTimes(1);
    await vi.waitFor(() => {
      expect(sendOnboardingEmailsOnce).toHaveBeenCalledWith("oauth-trainer");
    });
  });

  it("redirects successfully when onboarding scheduling rejects", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = PANEL_SITE_URL;
    sendOnboardingEmailsOnce.mockRejectedValueOnce(new Error("mail down"));
    getUser.mockResolvedValue({
      data: {
        user: {
          id: "oauth-trainer-2",
          identities: [{ provider: "google" }],
        },
      },
    });
    roleQuery.eq.mockResolvedValueOnce({ data: [{ role: "trainer" }], error: null });

    const { GET } = await import("@/app/auth/callback/route");
    const response = await GET(new Request(callbackUrl("?code=pkce-code")));
    expect(response.status).toBeGreaterThanOrEqual(300);
    await vi.waitFor(() => {
      expect(sendOnboardingEmailsOnce).toHaveBeenCalledWith("oauth-trainer-2");
    });
  });
});