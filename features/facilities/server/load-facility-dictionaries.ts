import {
  listActiveFacilityKindOptions,
  listCountyOptions,
  listVoivodeshipOptions,
  type CountyOption,
  type FacilityKindOption,
  type VoivodeshipOption,
} from "@/features/facilities/repositories/facility-dictionaries-repository";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type FacilityDictionaries = {
  kinds: FacilityKindOption[];
  voivodeships: VoivodeshipOption[];
  counties: CountyOption[];
};

export async function loadFacilityDictionaries(): Promise<{
  dictionaries: FacilityDictionaries | null;
  error: unknown;
}> {
  const supabase = await createServerSupabaseClient();
  const [kindsResult, voivodeshipsResult, countiesResult] = await Promise.all([
    listActiveFacilityKindOptions(supabase),
    listVoivodeshipOptions(supabase),
    listCountyOptions(supabase),
  ]);

  const error = kindsResult.error ?? voivodeshipsResult.error ?? countiesResult.error;
  if (error) {
    return { dictionaries: null, error };
  }

  return {
    dictionaries: {
      kinds: kindsResult.rows,
      voivodeships: voivodeshipsResult.rows,
      counties: countiesResult.rows,
    },
    error: null,
  };
}