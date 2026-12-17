import { describe, expect, it } from "vitest";

import {
  emptyWorkshopDraft,
  reportMonthDateRange,
} from "@/features/report/components/workshop-v2-form";

describe("report month date range", () => {
  it("uses the first and last day of the selected month", () => {
    expect(reportMonthDateRange("2026-05-01")).toEqual({
      start: "2026-05-01",
      end: "2026-05-31",
    });
    expect(reportMonthDateRange("2026-02")).toEqual({
      start: "2026-02-01",
      end: "2026-02-28",
    });
  });

  it("prefills a new workshop with that month", () => {
    const draft = emptyWorkshopDraft("facility-1", "2026-05-01");
    expect(draft.deliveryDate).toBe("2026-05-01");
    expect(draft.deliveryEndDate).toBe("2026-05-31");
  });
});