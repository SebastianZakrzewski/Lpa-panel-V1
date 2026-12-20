import { describe, expect, it } from "vitest";

import { formatCronPassLog } from "@/app/api/cron/notices/run-reminder-pass";

describe("cron pass log (E05-REQ-50, E05-REQ-51)", () => {
  it("records counts and month without an email address", () => {
    const line = formatCronPassLog({
      month: "2026-02-01",
      orphanDeleted: 2,
      orphanScanned: 9,
      mailAttempted: 3,
      mailAccepted: 1,
      adminSummaryAttempted: 0,
      adminSummaryAccepted: 0,
      adminSummarySkipped: 0,
      adminSummaryFailed: 0,
    });
    expect(line).toContain('"job":"reminder-cron"');
    expect(line).toContain('"month":"2026-02-01"');
    expect(line).not.toContain("@");
  });
});