import { describe, expect, it } from "vitest";

import {
  containsPeselLikeDigitSequence,
  peselCheckDigit,
} from "@/features/account/domain/pesel-digit-sequence";
import { validateCompanyTaxId } from "@/features/account/domain/company-tax-id";
import { validateCompanyProfileInput } from "@/features/account/domain/company-profile";

describe("pesel digit sequence", () => {
  it("detects a fullwidth PESEL check-digit window after folding Unicode digits", () => {
    const body = "4405140135";
    const digit = peselCheckDigit(body);
    const ascii = `${body}${digit}`;
    const fullwidth = ascii.replace(/\d/g, (d) => String.fromCodePoint(0xff10 + Number(d)));
    expect(containsPeselLikeDigitSequence(fullwidth)).toBe(true);
  });

  it("detects an 11-digit PESEL check-digit match inside a longer string", () => {
    const body = "4405140135";
    const digit = peselCheckDigit(body);
    const pesel = `${body}${digit}`;
    expect(containsPeselLikeDigitSequence(`prefix ${pesel} suffix`)).toBe(true);
  });

  it("rejects a PESEL-shaped company tax id", () => {
    const body = "4405140135";
    const pesel = `${body}${peselCheckDigit(body)}`;
    const result = validateCompanyTaxId(pesel);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.message).toBe("To pole nie przyjmuje tego ciągu cyfr.");
    }
  });
});

describe("company tax id", () => {
  it("strips spaces and dashes and requires 10 digits", () => {
    expect(validateCompanyTaxId("12-345 678 90").ok).toBe(true);
    expect(validateCompanyTaxId("123456789").ok).toBe(false);
  });

  it("accepts an empty NIP", () => {
    const result = validateCompanyTaxId("");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.normalized).toBeNull();
    }
  });
});

describe("company profile domain", () => {
  it("allows a partial patch with only company name", () => {
    const result = validateCompanyProfileInput({ companyName: "Example sp. z o.o." });
    expect(result.ok).toBe(true);
  });
});