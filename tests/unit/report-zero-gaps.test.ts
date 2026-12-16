import { describe, expect, it } from "vitest";

import { buildSubmitGaps, canSubmitReport } from "@/features/report/domain/workshop-report";

describe("unit / zero report gaps (E03-REQ-120..125, AD-55)", () => {
  it("requires zero choice or a workshop before submit", () => {
    const gaps = buildSubmitGaps({
      workshops: [],
      hasZeroChoice: false,
      hasAnyWorkshop: false,
    });
    expect(gaps).toHaveLength(1);
    expect(canSubmitReport(gaps)).toBe(false);
  });

  it("enables submit when kind is zero and list is empty", () => {
    const gaps = buildSubmitGaps({
      workshops: [],
      hasZeroChoice: true,
      hasAnyWorkshop: false,
    });
    expect(gaps.filter((g) => g.kind === "declaration")).toHaveLength(1);
    expect(canSubmitReport(gaps)).toBe(true);
  });
});