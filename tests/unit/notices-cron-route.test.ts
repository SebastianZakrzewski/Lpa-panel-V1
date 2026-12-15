import { afterEach, describe, expect, it, vi } from "vitest";

import { GET } from "@/app/api/cron/notices/route";

describe("notices cron route (E05-REQ-02, E05-REQ-03)", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("returns 404 outside production and 401 without secret", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    const preview = await GET(new Request("http://localhost/api/cron/notices"));
    expect(preview.status).toBe(404);

    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("CI", "");
    vi.stubEnv("CRON_SECRET", "cron-test-secret");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://panel.example.com");

    const unauthorized = await GET(new Request("http://localhost/api/cron/notices"));
    expect(unauthorized.status).toBe(401);
  });
});