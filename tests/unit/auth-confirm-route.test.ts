import { afterEach, describe, expect, it } from "vitest";

import { GET } from "@/app/auth/confirm/route";

describe("GET /auth/confirm", () => {
  const previous = process.env.NEXT_PUBLIC_SITE_URL;

  afterEach(() => {
    if (previous === undefined) {
      delete process.env.NEXT_PUBLIC_SITE_URL;
    } else {
      process.env.NEXT_PUBLIC_SITE_URL = previous;
    }
  });

  it("redirects otp_expired to login with reason", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = "http://127.0.0.1:3000";
    const response = await GET(
      new Request("http://127.0.0.1:3000/auth/confirm?error_code=otp_expired"),
    );
    expect(response.status).toBeGreaterThanOrEqual(300);
    expect(response.status).toBeLessThan(400);
    expect(response.headers.get("location")).toBe(
      "http://127.0.0.1:3000/login?reason=otp_expired",
    );
  });
});