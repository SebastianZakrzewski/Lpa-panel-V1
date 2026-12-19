import { redirect } from "next/navigation";

import { AdminMatrixList } from "@/features/admin/components/admin-matrix-list";
import { AdminMonthToolbar } from "@/features/admin/components/admin-month-toolbar";
import { AdminReadError } from "@/features/admin/components/admin-read-error";
import {
  ADMIN_MATRIX_PAGE_SIZE,
  parseAdminMatrixShowAllParam,
  resolveAdminMatrixPage,
} from "@/features/admin/domain/admin-matrix-paging";
import { parseAdminMonthSearchParam } from "@/features/admin/domain/admin-month-url";
import { countAdminTrainers } from "@/features/admin/repositories/admin-matrix-repository";
import { loadAdminMatrixPage } from "@/features/admin/server/load-admin-matrix-page";
import { guardAdminRoute } from "@/features/admin/server/require-admin-access";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type MatrixPageProps = {
  searchParams: Promise<{
    month?: string;
    page?: string;
    sort?: string;
    status?: string;
    all?: string;
  }>;
};

export default async function AdminMatrixPage({ searchParams }: MatrixPageProps) {
  await guardAdminRoute();
  const params = await searchParams;
  if (params.sort !== undefined || params.status !== undefined) {
    const month = parseAdminMonthSearchParam(params.month).slice(0, 7);
    const pagePart = params.page ? `&page=${params.page}` : "";
    const allPart = parseAdminMatrixShowAllParam(params.all) ? "&all=1" : "";
    redirect(`/admin/matrix?month=${month}${pagePart}${allPart}`);
  }

  const showAll = parseAdminMatrixShowAllParam(params.all);

  const monthInUrl = Boolean(params.month);
  const selectedMonth = parseAdminMonthSearchParam(params.month);
  const supabase = await createServerSupabaseClient();
  const { count, error: countError } = await countAdminTrainers(supabase);
  if (countError) {
    return (
      <>
        <AdminMonthToolbar selectedMonth={selectedMonth} monthInUrl={monthInUrl} />
        <AdminReadError />
      </>
    );
  }

  const { page, redirectToPage } = resolveAdminMatrixPage({
    pageParam: params.page,
    totalCount: count ?? 0,
    showAll,
  });

  const monthQs = selectedMonth.slice(0, 7);
  if (redirectToPage !== null) {
    const allPart = showAll ? "&all=1" : "";
    redirect(`/admin/matrix?month=${monthQs}&page=${redirectToPage}${allPart}`);
  }

  const offset = showAll ? 0 : (page - 1) * ADMIN_MATRIX_PAGE_SIZE;
  const limit = showAll ? Math.max(count ?? 0, 1) : ADMIN_MATRIX_PAGE_SIZE;
  const data = await loadAdminMatrixPage({
    selectedMonth,
    offset,
    limit,
    showAll,
  });

  return (
    <>
      <AdminMonthToolbar selectedMonth={selectedMonth} monthInUrl={monthInUrl} />
      {data.ok === false ? (
        <AdminReadError />
      ) : (
        <AdminMatrixList
          selectedMonth={data.selectedMonth}
          columnMonths={data.columnMonths}
          trainers={data.trainers}
          page={page}
          totalCount={count ?? 0}
          showAll={showAll}
        />
      )}
    </>
  );
}