export const FACILITY_KINDS = ["school", "organization"] as const;
export type FacilityKind = (typeof FACILITY_KINDS)[number];

export const FACILITY_KIND_LABELS: Record<FacilityKind, string> = {
  school: "Szkoła lub placówka edukacyjna",
  organization: "Organizacja lub klub",
};

export const KIND_REQUIRED_MESSAGE = "Wybierz rodzaj." as const;

export function facilityKindFromLabel(label: string): FacilityKind | null {
  const entry = Object.entries(FACILITY_KIND_LABELS).find(([, v]) => v === label);
  return entry ? (entry[0] as FacilityKind) : null;
}