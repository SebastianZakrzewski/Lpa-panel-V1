import { AdminMonthToolbar } from "@/features/admin/components/admin-month-toolbar";
import {
  ADMIN_EXPORT_SECTION_BODY,
  ADMIN_NAV_EXPORT,
} from "@/features/admin/domain/admin-messages";
import { parseAdminMonthSearchParam } from "@/features/admin/domain/admin-month-url";
import { guardAdminRoute } from "@/features/admin/server/require-admin-access";
import { TRAINER_HUB_MAIN_CLASS, TRAINER_HUB_PAGE_TITLE_CLASS } from "@/features/report/components/trainer-hub-page-layout";

/** Route stub — story 17 owns export server rules and full panel. */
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
      <AdminMonthToolbar selectedMonth={selectedMonth} monthInUrl={monthInUrl} />
      <section className={TRAINER_HUB_MAIN_CLASS}>
        <h1 className={TRAINER_HUB_PAGE_TITLE_CLASS} id="admin-export-heading">
          {ADMIN_NAV_EXPORT}
        </h1>
        <p className="mt-2 text-sm text-secondary">{ADMIN_EXPORT_SECTION_BODY}</p>
      </section>
    </>
  );
}