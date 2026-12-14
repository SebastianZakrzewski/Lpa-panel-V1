import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const exchangeCodeForSession = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => ({
    auth: { exchangeCodeForSession },
  })),
}));

describe("GET /auth/confirm", () => {
  const previous = process.env.NEXT_PUBLIC_SITE_URL;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
    exchangeCodeForSession.mockResolvedValue({ error: null });
  });

  afterEach(() => {
    if (previous === undefined) {
      delete process.env.NEXT_PUBLIC_SITE_URL;
    } else {
      process.env.NEXT_PUBLIC_SITE_URL = previous;
    }
  });

  it("redirects otp_expired to login with reason", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = "http://127.0.0.1:3000";
    const { GET } = await import("@/app/auth/confirm/route");
    const response = await GET(
      new Request("http://127.0.0.1:3000/auth/confirm?error_code=otp_expired"),
    );
    expect(response.status).toBeGreaterThanOrEqual(300);
    expect(response.status).toBeLessThan(400);
    expect(response.headers.get("location")).toBe(
      "http://127.0.0.1:3000/login?reason=otp_expired",
    );
  });

  it("redirects successful code exchange to company on the panel origin (E01-REQ-51)", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = "http://127.0.0.1:3000";
    const { GET } = await import("@/app/auth/confirm/route");
    const response = await GET(
      new Request("http://127.0.0.1:3000/auth/confirm?code=exchange-code"),
    );
    expect(response.headers.get("location")).toBe("http://127.0.0.1:3000/company");
    expect(exchangeCodeForSession).toHaveBeenCalledWith("exchange-code");
  });

  it("redirects missing code to login on the panel origin (E01-REQ-51)", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = "http://127.0.0.1:3000";
    const { GET } = await import("@/app/auth/confirm/route");
    const response = await GET(new Request("http://127.0.0.1:3000/auth/confirm"));
    expect(response.status).toBeGreaterThanOrEqual(300);
    expect(response.status).toBeLessThan(400);
    const location = response.headers.get("location");
    expect(location).toBe("http://127.0.0.1:3000/login?reason=otp_expired");
    expect(new URL(location!).origin).toBe("http://127.0.0.1:3000");
    expect(exchangeCodeForSession).not.toHaveBeenCalled();
  });

  it("redirects failed code exchange to login on the panel origin (E01-REQ-51)", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = "http://127.0.0.1:3000";
    exchangeCodeForSession.mockResolvedValue({
      error: { message: "invalid_grant" },
    });
    const { GET } = await import("@/app/auth/confirm/route");
    const response = await GET(
      new Request("http://127.0.0.1:3000/auth/confirm?code=bad-code"),
    );
    const location = response.headers.get("location");
    expect(location).toBe("http://127.0.0.1:3000/login?reason=otp_expired");
    expect(new URL(location!).origin).toBe("http://127.0.0.1:3000");
    expect(exchangeCodeForSession).toHaveBeenCalledWith("bad-code");
  });
});