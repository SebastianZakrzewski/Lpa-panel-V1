import type { WorkshopV2SubmitInput } from "@/features/report/domain/workshop-report";

export function completeWorkshopGapInput(
  overrides: Partial<WorkshopV2SubmitInput> = {},
): WorkshopV2SubmitInput {
  return {
    label: "Warsztat 1",
    model: "kf",
    hasFile: true,
    facility: {
      name: "Placówka",
      kind: "primary_school",
      city: "Miasto",
      postalCode: "00-001",
      voivodeshipCode: "mazowieckie",
    },
    facilityName: "Placówka",
    teachingPeriods: 2,
    deliveryDate: "2026-04-10",
    deliveryEndDate: "2026-04-10",
    fundingSourceCode: "school",
    fundingDescription: null,
    groupCount: 1,
    classes: "3a",
    ageFrom: 8,
    ageTo: 10,
    children: 12,
    courseText: "Opis testowy zajęć.",
    ...overrides,
  };
}