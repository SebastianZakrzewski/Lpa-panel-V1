import { AdminMonthToolbar } from "@/features/admin/components/admin-month-toolbar";
import { AdminReadError } from "@/features/admin/components/admin-read-error";
import { AdminTrainersList } from "@/features/admin/components/admin-trainers-list";
import { parseAdminMonthSearchParam } from "@/features/admin/domain/admin-month-url";
import { loadAdminTrainersPage } from "@/features/admin/server/load-admin-trainers-page";
import { guardAdminRoute } from "@/features/admin/server/require-admin-access";

type TrainersPageProps = {
  searchParams: Promise<{ month?: string; status?: string }>;
};

export default async function AdminTrainersPage({ searchParams }: TrainersPageProps) {
  await guardAdminRoute();
  const params = await searchParams;
  const monthInUrl = Boolean(params.month);
  const selectedMonth = parseAdminMonthSearchParam(params.month);
  const data = await loadAdminTrainersPage({ selectedMonth });

  return (
    <>
      <AdminMonthToolbar selectedMonth={selectedMonth} monthInUrl={monthInUrl} />
      {data.ok === false ? (
        <AdminReadError />
      ) : (
        <AdminTrainersList selectedMonth={selectedMonth} rows={data.trainers} />
      )}
    </>
  );
}