import {
  DIGIT_SEQUENCE_FIELD_MESSAGE,
  containsPeselLikeDigitSequence,
} from "./pesel-digit-sequence";
import { validateCompanyTaxId } from "./company-tax-id";

export type CompanyProfileInput = {
  companyName?: string;
  companyTaxId?: string;
  companyAddress?: string;
};

export type CompanyProfilePatch = {
  companyName: string | null;
  companyTaxId: string | null;
  companyAddress: string | null;
};

export type CompanyProfileValidation =
  | { ok: true; patch: CompanyProfilePatch }
  | { ok: false; fieldErrors: Record<string, string> };

function normalizeOptionalText(value: string | undefined): string | null {
  const trimmed = (value ?? "").trim();
  return trimmed === "" ? null : trimmed;
}

export function validateCompanyProfileInput(
  input: CompanyProfileInput,
): CompanyProfileValidation {
  const fieldErrors: Record<string, string> = {};

  const companyName = normalizeOptionalText(input.companyName);
  if (companyName && containsPeselLikeDigitSequence(companyName)) {
    fieldErrors.companyName = DIGIT_SEQUENCE_FIELD_MESSAGE;
  }

  const taxResult = validateCompanyTaxId(input.companyTaxId);
  if (!taxResult.ok) {
    fieldErrors.companyTaxId = taxResult.message;
  }

  const companyAddress = normalizeOptionalText(input.companyAddress);
  if (companyAddress && containsPeselLikeDigitSequence(companyAddress)) {
    fieldErrors.companyAddress = DIGIT_SEQUENCE_FIELD_MESSAGE;
  }

  if (Object.keys(fieldErrors).length > 0 || !taxResult.ok) {
    return { ok: false, fieldErrors };
  }

  return {
    ok: true,
    patch: {
      companyName,
      companyTaxId: taxResult.normalized,
      companyAddress,
    },
  };
}