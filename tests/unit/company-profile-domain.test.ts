import { describe, expect, it } from "vitest";

import { validateCompanyProfileInput } from "@/features/account/domain/company-profile";
import { DIGIT_SEQUENCE_FIELD_MESSAGE } from "@/features/account/domain/pesel-digit-sequence";

describe("validateCompanyProfileInput PESEL windows", () => {
  it("rejects PESEL-shaped sequences in company name", () => {
    const peselWindow = `${"4405140135"}${"9"}`;
    const result = validateCompanyProfileInput({
      companyName: `prefix${peselWindow}suffix`,
      companyTaxId: "",
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.fieldErrors.companyName).toBe(DIGIT_SEQUENCE_FIELD_MESSAGE);
    }
  });

  it("rejects PESEL-shaped sequences in company address", () => {
    const result = validateCompanyProfileInput({
      companyAddress: `${"4405140135"}${"9"}`,
      companyTaxId: "",
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.fieldErrors.companyAddress).toBe(DIGIT_SEQUENCE_FIELD_MESSAGE);
    }
  });

  it("returns NIP and company name errors when both values are invalid", () => {
    const digitBody = `${"4405140135"}${"9"}`;
    const result = validateCompanyProfileInput({
      companyName: digitBody,
      companyTaxId: "123456789",
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.fieldErrors.companyName).toBe(DIGIT_SEQUENCE_FIELD_MESSAGE);
      expect(result.fieldErrors.companyTaxId).toBe("NIP ma 10 cyfr.");
    }
  });

  it("accepts a ten-digit tax id without checksum validation", () => {
    const result = validateCompanyProfileInput({
      companyTaxId: "0000000000",
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.patch.companyTaxId).toBe("0000000000");
    }
  });
});