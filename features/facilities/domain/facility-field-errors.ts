const REJECT_BANNER_FIELD_ORDER = [
  "postalCode",
  "email",
  "name",
  "contactPerson",
  "phone",
  "note",
  "kind",
] as const;

export type FacilityFormField = (typeof REJECT_BANNER_FIELD_ORDER)[number];

export function firstFacilityFieldErrorMessage(
  fieldErrors: Record<string, string>,
): string | null {
  for (const key of REJECT_BANNER_FIELD_ORDER) {
    const message = fieldErrors[key];
    if (message) {
      return message;
    }
  }
  return null;
}

export function facilityShapeAriaInvalid(field: string): boolean {
  return field === "postalCode" || field === "email" || field === "name";
}