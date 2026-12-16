import { newFacilityFormState } from "@/features/facilities/domain/facility-form-state";
import type { FacilityFormState } from "@/features/facilities/domain/facility-form-state";
import type {
  FacilityKindOption,
  VoivodeshipOption,
} from "@/features/facilities/repositories/facility-dictionaries-repository";

export const mockFacilityKindOptions: FacilityKindOption[] = [
  { code: "primary_school", label: "Szkoła podstawowa", sortOrder: 1 },
  { code: "other", label: "Inna", sortOrder: 10 },
];

export const mockVoivodeshipOptions: VoivodeshipOption[] = [
  { code: "mazowieckie", label: "mazowieckie", sortOrder: 7 },
  { code: "malopolskie", label: "małopolskie", sortOrder: 6 },
];

export function completeFacilityFormState(
  overrides: Partial<FacilityFormState> = {},
): FacilityFormState {
  return {
    ...newFacilityFormState(),
    name: "Placówka przykładowa",
    kind: "primary_school",
    city: "Miasto przykładowe",
    postalCode: "00-001",
    voivodeshipCode: "mazowieckie",
    ...overrides,
  };
}