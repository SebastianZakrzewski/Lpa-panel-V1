"use client";

import { useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import {
  formatAdminMonthSearchParam,
  listAdminSelectableMonths,
} from "@/features/admin/domain/admin-month-url";
import { formatPolishMonthTitle } from "@/lib/mail/polish-month-copy";
import { NativeSelect } from "@/components/base/select/select-native";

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
    <NativeSelect
      label="Miesiąc"
      name="month"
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
  );
}