import {
  FacilityForm,
  newFacilityFormState,
} from "@/features/facilities/components/facility-form";
import { guardTrainerFacilitiesPage } from "@/features/facilities/server/require-trainer-facilities-access";

export default async function NewFacilityPage() {
  await guardTrainerFacilitiesPage();
  return <FacilityForm initial={newFacilityFormState()} title="Nowa placówka" />;
}