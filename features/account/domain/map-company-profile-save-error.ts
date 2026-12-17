import type { FieldErrors } from "@/features/account/domain/action-result";
import { DIGIT_SEQUENCE_FIELD_MESSAGE } from "@/features/account/domain/pesel-digit-sequence";
import {
  COMPANY_PHONE_LENGTH_MESSAGE,
} from "@/features/account/domain/company-profile";
import { NIP_LENGTH_MESSAGE } from "@/features/account/domain/company-tax-id";

type PersistenceErrorShape = {
  message?: string;
  code?: string;
};

function errorMessage(error: unknown): string {
  if (error && typeof error === "object" && "message" in error) {
    const message = (error as PersistenceErrorShape).message;
    if (typeof message === "string") {
      return message;
    }
  }
  return "";
}

/** Maps Supabase/Postgres trainer profile write failures to field-level Polish copy. */
export function mapCompanyProfileSaveError(error: unknown): FieldErrors | null {
  const message = errorMessage(error);
  if (!message) {
    return null;
  }

  if (message.includes("trainers_company_name_rejects_pesel")) {
    return { companyName: DIGIT_SEQUENCE_FIELD_MESSAGE };
  }
  if (message.includes("trainers_company_tax_id_rejects_pesel")) {
    return { companyTaxId: DIGIT_SEQUENCE_FIELD_MESSAGE };
  }
  if (message.includes("trainers_company_address_rejects_pesel")) {
    return { companyAddress: DIGIT_SEQUENCE_FIELD_MESSAGE };
  }
  if (message.includes("trainers_company_tax_id_ten_digits")) {
    return { companyTaxId: NIP_LENGTH_MESSAGE };
  }
  if (message.includes("trainers_company_phone_length")) {
    return { companyPhone: COMPANY_PHONE_LENGTH_MESSAGE };
  }
  if (message.includes("trainers_settlement_invoice_company")) {
    return { companyName: "Podaj nazwę firmy, NIP i adres." };
  }
  if (message.includes("trainers_billing_email_rejects_pesel")) {
    return { billingEmail: DIGIT_SEQUENCE_FIELD_MESSAGE };
  }

  return null;
}