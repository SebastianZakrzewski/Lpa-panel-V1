"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

import { PanelNavLink } from "@/features/account/components/panel-nav-link";
import { formatAdminMonthSearchParam } from "@/features/admin/domain/admin-month-url";

const ITEMS = [
  { href: "/admin", label: "Przegląd", exact: true },
  { href: "/admin/matrix", label: "Macierz" },
  { href: "/admin/trainers", label: "Trenerzy" },
  { href: "/admin/facilities", label: "Placówki" },
] as const;

export function AdminPanelSidebar() {
  const pathname = usePathname() ?? "";
  const search = useSearchParams();
  const monthParam = search.get("month");
  const qs = monthParam ? `?month=${monthParam}` : "";

  function isCurrent(href: string, exact?: boolean): boolean {
    if (exact) {
      return pathname === href;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <nav aria-label="Administrator" className="flex flex-1 flex-col gap-1">
      <p className="mb-6 px-3 text-sm font-semibold text-primary">Panel LPA</p>
      <ul className="flex flex-col gap-1">
        {ITEMS.map((item) => (
          <li key={item.href}>
            <PanelNavLink
              href={`${item.href}${qs}`}
              current={isCurrent(item.href, "exact" in item ? item.exact : undefined)}
            >
              {item.label}
            </PanelNavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}