"use client";

import { usePathname } from "next/navigation";

type RoleSwitcherProps = {
  placement: "header" | "rail";
  className?: string;
};

export function RoleSwitcher({ placement, className = "" }: RoleSwitcherProps) {
  const pathname = usePathname() ?? "";
  const onAdminShell = pathname.startsWith("/admin");

  const base =
    "rounded-full px-3 py-2 text-sm font-semibold no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";

  return (
    <nav
      aria-label="Przełącznik ról"
      data-placement={placement}
      className={`flex gap-2 ${className}`}
    >
      <a
        href="/months"
        aria-current={!onAdminShell ? "page" : undefined}
        className={`${base} ${!onAdminShell ? "bg-brand-solid text-primary_on-brand" : "bg-primary text-secondary ring-1 ring-secondary"}`}
      >
        Mój raport
      </a>
      <a
        href="/admin"
        aria-current={onAdminShell ? "page" : undefined}
        className={`${base} ${onAdminShell ? "bg-brand-solid text-primary_on-brand" : "bg-primary text-secondary ring-1 ring-secondary"}`}
      >
        Administracja
      </a>
    </nav>
  );
}