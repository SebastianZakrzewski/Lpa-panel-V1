import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/database.types";
import {
  listCountyOptions,
  listFacilityKindOptionsForExport,
  listVoivodeshipOptions,
} from "@/features/facilities/repositories/facility-dictionaries-repository";
import { listFundingSources } from "@/features/report/repositories/dictionaries-repository";

type Client = SupabaseClient<Database, "lpa">;

export type WorkshopExportDictionaryMaps = {
  facilityKindByCode: ReadonlyMap<string, string>;
  voivodeshipByCode: ReadonlyMap<string, string>;
  countyByKey: ReadonlyMap<string, string>;
  fundingSourceByCode: ReadonlyMap<string, string>;
};

export async function loadWorkshopExportDictionaries(
  client: Client,
): Promise<{ maps: WorkshopExportDictionaryMaps | null; error: unknown }> {
  const [kinds, voivodeships, counties, funding] = await Promise.all([
    listFacilityKindOptionsForExport(client),
    listVoivodeshipOptions(client),
    listCountyOptions(client),
    listFundingSources(client),
  ]);

  const firstError = kinds.error ?? voivodeships.error ?? counties.error ?? funding.error;
  if (firstError) {
    return { maps: null, error: firstError };
  }

  const facilityKindByCode = new Map(kinds.rows.map((row) => [row.code, row.label]));
  const voivodeshipByCode = new Map(voivodeships.rows.map((row) => [row.code, row.label]));
  const countyByKey = new Map(
    counties.rows.map((row) => [`${row.voivodeshipCode}:${row.code}`, row.label]),
  );
  const fundingSourceByCode = new Map((funding.data ?? []).map((row) => [row.code, row.label]));

  return {
    maps: {
      facilityKindByCode,
      voivodeshipByCode,
      countyByKey,
      fundingSourceByCode,
    },
    error: null,
  };
}