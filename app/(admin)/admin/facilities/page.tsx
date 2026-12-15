import { redirect } from "next/navigation";

import { AdminFacilityList } from "@/features/facilities/components/admin-facility-list";
import { FacilitiesReadError } from "@/features/facilities/components/facilities-read-error";
import {
  ADMIN_FACILITY_PAGE_SIZE,
  resolveAdminFacilitiesPage,
} from "@/features/facilities/domain/admin-facilities-paging";
import {
  countActiveFacilities,
  listAdminActiveFacilitiesPage,
} from "@/features/facilities/repositories/facilities-repository";
import { guardAdminFacilitiesPage } from "@/features/facilities/server/require-admin-facilities-access";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type AdminFacilitiesPageProps = {
  searchParams: Promise<{ page?: string; sort?: string; filter?: string }>;
};

export default async function AdminFacilitiesPage({ searchParams }: AdminFacilitiesPageProps) {
  await guardAdminFacilitiesPage();

  const params = await searchParams;
  const supabase = await createServerSupabaseClient();

  const { count, error: countError } = await countActiveFacilities(supabase);
  if (countError) {
    return <FacilitiesReadError />;
  }

  const { page, redirectToPage } = resolveAdminFacilitiesPage({
    pageParam: params.page,
    totalCount: count,
  });

  if (redirectToPage !== null) {
    redirect(`/admin/facilities?page=${redirectToPage}`);
  }

  const offset = (page - 1) * ADMIN_FACILITY_PAGE_SIZE;
  const { rows, error } = await listAdminActiveFacilitiesPage(
    supabase,
    offset,
    ADMIN_FACILITY_PAGE_SIZE,
  );
  if (error) {
    return <FacilitiesReadError />;
  }

  return <AdminFacilityList rows={rows} page={page} totalCount={count} />;
}