import {
  DIGIT_SEQUENCE_FIELD_MESSAGE,
  containsPeselLikeDigitSequence,
} from "@/features/account/domain/pesel-digit-sequence";

import {
  isActiveLaunchFacilityKindCode,
  KIND_REQUIRED_MESSAGE,
} from "./facility-kind";
import { isFacilityLaunchComplete } from "./facility-launch-completeness";
import {
  CONTACT_POSITION_MAX_LENGTH_MESSAGE,
  EMAIL_SHAPE_MESSAGE,
  NAME_REQUIRED_MESSAGE,
  POSTAL_CODE_MESSAGE,
  RSPO_MAX_LENGTH_MESSAGE,
  WEBSITE_MAX_LENGTH_MESSAGE,
} from "./facility-messages";

const RSPO_MAX_LENGTH = 32;
const WEBSITE_MAX_LENGTH = 500;
const CONTACT_POSITION_MAX_LENGTH = 200;

export type FacilityProfileInput = {
  name?: string;
  kind?: string;
  city?: string;
  postalCode?: string;
  street?: string;
  voivodeshipCode?: string;
  countyCode?: string;
  rspo?: string;
  website?: string;
  contactPerson?: string;
  contactPosition?: string;
  phone?: string;
  email?: string;
  note?: string;
};

export type NormalizedFacilityFields = {
  name: string | null;
  kind: string | null;
  city: string | null;
  postalCode: string | null;
  street: string | null;
  voivodeshipCode: string | null;
  countyCode: string | null;
  rspo: string | null;
  website: string | null;
  contactPerson: string | null;
  contactPosition: string | null;
  phone: string | null;
  email: string | null;
  note: string | null;
};

export type FacilityAssessment =
  | {
      ok: true;
      fields: NormalizedFacilityFields;
      isComplete: boolean;
      missingRequired: FacilityGapLabel[];
    }
  | { ok: false; fieldErrors: Record<string, string> };

function normalizeOptionalText(value: string | undefined): string | null {
  const trimmed = (value ?? "").trim();
  return trimmed === "" ? null : trimmed;
}

function stripPostalSpaces(raw: string): string {
  return raw.replace(/[\u0020\u00A0]/g, "");
}

function isValidPostalShape(stripped: string): boolean {
  return /^[0-9]{2}-[0-9]{3}$/.test(stripped);
}

function canonicalizePostal(postal: string | null): string | null {
  if (postal === null) {
    return null;
  }
  const stripped = stripPostalSpaces(postal);
  if (stripped === "") {
    return null;
  }
  if (!isValidPostalShape(stripped)) {
    return null;
  }
  return stripped;
}

function isValidEmailShape(email: string | null): boolean {
  if (email === null) {
    return true;
  }
  if (email.includes(" ") || email.includes("\n") || email.includes("\r")) {
    return false;
  }
  const atParts = email.split("@");
  return atParts.length === 2 && atParts[0]!.length > 0 && atParts[1]!.length > 0;
}

function parseKind(raw: string | undefined): string | null {
  const trimmed = (raw ?? "").trim();
  return trimmed === "" ? null : trimmed;
}

export type FacilityCompletenessInput = {
  name: string | null;
  kind: string | null;
  city: string | null;
  postalCode: string | null;
  voivodeshipCode: string | null;
};

export type FacilityGapLabel =
  | "nazwy"
  | "rodzaju"
  | "miejscowości"
  | "kodu pocztowego"
  | "województwa";

export function assessFacilityCompleteness(
  input: FacilityCompletenessInput,
): { isComplete: boolean; missingRequired: FacilityGapLabel[] } {
  const isComplete = isFacilityLaunchComplete({
    name: input.name,
    kind: input.kind,
    city: input.city,
    postalCode: input.postalCode,
    voivodeshipCode: input.voivodeshipCode,
  });

  if (isComplete) {
    return { isComplete: true, missingRequired: [] };
  }

  const missing: FacilityGapLabel[] = [];
  if (!input.name) {
    missing.push("nazwy");
  }
  if (!isActiveLaunchFacilityKindCode(input.kind)) {
    missing.push("rodzaju");
  }
  if (!input.city) {
    missing.push("miejscowości");
  }
  if (!input.postalCode) {
    missing.push("kodu pocztowego");
  }
  if (!input.voivodeshipCode) {
    missing.push("województwa");
  }

  return { isComplete: false, missingRequired: missing };
}

export function formatFacilityGapList(labels: FacilityGapLabel[]): string {
  if (labels.length === 0) {
    return "";
  }
  const head = labels.slice(0, -1).join(", ");
  const last = labels[labels.length - 1]!;
  if (labels.length === 1) {
    return `Brakuje ${last}.`;
  }
  return `Brakuje ${head} i ${last}.`;
}

/**
 * Pure facility assessment: trim, shape validation, digit check, completeness gaps (AD-95).
 */
export function assessFacility(input: FacilityProfileInput): FacilityAssessment {
  const fieldErrors: Record<string, string> = {};

  const name = normalizeOptionalText(input.name);
  if (name === null) {
    fieldErrors.name = NAME_REQUIRED_MESSAGE;
  }
  const city = normalizeOptionalText(input.city);
  const street = normalizeOptionalText(input.street);
  const voivodeshipCode = normalizeOptionalText(input.voivodeshipCode);
  let countyCode = normalizeOptionalText(input.countyCode);
  const rspo = normalizeOptionalText(input.rspo);
  const website = normalizeOptionalText(input.website);
  const contactPerson = normalizeOptionalText(input.contactPerson);
  const contactPosition = normalizeOptionalText(input.contactPosition);
  const phone = normalizeOptionalText(input.phone);
  const note = normalizeOptionalText(input.note);
  const kind = parseKind(input.kind);

  if (voivodeshipCode === null) {
    countyCode = null;
  }

  const rawPostal = input.postalCode ?? "";
  const postalTrimmed = rawPostal.trim();
  let postalCode: string | null = null;
  if (postalTrimmed !== "") {
    const stripped = stripPostalSpaces(postalTrimmed);
    if (stripped === "") {
      postalCode = null;
    } else if (!isValidPostalShape(stripped)) {
      fieldErrors.postalCode = POSTAL_CODE_MESSAGE;
    } else {
      postalCode = stripped;
    }
  }

  const emailRaw = (input.email ?? "").trim();
  const email = emailRaw === "" ? null : emailRaw;
  const emailShapeValid = isValidEmailShape(email);
  if (email && !emailShapeValid) {
    fieldErrors.email = EMAIL_SHAPE_MESSAGE;
  }

  if (name && containsPeselLikeDigitSequence(name)) {
    fieldErrors.name = DIGIT_SEQUENCE_FIELD_MESSAGE;
  }
  if (contactPerson && containsPeselLikeDigitSequence(contactPerson)) {
    fieldErrors.contactPerson = DIGIT_SEQUENCE_FIELD_MESSAGE;
  }
  if (phone && containsPeselLikeDigitSequence(phone)) {
    fieldErrors.phone = DIGIT_SEQUENCE_FIELD_MESSAGE;
  }
  if (note && containsPeselLikeDigitSequence(note)) {
    fieldErrors.note = DIGIT_SEQUENCE_FIELD_MESSAGE;
  }

  if (rspo && rspo.length > RSPO_MAX_LENGTH) {
    fieldErrors.rspo = RSPO_MAX_LENGTH_MESSAGE;
  }
  if (website && website.length > WEBSITE_MAX_LENGTH) {
    fieldErrors.website = WEBSITE_MAX_LENGTH_MESSAGE;
  }
  if (contactPosition && contactPosition.length > CONTACT_POSITION_MAX_LENGTH) {
    fieldErrors.contactPosition = CONTACT_POSITION_MAX_LENGTH_MESSAGE;
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors };
  }

  const completeness = assessFacilityCompleteness({
    name,
    kind,
    city,
    postalCode,
    voivodeshipCode,
  });

  return {
    ok: true,
    fields: {
      name,
      kind,
      city,
      postalCode,
      street,
      voivodeshipCode,
      countyCode,
      rspo,
      website,
      contactPerson,
      contactPosition,
      phone,
      email,
      note,
    },
    isComplete: completeness.isComplete,
    missingRequired: completeness.missingRequired,
  };
}

export function assertKindPresentForInsert(
  kind: string | null,
): { ok: true } | { ok: false; fieldErrors: Record<string, string> } {
  return assertActiveLaunchKindRequired(kind);
}

/** Insert and update: kind column is NOT NULL and must be an active launch code. */
export function assertActiveLaunchKindRequired(
  kind: string | null,
): { ok: true } | { ok: false; fieldErrors: Record<string, string> } {
  if (!isActiveLaunchFacilityKindCode(kind)) {
    return { ok: false, fieldErrors: { kind: KIND_REQUIRED_MESSAGE } };
  }
  return { ok: true };
}

export function assertNamePresentForSave(
  name: string | null,
): { ok: true } | { ok: false; fieldErrors: Record<string, string> } {
  if (name === null) {
    return { ok: false, fieldErrors: { name: NAME_REQUIRED_MESSAGE } };
  }
  return { ok: true };
}

export function isFacilityIncompleteForDisplay(
  input: FacilityCompletenessInput,
): boolean {
  return !isFacilityLaunchComplete({
    name: input.name,
    kind: input.kind,
    city: input.city,
    postalCode: input.postalCode,
    voivodeshipCode: input.voivodeshipCode,
  });
}