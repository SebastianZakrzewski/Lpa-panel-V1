"use client";

import { useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { NativeSelect } from "@/components/base/select/select-native";

import {
  formatAdminMonthSearchParam,
  listAdminSelectableMonths,
} from "@/features/admin/domain/admin-month-url";
import { formatPolishMonthTitle } from "@/lib/mail/polish-month-copy";
import {
  TRAINER_HUB_FILTER_INNER_SELECT_CLASS,
  TRAINER_HUB_FILTER_LABEL_CLASS,
  TRAINER_HUB_FILTER_PILL_CLASS,
} from "@/features/report/components/trainer-hub-page-layout";
import { cx } from "@/utils/cx";

type Props = {
  selectedMonth: string;
};

export function AdminMonthSelect({ selectedMonth }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const search = useSearchParams();

  const options = useMemo(() => {
    const months = listAdminSelectableMonths();
    const value = formatAdminMonthSearchParam(selectedMonth);
    const withSelected = months.some((m) => formatAdminMonthSearchParam(m) === value)
      ? months
      : [selectedMonth, ...months];
    return withSelected.map((monthIso) => ({
      value: formatAdminMonthSearchParam(monthIso),
      label: formatPolishMonthTitle(monthIso),
    }));
  }, [selectedMonth]);

  return (
    <label className={TRAINER_HUB_FILTER_PILL_CLASS}>
      <span className={TRAINER_HUB_FILTER_LABEL_CLASS}>Miesiąc</span>
      <NativeSelect
        aria-label="Miesiąc"
        name="month"
        size="sm"
        className="w-auto"
        selectClassName={cx(
          TRAINER_HUB_FILTER_INNER_SELECT_CLASS,
          "h-8 min-h-8 bg-transparent py-0 shadow-none ring-0",
        )}
        value={formatAdminMonthSearchParam(selectedMonth)}
        options={options}
        onChange={(event) => {
          const next = new URLSearchParams(search.toString());
          if (event.target.value) {
            next.set("month", event.target.value);
          } else {
            next.delete("month");
          }
          router.push(`${pathname}?${next.toString()}`);
        }}
      />
    </label>
  );
}