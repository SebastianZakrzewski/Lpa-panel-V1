/**
 * Mirrors lpa.facility_is_complete (AD-95): launch five-field rule for submit gaps.
 * Legacy UI chip / assessFacility (v1 contact rule) stays separate until story 5.
 */

/** Ten active codes from E08-02 launch dictionary seed. */
export const ACTIVE_LAUNCH_FACILITY_KIND_CODES = [
  "primary_school",
  "high_school",
  "technical_school",
  "vocational_school",
  "mos",
  "mow",
  "sosw",
  "kindergarten",
  "sports_club",
  "other",
] as const;

/** Sixteen voivodeship codes from E08-02 PRD seed (FK target set). */
export const LAUNCH_VOIVODESHIP_CODES = [
  "dolnoslaskie",
  "kujawsko_pomorskie",
  "lubelskie",
  "lubuskie",
  "lodzkie",
  "malopolskie",
  "mazowieckie",
  "opolskie",
  "podkarpackie",
  "podlaskie",
  "pomorskie",
  "slaskie",
  "swietokrzyskie",
  "warminsko_mazurskie",
  "wielkopolskie",
  "zachodniopomorskie",
] as const;

export type FacilityLaunchCompletenessInput = {
  name: string | null;
  kind: string | null;
  city: string | null;
  postalCode: string | null;
  voivodeshipCode: string | null;
  archivedAt?: string | null;
};

const ACTIVE_KIND_SET = new Set<string>(ACTIVE_LAUNCH_FACILITY_KIND_CODES);
const VOIVODESHIP_SET = new Set<string>(LAUNCH_VOIVODESHIP_CODES);

function trimNonEmpty(value: string | null): boolean {
  return value !== null && value.trim() !== "";
}

function stripPostalSpaces(raw: string): string {
  return raw.replace(/[\u0020\u00A0]/g, "");
}

function isCanonicalPostalCode(postalCode: string | null): boolean {
  if (postalCode === null) {
    return false;
  }
  const stripped = stripPostalSpaces(postalCode);
  return /^[0-9]{2}-[0-9]{3}$/.test(stripped);
}

function isActiveLaunchKind(kind: string | null): boolean {
  return kind !== null && ACTIVE_KIND_SET.has(kind);
}

function isKnownVoivodeshipCode(code: string | null): boolean {
  if (code === null || code.trim() === "") {
    return false;
  }
  return VOIVODESHIP_SET.has(code);
}

export function isFacilityLaunchComplete(input: FacilityLaunchCompletenessInput): boolean {
  if (input.archivedAt != null && input.archivedAt !== "") {
    return false;
  }
  if (!trimNonEmpty(input.name)) {
    return false;
  }
  if (!isActiveLaunchKind(input.kind)) {
    return false;
  }
  if (!trimNonEmpty(input.city)) {
    return false;
  }
  if (!isCanonicalPostalCode(input.postalCode)) {
    return false;
  }
  if (!isKnownVoivodeshipCode(input.voivodeshipCode)) {
    return false;
  }
  return true;
}