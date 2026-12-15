"use client";

import { AdminCommandMenu } from "@/features/admin/components/admin-command-menu";
import { AdminExportButtons } from "@/features/admin/components/admin-export-buttons";
import { AdminMonthSelect } from "@/features/admin/components/admin-month-select";

type Props = {
  selectedMonth: string;
  monthInUrl: boolean;
};

export function AdminMonthToolbar({ selectedMonth, monthInUrl }: Props) {
  return (
    <div className="flex flex-wrap items-end gap-4 border-b border-secondary bg-primary px-4 py-3">
      <AdminMonthSelect selectedMonth={selectedMonth} />
      <AdminExportButtons selectedMonth={monthInUrl ? selectedMonth : null} />
      <div className="ml-auto">
        <AdminCommandMenu />
      </div>
    </div>
  );
}