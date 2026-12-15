"use client";

import { usePathname } from "next/navigation";

import { useCompanyLeave } from "@/features/account/components/company-leave-context";
import { cx } from "@/utils/cx";

const ITEMS = [
  { href: "/months", label: "Miesiące", match: (path: string) => path.startsWith("/months") },
  { href: "/facilities", label: "Placówki", match: (path: string) => path.startsWith("/facilities") },
  { href: "/company", label: "Profil firmy", match: (path: string) => path.startsWith("/company") },
] as const;

export function TrainerPanelBottomTabs() {
  const pathname = usePathname() ?? "";
  const { attemptNavigate } = useCompanyLeave();

  return (
    <nav
      aria-label="Trener, telefon"
      className="fixed inset-x-0 bottom-0 z-20 flex border-t border-secondary bg-secondary sm:hidden"
    >
      {ITEMS.map((item) => {
        const current = item.match(pathname);
        return (
          <a
            key={item.href}
            href={item.href}
            aria-current={current ? "page" : undefined}
            className={cx(
              "flex min-h-11 flex-1 items-center justify-center px-2 py-3 text-center text-sm text-primary no-underline",
              current && "font-semibold shadow-[inset_0_-2px_0_0_var(--color-brand-solid)]",
            )}
            onClick={(event) => {
              event.preventDefault();
              attemptNavigate(item.href);
            }}
          >
            {item.label}
          </a>
        );
      })}
    </nav>
  );
}