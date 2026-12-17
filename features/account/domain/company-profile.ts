import {
  DIGIT_SEQUENCE_FIELD_MESSAGE,
  containsPeselLikeDigitSequence,
} from "./pesel-digit-sequence";
import { validateCompanyTaxId } from "./company-tax-id";

export const COMPANY_PHONE_MAX_LENGTH = 32;

export const COMPANY_PHONE_LENGTH_MESSAGE = `Telefon ma maksymalnie ${COMPANY_PHONE_MAX_LENGTH} znaków.`;

export const FIRST_NAME_REQUIRED_MESSAGE = "Podaj imię.";
export const LAST_NAME_REQUIRED_MESSAGE = "Podaj nazwisko.";
export const SETTLEMENT_REQUIRED_MESSAGE = "Wybierz formę rozliczenia.";
export const COMPANY_NAME_REQUIRED_MESSAGE = "Podaj nazwę firmy.";
export const COMPANY_ADDRESS_REQUIRED_MESSAGE = "Podaj adres.";
export const COMPANY_TAX_ID_REQUIRED_MESSAGE = "Podaj NIP.";
export const BILLING_EMAIL_INVALID_MESSAGE = "Podaj poprawny e-mail rozliczeniowy.";

export const SETTLEMENT_INVOICE = "invoice" as const;
export const SETTLEMENT_CONTRACT = "contract" as const;

export type SettlementKind = typeof SETTLEMENT_INVOICE | typeof SETTLEMENT_CONTRACT;

export type CompanyProfileInput = {
  companyName?: string;
  companyTaxId?: string;
  companyAddress?: string;
  companyPhone?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  billingEmail?: string;
  settlementKind?: string;
};

export type CompanyProfilePatch = {
  companyName: string | null;
  companyTaxId: string | null;
  companyAddress: string | null;
  companyPhone: string | null;
};

export type TrainerProfilePatch = {
  firstName: string;
  lastName: string;
  phone: string | null;
  billingEmail: string | null;
  settlementKind: SettlementKind;
  companyPhone: string | null;
  companyName?: string | null;
  companyTaxId?: string | null;
  companyAddress?: string | null;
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

  const companyPhone = normalizeOptionalText(input.companyPhone);
  if (companyPhone && companyPhone.length > COMPANY_PHONE_MAX_LENGTH) {
    fieldErrors.companyPhone = COMPANY_PHONE_LENGTH_MESSAGE;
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
      companyPhone,
    },
  };
}

function isSettlementKind(value: string | undefined): value is SettlementKind {
  return value === SETTLEMENT_INVOICE || value === SETTLEMENT_CONTRACT;
}

function isBillingEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

/** Personal data plus settlement. Company name, NIP and address are required only for an invoice. */
export function validateTrainerProfileInput(
  input: CompanyProfileInput,
): { ok: true; patch: TrainerProfilePatch } | { ok: false; fieldErrors: Record<string, string> } {
  const fieldErrors: Record<string, string> = {};

  const firstName = normalizeOptionalText(input.firstName);
  if (!firstName) {
    fieldErrors.firstName = FIRST_NAME_REQUIRED_MESSAGE;
  } else if (containsPeselLikeDigitSequence(firstName)) {
    fieldErrors.firstName = DIGIT_SEQUENCE_FIELD_MESSAGE;
  }

  const lastName = normalizeOptionalText(input.lastName);
  if (!lastName) {
    fieldErrors.lastName = LAST_NAME_REQUIRED_MESSAGE;
  } else if (containsPeselLikeDigitSequence(lastName)) {
    fieldErrors.lastName = DIGIT_SEQUENCE_FIELD_MESSAGE;
  }

  const phone = normalizeOptionalText(input.phone ?? input.companyPhone);
  if (phone && phone.length > COMPANY_PHONE_MAX_LENGTH) {
    fieldErrors.phone = COMPANY_PHONE_LENGTH_MESSAGE;
  } else if (phone && containsPeselLikeDigitSequence(phone)) {
    fieldErrors.phone = DIGIT_SEQUENCE_FIELD_MESSAGE;
  }

  const billingEmail = normalizeOptionalText(input.billingEmail);
  if (billingEmail && !isBillingEmail(billingEmail)) {
    fieldErrors.billingEmail = BILLING_EMAIL_INVALID_MESSAGE;
  } else if (billingEmail && containsPeselLikeDigitSequence(billingEmail)) {
    fieldErrors.billingEmail = DIGIT_SEQUENCE_FIELD_MESSAGE;
  }

  if (!isSettlementKind(input.settlementKind)) {
    fieldErrors.settlementKind = SETTLEMENT_REQUIRED_MESSAGE;
  }

  const invoice = input.settlementKind === SETTLEMENT_INVOICE;
  const companyName = invoice ? normalizeOptionalText(input.companyName) : null;
  const companyAddress = invoice ? normalizeOptionalText(input.companyAddress) : null;
  let companyTaxId: string | null = null;

  if (invoice) {
    if (!companyName) {
      fieldErrors.companyName = COMPANY_NAME_REQUIRED_MESSAGE;
    } else if (containsPeselLikeDigitSequence(companyName)) {
      fieldErrors.companyName = DIGIT_SEQUENCE_FIELD_MESSAGE;
    }
    if (!companyAddress) {
      fieldErrors.companyAddress = COMPANY_ADDRESS_REQUIRED_MESSAGE;
    } else if (containsPeselLikeDigitSequence(companyAddress)) {
      fieldErrors.companyAddress = DIGIT_SEQUENCE_FIELD_MESSAGE;
    }
    const taxRaw = (input.companyTaxId ?? "").trim();
    if (taxRaw === "") {
      fieldErrors.companyTaxId = COMPANY_TAX_ID_REQUIRED_MESSAGE;
    } else {
      const taxResult = validateCompanyTaxId(input.companyTaxId);
      if (!taxResult.ok) {
        fieldErrors.companyTaxId = taxResult.message;
      } else {
        companyTaxId = taxResult.normalized;
      }
    }
  }

  if (Object.keys(fieldErrors).length > 0 || !isSettlementKind(input.settlementKind) || !firstName || !lastName) {
    return { ok: false, fieldErrors };
  }

  const patch: TrainerProfilePatch = {
    firstName,
    lastName,
    phone,
    billingEmail,
    settlementKind: input.settlementKind,
    companyPhone: phone,
  };

  if (invoice) {
    patch.companyName = companyName;
    patch.companyTaxId = companyTaxId;
    patch.companyAddress = companyAddress;
  }

  return { ok: true, patch };
}