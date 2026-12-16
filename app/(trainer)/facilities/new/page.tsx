import { FacilityForm } from "@/features/facilities/components/facility-form";
import { FacilitiesReadError } from "@/features/facilities/components/facilities-read-error";
import { newFacilityFormState } from "@/features/facilities/domain/facility-form-state";
import { loadFacilityDictionaries } from "@/features/facilities/server/load-facility-dictionaries";
import { guardTrainerFacilitiesPage } from "@/features/facilities/server/require-trainer-facilities-access";

export default async function NewFacilityPage() {
  await guardTrainerFacilitiesPage();
  const { dictionaries, error } = await loadFacilityDictionaries();
  if (error || !dictionaries) {
    return <FacilitiesReadError />;
  }

  return (
    <FacilityForm
      initial={newFacilityFormState()}
      title="Nowa placówka"
      kinds={dictionaries.kinds}
      voivodeships={dictionaries.voivodeships}
      counties={dictionaries.counties}
    />
  );
}