import { AdminExportPanel } from "@/features/admin/components/admin-export-panel";
import { AdminMonthToolbar } from "@/features/admin/components/admin-month-toolbar";
import { parseAdminMonthSearchParam } from "@/features/admin/domain/admin-month-url";
import { guardAdminRoute } from "@/features/admin/server/require-admin-access";

type AdminExportPageProps = {
  searchParams: Promise<{ month?: string }>;
};

export default async function AdminExportPage({ searchParams }: AdminExportPageProps) {
  await guardAdminRoute();
  const params = await searchParams;
  const monthInUrl = Boolean(params.month);
  const selectedMonth = parseAdminMonthSearchParam(params.month);

  return (
    <>
      <AdminMonthToolbar
        selectedMonth={selectedMonth}
        monthInUrl={monthInUrl}
        hideExportButtons
      />
      <AdminExportPanel selectedMonth={selectedMonth} monthInUrl={monthInUrl} />
    </>
  );
}