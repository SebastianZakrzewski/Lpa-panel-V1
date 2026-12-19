import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const getClaims = vi.fn();
const roleQuery = {
  select: vi.fn().mockReturnThis(),
  eq: vi.fn(),
};

vi.mock("@/lib/supabase/middleware-client", () => ({
  createMiddlewareSupabaseClient: vi.fn(() => ({
    auth: { getClaims },
    from: vi.fn(() => roleQuery),
  })),
}));

describe("proxy signed-in auth bounce", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
    roleQuery.select.mockReturnValue(roleQuery);
    roleQuery.eq.mockResolvedValue({ data: [{ role: "trainer" }], error: null });
    getClaims.mockResolvedValue({
      data: { claims: { sub: "user-1" } },
      error: null,
    });
  });

  it("redirects protected routes when claims are missing sub", async () => {
    getClaims.mockResolvedValue({ data: { claims: {} }, error: null });
    const { proxy } = await import("@/proxy");
    const response = await proxy(new NextRequest("http://127.0.0.1:3000/reports"));
    expect(new URL(response.headers.get("location")!).pathname).toBe("/login");
  });

  it("redirects protected routes when getClaims returns an error", async () => {
    getClaims.mockResolvedValue({
      data: null,
      error: { message: "invalid jwt" },
    });
    const { proxy } = await import("@/proxy");
    const response = await proxy(new NextRequest("http://127.0.0.1:3000/reports"));
    expect(new URL(response.headers.get("location")!).pathname).toBe("/login");
  });

  it("redirects signed-in users away from /login", async () => {
    const { proxy } = await import("@/proxy");
    const response = await proxy(new NextRequest("http://127.0.0.1:3000/login"));
    expect(response.status).toBeGreaterThanOrEqual(300);
    expect(response.status).toBeLessThan(400);
    expect(new URL(response.headers.get("location")!).pathname).toBe("/pulpit");
  });

  it("allows signed-in users to open /reset-password (recovery session)", async () => {
    const { proxy } = await import("@/proxy");
    const response = await proxy(
      new NextRequest("http://127.0.0.1:3000/reset-password"),
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
  });

  it("redirects anonymous users away from /admin", async () => {
    getClaims.mockResolvedValue({ data: null, error: null });
    const { proxy } = await import("@/proxy");
    const response = await proxy(new NextRequest("http://127.0.0.1:3000/admin"));
    expect(new URL(response.headers.get("location")!).pathname).toBe("/login");
  });

  it("redirects anonymous users away from /settlements", async () => {
    getClaims.mockResolvedValue({ data: null, error: null });
    const { proxy } = await import("@/proxy");
    const response = await proxy(new NextRequest("http://127.0.0.1:3000/settlements"));
    expect(new URL(response.headers.get("location")!).pathname).toBe("/login");
  });
});