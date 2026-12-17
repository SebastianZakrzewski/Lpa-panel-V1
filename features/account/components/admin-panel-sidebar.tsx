"use client";

import type { FC, HTMLAttributes } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { BarChartSquare02, Building07, File05, LayoutGrid01, Users01 } from "@untitledui/icons";

import { PanelNavLink } from "@/features/account/components/panel-nav-link";
import { ADMIN_NAV_EXPORT } from "@/features/admin/domain/admin-messages";

const ITEMS: readonly {
  href: string;
  label: string;
  exact?: boolean;
  icon: FC<HTMLAttributes<HTMLOrSVGElement>>;
}[] = [
  { href: "/admin", label: "Przegląd", exact: true, icon: BarChartSquare02 },
  { href: "/admin/matrix", label: "Macierz", icon: LayoutGrid01 },
  { href: "/admin/trainers", label: "Trenerzy", icon: Users01 },
  { href: "/admin/export", label: ADMIN_NAV_EXPORT, icon: File05 },
  { href: "/admin/facilities", label: "Placówki", icon: Building07 },
];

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
    <nav aria-label="Administrator" className="flex h-full min-h-0 flex-1 flex-col">
      <ul className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto">
        {ITEMS.map((item) => (
          <li key={item.href}>
            <PanelNavLink
              href={`${item.href}${qs}`}
              icon={item.icon}
              variant="trainer"
              current={isCurrent(item.href, item.exact)}
            >
              {item.label}
            </PanelNavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}