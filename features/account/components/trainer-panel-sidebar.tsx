"use client";

import { usePathname } from "next/navigation";

import { useCompanyLeave } from "@/features/account/components/company-leave-context";
import { PanelNavLink } from "@/features/account/components/panel-nav-link";
import { TRAINER_PANEL_NAV_ITEMS } from "@/features/account/trainer-panel-nav-items";

export function TrainerPanelSidebar() {
  const pathname = usePathname() ?? "";
  const { attemptNavigate } = useCompanyLeave();

  return (
    <nav aria-label="Trener" className="flex flex-1 flex-col gap-1">
      <p className="mb-6 px-3 text-sm font-semibold text-primary">Panel LPA</p>
      <ul className="flex flex-col gap-1">
        {TRAINER_PANEL_NAV_ITEMS.map((item) => (
          <li key={item.href}>
            <PanelNavLink
              href={item.href}
              current={item.match(pathname)}
              onNavigate={(href, event) => {
                event.preventDefault();
                attemptNavigate(href);
              }}
            >
              {item.label}
            </PanelNavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}