"use client";

import { Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";

import { useCompanyLeave } from "@/features/account/components/company-leave-context";
import { isTrainerPanelNavItemActive } from "@/features/account/trainer-panel-nav-active";
import { TRAINER_PANEL_NAV_ITEMS } from "@/features/account/trainer-panel-nav-items";
import { focusRingClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

function TrainerPanelBottomTabsNav() {
  const pathname = usePathname() ?? "";
  const searchParams = useSearchParams();
  const { attemptNavigate } = useCompanyLeave();

  return (
    <nav
      aria-label="Trener, telefon"
      className="fixed inset-x-0 bottom-0 z-20 flex border-t border-secondary bg-secondary sm:hidden"
    >
      {TRAINER_PANEL_NAV_ITEMS.map((item) => {
        const current = isTrainerPanelNavItemActive(item, { pathname, searchParams });
        return (
          <a
            key={item.href}
            href={item.href}
            aria-current={current ? "page" : undefined}
            className={cx(
              focusRingClassName,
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

export function TrainerPanelBottomTabs() {
  return (
    <Suspense fallback={null}>
      <TrainerPanelBottomTabsNav />
    </Suspense>
  );
}