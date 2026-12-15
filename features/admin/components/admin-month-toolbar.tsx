"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { AdminExportButtons } from "@/features/admin/components/admin-export-buttons";
import { formatAdminMonthSearchParam } from "@/features/admin/domain/admin-month-url";

type Props = {
  selectedMonth: string;
  monthInUrl: boolean;
};

export function AdminMonthToolbar({ selectedMonth, monthInUrl }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const search = useSearchParams();
  const monthLabel = formatAdminMonthSearchParam(selectedMonth);

  const page = search.get("page");
  const status = search.get("status");
  const qs = new URLSearchParams();
  qs.set("month", monthLabel);
  if (page) {
    qs.set("page", page);
  }
  if (status) {
    qs.set("status", status);
  }

  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-secondary bg-primary px-4 py-3">
      <label className="flex items-center gap-2 text-sm">
        <span className="font-medium text-primary">Miesiąc</span>
        <input
          type="month"
          name="month"
          className="rounded-lg border border-secondary px-2 py-1 text-sm"
          defaultValue={monthLabel}
          min="2026-01"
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
      <nav className="flex flex-wrap gap-2 text-sm" aria-label="Administracja">
        {[
          { href: "/admin", label: "Przegląd" },
          { href: "/admin/matrix", label: "Macierz" },
          { href: "/admin/trainers", label: "Trenerzy" },
          { href: "/admin/facilities", label: "Placówki" },
        ].map((item) => (
          <Link
            key={item.href}
            href={`${item.href}?${qs.toString()}`}
            className={
              pathname === item.href || pathname.startsWith(`${item.href}/`)
                ? "font-semibold underline"
                : "underline"
            }
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <AdminExportButtons selectedMonth={monthInUrl ? selectedMonth : null} />
    </div>
  );
}