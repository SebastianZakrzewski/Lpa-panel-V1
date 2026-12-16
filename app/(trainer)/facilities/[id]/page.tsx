import { notFound } from "next/navigation";

import { FacilityForm } from "@/features/facilities/components/facility-form";
import { FacilitiesReadError } from "@/features/facilities/components/facilities-read-error";
import {
  mapFacilityRowToFormState,
  readOwnFacilityById,
} from "@/features/facilities/repositories/facilities-repository";
import { loadFacilityDictionaries } from "@/features/facilities/server/load-facility-dictionaries";
import { guardTrainerFacilitiesPage } from "@/features/facilities/server/require-trainer-facilities-access";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function FacilityDetailPage({ params }: PageProps) {
  const { id } = await params;
  const session = await guardTrainerFacilitiesPage();
  const supabase = await createServerSupabaseClient();

  const [{ row, error }, { dictionaries, error: dictError }] = await Promise.all([
    readOwnFacilityById(supabase, session.userId, id),
    loadFacilityDictionaries(),
  ]);
  if (error || dictError || !dictionaries) {
    return <FacilitiesReadError />;
  }
  if (!row) {
    notFound();
  }

  return (
    <FacilityForm
      initial={mapFacilityRowToFormState(row)}
      kinds={dictionaries.kinds}
      voivodeships={dictionaries.voivodeships}
      counties={dictionaries.counties}
    />
  );
}