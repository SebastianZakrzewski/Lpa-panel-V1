import { describe, expect, it } from "vitest";

import {
  containsPeselLikeDigitSequence,
  peselCheckDigit,
} from "@/features/account/domain/pesel-digit-sequence";
import { validateCompanyTaxId } from "@/features/account/domain/company-tax-id";
import { validateCompanyProfileInput } from "@/features/account/domain/company-profile";
import { scrubEvent } from "@/lib/sentry/scrub";

describe("pesel digit sequence", () => {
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

describe("sentry scrub AD-37", () => {
  it("omits email, street, phone, nip, form body, and rate from extras", () => {
    const scrubbed = scrubEvent({
      extra: {
        email: "trainer@example.com",
        street: "Ulica 1",
        phone: "123456789",
        nip: "1234567890",
        formBody: { secret: true },
        rate: 100,
        safeKey: "ok",
      },
    });
    expect(scrubbed.extra?.email).toBe("[Filtered]");
    expect(scrubbed.extra?.street).toBe("[Filtered]");
    expect(scrubbed.extra?.phone).toBe("[Filtered]");
    expect(scrubbed.extra?.nip).toBe("[Filtered]");
    expect(scrubbed.extra?.formBody).toBe("[Filtered]");
    expect(scrubbed.extra?.rate).toBe("[Filtered]");
    expect(scrubbed.extra?.safeKey).toBe("ok");
  });
});