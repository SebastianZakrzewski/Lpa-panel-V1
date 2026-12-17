import { afterEach, describe, expect, it, vi } from "vitest";

import {
  isReminderCronEnabled,
  verifyCronSecret,
} from "@/app/api/cron/notices/cron-auth";

describe("cron-auth (E05-REQ-02, E05-REQ-03, E05-REQ-52, E05-REQ-53)", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("is enabled only on Vercel production outside CI", () => {
    vi.stubEnv("CI", "true");
    vi.stubEnv("VERCEL_ENV", "production");
    expect(isReminderCronEnabled()).toBe(false);

    vi.stubEnv("CI", "");
    vi.stubEnv("VERCEL_ENV", "production");
    expect(isReminderCronEnabled()).toBe(true);

    vi.stubEnv("VERCEL_ENV", "preview");
    expect(isReminderCronEnabled()).toBe(false);

    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", undefined);
    expect(isReminderCronEnabled()).toBe(false);
  });

  it("uses timingSafeEqual and rejects length mismatch", () => {
    vi.stubEnv("CRON_SECRET", "sekret-rotacji");
    expect(verifyCronSecret("sekret-rotacji")).toBe(true);
    expect(verifyCronSecret("sekret-rotacji-x")).toBe(false);
    expect(verifyCronSecret("sekret")).toBe(false);
    expect(verifyCronSecret(null)).toBe(false);
  });
});