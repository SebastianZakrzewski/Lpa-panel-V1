import { describe, expect, it } from "vitest";

import { shouldShowCompanyReminder } from "@/features/report/domain/company-reminder";

describe("unit / shouldShowCompanyReminder (E03-REQ-10)", () => {
  it("shows reminder for invoice trainer without company name", () => {
    expect(
      shouldShowCompanyReminder({
        settlementKind: "invoice",
        companyName: "  ",
      }),
    ).toBe(true);
  });

  it("hides reminder for contract trainer without company name", () => {
    expect(
      shouldShowCompanyReminder({
        settlementKind: "contract",
        companyName: null,
      }),
    ).toBe(false);
  });

  it("hides reminder when invoice trainer has a company name", () => {
    expect(
      shouldShowCompanyReminder({
        settlementKind: "invoice",
        companyName: "Firma przykładowa A",
      }),
    ).toBe(false);
  });
});