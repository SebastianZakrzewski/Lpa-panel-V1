import { execSync } from "node:child_process";

import { describe, expect, it } from "vitest";

describe("E05-REQ-54 service import boundary", () => {
  it("allows the service client only under app/api/cron/notices", () => {
    const hits = execSync(
      `git grep -l '@/lib/supabase/service' -- 'app' 'features' 'lib' || true`,
      { encoding: "utf8" },
    )
      .trim()
      .split("\n")
      .filter(Boolean);
    expect(hits.sort()).toEqual(
      [
        "app/api/cron/notices/route.ts",
        "app/api/cron/notices/send-report-submitted-mail.ts",
        "app/api/cron/notices/send-onboarding-emails-once.ts",
      ].sort(),
    );
  });
});