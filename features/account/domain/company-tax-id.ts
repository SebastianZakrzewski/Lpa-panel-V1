import {
  DIGIT_SEQUENCE_FIELD_MESSAGE,
  containsPeselLikeDigitSequence,
} from "./pesel-digit-sequence";

export const NIP_LENGTH_MESSAGE = "NIP ma 10 cyfr." as const;

export function stripTaxId(raw: string): string {
  return raw.replace(/[\s-]/g, "");
}

export type TaxIdValidation =
  | { ok: true; normalized: string | null }
  | { ok: false; field: "companyTaxId"; message: string };

export function validateCompanyTaxId(raw: string | undefined): TaxIdValidation {
  const trimmed = (raw ?? "").trim();
  if (trimmed === "") {
    return { ok: true, normalized: null };
  }
  if (containsPeselLikeDigitSequence(trimmed)) {
    return {
      ok: false,
      field: "companyTaxId",
      message: DIGIT_SEQUENCE_FIELD_MESSAGE,
    };
  }
  const stripped = stripTaxId(trimmed);
  if (!/^\d{10}$/.test(stripped)) {
    return { ok: false, field: "companyTaxId", message: NIP_LENGTH_MESSAGE };
  }
  return { ok: true, normalized: stripped };
}