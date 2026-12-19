"use client";

import { AdminCommandMenu } from "@/features/admin/components/admin-command-menu";
import { AdminExportButtons } from "@/features/admin/components/admin-export-buttons";
import { AdminMonthSelect } from "@/features/admin/components/admin-month-select";
import { TRAINER_SHELL_HAIRLINE_BORDER_COLOR_CLASS } from "@/features/report/components/trainer-hub-page-layout";
import { cx } from "@/utils/cx";

type Props = {
  selectedMonth: string;
  monthInUrl: boolean;
  /** Ukrywa skróty eksportu w pasku (np. na stronie Eksport raportów). */
  hideExportButtons?: boolean;
};

export function AdminMonthToolbar({
  selectedMonth,
  monthInUrl: _monthInUrl,
  hideExportButtons,
}: Props) {
  return (
    <div
      className={cx(
        "flex flex-wrap items-center gap-3 border-b bg-white px-6 py-3",
        TRAINER_SHELL_HAIRLINE_BORDER_COLOR_CLASS,
      )}
    >
      <AdminMonthSelect selectedMonth={selectedMonth} />
      {hideExportButtons ? null : (
        <AdminExportButtons selectedMonth={selectedMonth} />
      )}
      <div className="ml-auto">
        <AdminCommandMenu />
      </div>
    </div>
  );
}