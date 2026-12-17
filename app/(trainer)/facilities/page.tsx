import { FacilityList } from "@/features/facilities/components/facility-list";
import { FacilitiesReadError } from "@/features/facilities/components/facilities-read-error";
import { listOwnActiveFacilities } from "@/features/facilities/repositories/facilities-repository";
import { loadFacilityDictionaries } from "@/features/facilities/server/load-facility-dictionaries";
import { guardTrainerFacilitiesPage } from "@/features/facilities/server/require-trainer-facilities-access";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function FacilitiesPage() {
  const session = await guardTrainerFacilitiesPage();
  const supabase = await createServerSupabaseClient();

  const [{ rows, error }, { dictionaries, error: dictError }] = await Promise.all([
    listOwnActiveFacilities(supabase, session.userId),
    loadFacilityDictionaries(),
  ]);
  if (error || dictError || !dictionaries) {
    return <FacilitiesReadError />;
  }

  return <FacilityList rows={rows} voivodeships={dictionaries.voivodeships} />;
}