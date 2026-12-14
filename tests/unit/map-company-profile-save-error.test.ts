import { describe, expect, it } from "vitest";

import { mapCompanyProfileSaveError } from "@/features/account/domain/map-company-profile-save-error";
import { DIGIT_SEQUENCE_FIELD_MESSAGE } from "@/features/account/domain/pesel-digit-sequence";
import { NIP_LENGTH_MESSAGE } from "@/features/account/domain/company-tax-id";

describe("mapCompanyProfileSaveError", () => {
  it("maps trainers_company_name_rejects_pesel to companyName digit-sequence copy", () => {
    const fieldErrors = mapCompanyProfileSaveError({
      code: "23514",
      message:
        'new row for relation "trainers" violates check constraint "trainers_company_name_rejects_pesel"',
    });
    expect(fieldErrors).toEqual({ companyName: DIGIT_SEQUENCE_FIELD_MESSAGE });
  });

  it("maps trainers_company_tax_id_ten_digits to NIP length copy", () => {
    const fieldErrors = mapCompanyProfileSaveError({
      message:
        'new row for relation "trainers" violates check constraint "trainers_company_tax_id_ten_digits"',
    });
    expect(fieldErrors).toEqual({ companyTaxId: NIP_LENGTH_MESSAGE });
  });

  it("returns null for unrelated errors", () => {
    expect(mapCompanyProfileSaveError(new Error("connection reset"))).toBeNull();
  });
});