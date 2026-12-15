import { AdminMonthToolbar } from "@/features/admin/components/admin-month-toolbar";
import { AdminOverviewPanel } from "@/features/admin/components/admin-overview-panel";
import { AdminReadError } from "@/features/admin/components/admin-read-error";
import { parseAdminMonthSearchParam } from "@/features/admin/domain/admin-month-url";
import { countAdminTrainers } from "@/features/admin/repositories/admin-matrix-repository";
import { loadAdminOverview } from "@/features/admin/server/load-admin-overview";
import { guardAdminRoute } from "@/features/admin/server/require-admin-access";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type AdminHomeProps = {
  searchParams: Promise<{ month?: string }>;
};

export default async function AdminHomePage({ searchParams }: AdminHomeProps) {
  await guardAdminRoute();
  const params = await searchParams;
  const monthInUrl = Boolean(params.month);
  const selectedMonth = parseAdminMonthSearchParam(params.month);

  const overview = await loadAdminOverview(selectedMonth);
  const supabase = await createServerSupabaseClient();
  const { count } = await countAdminTrainers(supabase);

  return (
    <>
      <AdminMonthToolbar selectedMonth={selectedMonth} monthInUrl={monthInUrl} />
      {overview.ok === false ? (
        <AdminReadError />
      ) : (
        <AdminOverviewPanel
          selectedMonth={selectedMonth}
          counts={overview.counts}
          totalTrainers={count ?? 0}
          monthInUrl={monthInUrl}
        />
      )}
    </>
  );
}