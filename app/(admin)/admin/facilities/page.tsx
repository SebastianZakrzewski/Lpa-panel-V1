import { redirect } from "next/navigation";

import { AdminFacilityList } from "@/features/facilities/components/admin-facility-list";
import { FacilitiesReadError } from "@/features/facilities/components/facilities-read-error";
import {
  ADMIN_FACILITY_PAGE_SIZE,
  resolveAdminFacilitiesPage,
} from "@/features/facilities/domain/admin-facilities-paging";
import { parseFacilityListFilterParams } from "@/features/facilities/domain/facility-list-filters";
import {
  countActiveFacilities,
  listAdminActiveFacilitiesPage,
} from "@/features/facilities/repositories/facilities-repository";
import { loadFacilityDictionaries } from "@/features/facilities/server/load-facility-dictionaries";
import { guardAdminFacilitiesPage } from "@/features/facilities/server/require-admin-facilities-access";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type AdminFacilitiesPageProps = {
  searchParams: Promise<{ page?: string; q?: string; voivodeship?: string; sort?: string; filter?: string }>;
};

export default async function AdminFacilitiesPage({ searchParams }: AdminFacilitiesPageProps) {
  await guardAdminFacilitiesPage();

  const params = await searchParams;
  const supabase = await createServerSupabaseClient();
  const filters = parseFacilityListFilterParams({
    q: params.q,
    voivodeship: params.voivodeship,
  });

  const [{ count, error: countError }, { dictionaries, error: dictError }] = await Promise.all([
    countActiveFacilities(supabase, filters),
    loadFacilityDictionaries(),
  ]);
  if (countError || dictError || !dictionaries) {
    return <FacilitiesReadError />;
  }

  const { page, redirectToPage } = resolveAdminFacilitiesPage({
    pageParam: params.page,
    totalCount: count,
  });

  if (redirectToPage !== null) {
    const search = new URLSearchParams();
    if (redirectToPage > 1) {
      search.set("page", String(redirectToPage));
    }
    if (filters.search !== "") {
      search.set("q", filters.search);
    }
    if (filters.voivodeshipCode !== "") {
      search.set("voivodeship", filters.voivodeshipCode);
    }
    const query = search.toString();
    redirect(`/admin/facilities${query ? `?${query}` : ""}`);
  }

  const offset = (page - 1) * ADMIN_FACILITY_PAGE_SIZE;
  const { rows, error } = await listAdminActiveFacilitiesPage(
    supabase,
    offset,
    ADMIN_FACILITY_PAGE_SIZE,
    filters,
  );
  if (error) {
    return <FacilitiesReadError />;
  }

  return (
    <AdminFacilityList
      rows={rows}
      page={page}
      totalCount={count}
      voivodeships={dictionaries.voivodeships}
    />
  );
}