import { beforeEach, describe, expect, it, vi } from "vitest";

const signOut = vi.fn().mockResolvedValue({ error: null });

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => ({
    auth: { signOut },
  })),
}));

describe("POST /auth/sign-out", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
  });

  it("redirects same-origin form POST with 303", async () => {
    const { POST } = await import("@/app/auth/sign-out/route");
    const request = new Request("http://127.0.0.1:3000/auth/sign-out", {
      method: "POST",
      headers: {
        Origin: "http://127.0.0.1:3000",
        "Sec-Fetch-Site": "same-origin",
      },
    });
    const response = await POST(request);
    expect(response.status).toBe(303);
    expect(new URL(response.headers.get("location")!).pathname).toBe("/login");
    expect(signOut).toHaveBeenCalledTimes(1);
  });

  it("rejects cross-site POST with 403", async () => {
    const { POST } = await import("@/app/auth/sign-out/route");
    const request = new Request("http://127.0.0.1:3000/auth/sign-out", {
      method: "POST",
      headers: {
        Origin: "https://evil.example",
        "Sec-Fetch-Site": "cross-site",
      },
    });
    const response = await POST(request);
    expect(response.status).toBe(403);
    expect(signOut).not.toHaveBeenCalled();
  });
});