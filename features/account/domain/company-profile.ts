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

export type CompanyProfileValidation =
  | { ok: true; patch: CompanyProfileInput }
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

  const tax = validateCompanyTaxId(input.companyTaxId);
  if (!tax.ok) {
    fieldErrors.companyTaxId = tax.message;
  }

  const companyAddress = normalizeOptionalText(input.companyAddress);
  if (companyAddress && containsPeselLikeDigitSequence(companyAddress)) {
    fieldErrors.companyAddress = DIGIT_SEQUENCE_FIELD_MESSAGE;
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors };
  }

  return {
    ok: true,
    patch: {
      companyName: companyName ?? undefined,
      companyTaxId: tax.ok ? (tax.normalized ?? undefined) : undefined,
      companyAddress: companyAddress ?? undefined,
    },
  };
}