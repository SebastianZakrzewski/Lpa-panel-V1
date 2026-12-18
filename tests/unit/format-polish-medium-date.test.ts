import { describe, expect, it } from "vitest";

import { formatPolishMediumDate } from "@/lib/dates/warsaw";

describe("formatPolishMediumDate", () => {
  it("formats using Europe/Warsaw regardless of host timezone", () => {
    const prev = process.env.TZ;
    process.env.TZ = "UTC";
    try {
      const utc = formatPolishMediumDate("2026-01-15T23:30:00.000Z");
      process.env.TZ = "America/Los_Angeles";
      const pacific = formatPolishMediumDate("2026-01-15T23:30:00.000Z");
      expect(utc).toBe(pacific);
      expect(utc).toMatch(/16\s+sty\s+2026/);
    } finally {
      if (prev === undefined) {
        delete process.env.TZ;
      } else {
        process.env.TZ = prev;
      }
    }
  });
});