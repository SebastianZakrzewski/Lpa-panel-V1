import { describe, expect, it } from "vitest";

import { validateCompanyProfileInput } from "@/features/account/domain/company-profile";
import { buildSubmitGaps, canSubmitReport } from "@/features/report/domain/workshop-report";

describe("unit / E08-04 company phone profile (E08-04-REQ-05)", () => {
  it("accepts a fully empty company profile patch", () => {
    const result = validateCompanyProfileInput({
      companyName: "",
      companyTaxId: "",
      companyAddress: "",
      companyPhone: "",
    });
    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.patch).toEqual({
      companyName: null,
      companyTaxId: null,
      companyAddress: null,
      companyPhone: null,
    });
  });

  it("does not block month submit when the company profile is empty", () => {
    const gaps = buildSubmitGaps({
      workshops: [],
      hasZeroChoice: true,
      hasAnyWorkshop: false,
    });
    expect(canSubmitReport(gaps)).toBe(true);
  });
});