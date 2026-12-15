import { describe, expect, it } from "vitest";

import { formatOwnerCompanyName } from "@/features/facilities/domain/format-company-name";
import { COMPANY_NAME_FALLBACK } from "@/features/facilities/domain/facility-messages";

describe("unit / format owner company name (E02-REQ-104)", () => {
  it("shows the fallback when company name is empty", () => {
    expect(formatOwnerCompanyName(null)).toBe(COMPANY_NAME_FALLBACK);
    expect(formatOwnerCompanyName("   ")).toBe(COMPANY_NAME_FALLBACK);
  });

  it("shows the trimmed company name when present", () => {
    expect(formatOwnerCompanyName("Firma przykładowa A")).toBe("Firma przykładowa A");
  });
});