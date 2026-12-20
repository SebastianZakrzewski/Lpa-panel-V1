import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const exchangeCodeForSession = vi.fn();
const getUser = vi.fn();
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

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => ({
    auth: { exchangeCodeForSession, getUser },
  })),
}));

/** Panel origin from resolveSiteUrl() — must differ from the Request URL origin (E01-REQ-51). */
const PANEL_SITE_URL = "http://127.0.0.1:3000";
const FOREIGN_REQUEST_ORIGIN = "http://127.0.0.1:3999";

describe("GET /auth/confirm", () => {
  const previous = process.env.NEXT_PUBLIC_SITE_URL;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
    exchangeCodeForSession.mockResolvedValue({ error: null });
    getUser.mockResolvedValue({
      data: { user: { id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa" } },
    });
  });

  afterEach(() => {
    if (previous === undefined) {
      delete process.env.NEXT_PUBLIC_SITE_URL;
    } else {
      process.env.NEXT_PUBLIC_SITE_URL = previous;
    }
  });

  it("redirects otp_expired to login with reason", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = PANEL_SITE_URL;
    const { GET } = await import("@/app/auth/confirm/route");
    const response = await GET(
      new Request(
        `${FOREIGN_REQUEST_ORIGIN}/auth/confirm?error_code=otp_expired`,
      ),
    );
    expect(response.status).toBeGreaterThanOrEqual(300);
    expect(response.status).toBeLessThan(400);
    expect(response.headers.get("location")).toBe(
      `${PANEL_SITE_URL}/login?reason=otp_expired`,
    );
    expect(new URL(response.headers.get("location")!).origin).toBe(PANEL_SITE_URL);
  });

  it("redirects successful code exchange to company on the panel origin (E01-REQ-51)", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = PANEL_SITE_URL;
    const { GET } = await import("@/app/auth/confirm/route");
    const response = await GET(
      new Request(`${FOREIGN_REQUEST_ORIGIN}/auth/confirm?code=exchange-code`),
    );
    expect(response.headers.get("location")).toBe(`${PANEL_SITE_URL}/company`);
    expect(new URL(response.headers.get("location")!).origin).toBe(PANEL_SITE_URL);
    expect(exchangeCodeForSession).toHaveBeenCalledWith("exchange-code");
  });

  it("redirects missing code to login on the panel origin (E01-REQ-51)", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = PANEL_SITE_URL;
    const { GET } = await import("@/app/auth/confirm/route");
    const response = await GET(new Request(`${FOREIGN_REQUEST_ORIGIN}/auth/confirm`));
    expect(response.status).toBeGreaterThanOrEqual(300);
    expect(response.status).toBeLessThan(400);
    const location = response.headers.get("location");
    expect(location).toBe(`${PANEL_SITE_URL}/login?reason=otp_expired`);
    expect(new URL(location!).origin).toBe(PANEL_SITE_URL);
    expect(exchangeCodeForSession).not.toHaveBeenCalled();
  });

  it("redirects recovery otp_expired to reset-password dead link", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = PANEL_SITE_URL;
    const { GET } = await import("@/app/auth/confirm/route");
    const response = await GET(
      new Request(
        `${FOREIGN_REQUEST_ORIGIN}/auth/confirm?error_code=otp_expired&flow=recovery`,
      ),
    );
    expect(response.headers.get("location")).toBe(
      `${PANEL_SITE_URL}/reset-password?reason=otp_expired`,
    );
  });

  it("redirects successful recovery exchange to reset-password", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = PANEL_SITE_URL;
    const { GET } = await import("@/app/auth/confirm/route");
    const response = await GET(
      new Request(
        `${FOREIGN_REQUEST_ORIGIN}/auth/confirm?code=recovery-code&flow=recovery`,
      ),
    );
    expect(response.headers.get("location")).toBe(`${PANEL_SITE_URL}/reset-password`);
    expect(scheduleAfterResponse).not.toHaveBeenCalled();
    expect(sendOnboardingEmailsOnce).not.toHaveBeenCalled();
  });

  it("skips onboarding on type=recovery even when code exchange succeeds", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = PANEL_SITE_URL;
    const { GET } = await import("@/app/auth/confirm/route");
    const response = await GET(
      new Request(
        `${FOREIGN_REQUEST_ORIGIN}/auth/confirm?code=recovery-code&type=recovery`,
      ),
    );
    expect(response.headers.get("location")).toBe(`${PANEL_SITE_URL}/reset-password`);
    expect(scheduleAfterResponse).not.toHaveBeenCalled();
    expect(sendOnboardingEmailsOnce).not.toHaveBeenCalled();
  });

  it("schedules onboarding after successful non-recovery confirm", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = PANEL_SITE_URL;
    const { GET } = await import("@/app/auth/confirm/route");
    const response = await GET(
      new Request(`${FOREIGN_REQUEST_ORIGIN}/auth/confirm?code=exchange-code`),
    );
    expect(response.headers.get("location")).toBe(`${PANEL_SITE_URL}/company`);
    expect(scheduleAfterResponse).toHaveBeenCalledTimes(1);
    await vi.waitFor(() => {
      expect(sendOnboardingEmailsOnce).toHaveBeenCalledWith(
        "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      );
    });
  });

  it("redirects to company when onboarding scheduling rejects", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = PANEL_SITE_URL;
    sendOnboardingEmailsOnce.mockRejectedValueOnce(new Error("mail down"));
    const { GET } = await import("@/app/auth/confirm/route");
    const response = await GET(
      new Request(`${FOREIGN_REQUEST_ORIGIN}/auth/confirm?code=exchange-code`),
    );
    expect(response.headers.get("location")).toBe(`${PANEL_SITE_URL}/company`);
    await vi.waitFor(() => {
      expect(sendOnboardingEmailsOnce).toHaveBeenCalled();
    });
  });

  it("redirects failed code exchange to login on the panel origin (E01-REQ-51)", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = PANEL_SITE_URL;
    exchangeCodeForSession.mockResolvedValue({
      error: { message: "invalid_grant" },
    });
    const { GET } = await import("@/app/auth/confirm/route");
    const response = await GET(
      new Request(`${FOREIGN_REQUEST_ORIGIN}/auth/confirm?code=bad-code`),
    );
    const location = response.headers.get("location");
    expect(location).toBe(`${PANEL_SITE_URL}/login?reason=otp_expired`);
    expect(new URL(location!).origin).toBe(PANEL_SITE_URL);
    expect(exchangeCodeForSession).toHaveBeenCalledWith("bad-code");
  });

  it("redirects failed recovery code exchange to reset-password dead link", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = PANEL_SITE_URL;
    exchangeCodeForSession.mockResolvedValue({
      error: { message: "invalid_grant" },
    });
    const { GET } = await import("@/app/auth/confirm/route");
    const response = await GET(
      new Request(
        `${FOREIGN_REQUEST_ORIGIN}/auth/confirm?code=bad-code&flow=recovery`,
      ),
    );
    expect(response.headers.get("location")).toBe(
      `${PANEL_SITE_URL}/reset-password?reason=otp_expired`,
    );
  });
});