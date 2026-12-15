import { FacilityForm } from "@/features/facilities/components/facility-form";
import { newFacilityFormState } from "@/features/facilities/domain/facility-form-state";
import { guardTrainerFacilitiesPage } from "@/features/facilities/server/require-trainer-facilities-access";

export default async function NewFacilityPage() {
  await guardTrainerFacilitiesPage();
  return <FacilityForm initial={newFacilityFormState()} title="Nowa placówka" />;
}