import Link from "next/link";

import { AdminExportButtons } from "@/features/admin/components/admin-export-buttons";
import { ADMIN_EMPTY_MONTH_DATA, ADMIN_NAV_MATRIX, ADMIN_NAV_TRAINERS } from "@/features/admin/domain/admin-messages";
import { formatAdminMonthSearchParam } from "@/features/admin/domain/admin-month-url";
import type { AdminOverviewCounts } from "@/features/admin/server/load-admin-overview";

type Props = {
  selectedMonth: string;
  counts: AdminOverviewCounts;
  totalTrainers: number;
  monthInUrl: boolean;
};

export function AdminOverviewPanel({
  selectedMonth,
  counts,
  totalTrainers,
  monthInUrl,
}: Props) {
  const monthQs = formatAdminMonthSearchParam(selectedMonth);
  const hasData = totalTrainers > 0;

  return (
    <div className="flex flex-col gap-6 px-6 py-8">
      <h1 className="text-display-xs font-semibold text-primary">Przegląd miesiąca</h1>
      {!hasData ? (
        <p role="status">{ADMIN_EMPTY_MONTH_DATA}</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-3">
          <li className="rounded-xl border border-secondary p-4">
            <p className="text-sm text-secondary">Szkic</p>
            <p className="text-display-xs font-semibold">{counts.szkic}</p>
          </li>
          <li className="rounded-xl border border-secondary p-4">
            <p className="text-sm text-secondary">Złożony</p>
            <p className="text-display-xs font-semibold">{counts.zlozony}</p>
          </li>
          <li className="rounded-xl border border-secondary p-4">
            <p className="text-sm text-secondary">Brak</p>
            <p className="text-display-xs font-semibold">{counts.brak}</p>
          </li>
        </ul>
      )}
      <AdminExportButtons
        selectedMonth={monthInUrl ? selectedMonth : null}
        layout="overview"
      />
      <nav className="flex flex-wrap gap-3 text-sm">
        <Link className="underline" href={`/admin/matrix?month=${monthQs}`}>
          {ADMIN_NAV_MATRIX}
        </Link>
        <Link className="underline" href={`/admin/trainers?month=${monthQs}`}>
          {ADMIN_NAV_TRAINERS}
        </Link>
      </nav>
    </div>
  );
}