import { notFound } from "next/navigation";

import { FacilityForm } from "@/features/facilities/components/facility-form";
import { FacilitiesReadError } from "@/features/facilities/components/facilities-read-error";
import {
  mapFacilityRowToFormState,
  readOwnFacilityById,
} from "@/features/facilities/repositories/facilities-repository";
import { loadFacilityDictionaries } from "@/features/facilities/server/load-facility-dictionaries";
import { guardTrainerFacilitiesPage } from "@/features/facilities/server/require-trainer-facilities-access";
import { FacilityWorkshopsSection } from "@/features/report/components/facility-workshops-section";
import { loadFacilityWorkshopsSection } from "@/features/report/server/load-facility-workshops-section";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ year?: string }>;
};

export default async function FacilityDetailPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const query = await searchParams;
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

  const workshopsData = await loadFacilityWorkshopsSection(
    session.userId,
    {
      id: row.id,
      name: row.name ?? "",
      kind: row.kind ?? "",
      city: row.city ?? "",
      postalCode: row.postal_code ?? "",
      voivodeshipCode: row.voivodeship_code ?? "",
      archivedAt: row.archived_at,
    },
    query,
  );

  return (
    <FacilityForm
      initial={mapFacilityRowToFormState(row)}
      kinds={dictionaries.kinds}
      voivodeships={dictionaries.voivodeships}
      counties={dictionaries.counties}
      workshopsSlot={<FacilityWorkshopsSection data={workshopsData} />}
    />
  );
}