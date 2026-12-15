import { afterEach, describe, expect, it, vi } from "vitest";

import { GET } from "@/app/api/cron/notices/route";

const runReminderPass = vi.fn();

vi.mock("@/app/api/cron/notices/run-reminder-pass", () => ({
  runReminderPass: (...args: unknown[]) => runReminderPass(...args),
  resolveTechnicalEmailsFromEnv: () => new Set<string>(),
}));

vi.mock("@/lib/supabase/service", () => ({
  createServiceSupabaseClient: vi.fn(() => ({})),
}));

describe("notices cron route (E05-REQ-02, E05-REQ-03)", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    runReminderPass.mockReset();
  });

  it("returns 500 in production when RESEND_API_KEY is missing (E05-REQ-22)", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("CI", "");
    vi.stubEnv("CRON_SECRET", "cron-test-secret");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://panel.example.com");
    vi.stubEnv("RESEND_API_KEY", "");

    const response = await GET(
      new Request("http://localhost/api/cron/notices", {
        headers: { authorization: "Bearer cron-test-secret" },
      }),
    );
    expect(response.status).toBe(500);
    expect(runReminderPass).not.toHaveBeenCalled();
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