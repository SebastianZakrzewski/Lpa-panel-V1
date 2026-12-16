"use client";

import { usePathname } from "next/navigation";

import { useCompanyLeave } from "@/features/account/components/company-leave-context";
import { PanelNavLink } from "@/features/account/components/panel-nav-link";
import { TRAINER_PANEL_NAV_ITEMS } from "@/features/account/trainer-panel-nav-items";

type TrainerPanelSidebarProps = {
  onNavigate?: () => void;
};

function isFacilityRecord(pathname: string): boolean {
  return pathname.startsWith("/facilities/") && pathname !== "/facilities";
}

export function TrainerPanelSidebar({ onNavigate }: TrainerPanelSidebarProps) {
  const pathname = usePathname() ?? "";
  const { attemptNavigate } = useCompanyLeave();
  const facilityRecord = isFacilityRecord(pathname);
  const company = pathname.startsWith("/company");

  function go(href: string, event: React.MouseEvent) {
    event.preventDefault();
    onNavigate?.();
    attemptNavigate(href);
  }

  return (
    <nav aria-label="Trener" className="flex flex-1 flex-col gap-1">
      <ul className="flex flex-col gap-1">
        {facilityRecord ? (
          <>
            <li>
              <PanelNavLink href="/facilities" current={false} variant="trainer" onNavigate={go}>
                Wróć do placówek
              </PanelNavLink>
            </li>
            <li>
              <PanelNavLink href="#facility-data-heading" current={false} variant="trainer">
                Dane placówki
              </PanelNavLink>
            </li>
            <li>
              <PanelNavLink href="#facility-contact-heading" current={false} variant="trainer">
                Kontakt
              </PanelNavLink>
            </li>
          </>
        ) : null}
        {company ? (
          <>
            <li>
              <PanelNavLink href="/pulpit" current={false} variant="trainer" onNavigate={go}>
                Wróć do pulpitu
              </PanelNavLink>
            </li>
            <li>
              <PanelNavLink href="#company-fields" current={false} variant="trainer">
                Dane firmy
              </PanelNavLink>
            </li>
          </>
        ) : null}
        {!facilityRecord && !company
          ? TRAINER_PANEL_NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <PanelNavLink
                  href={item.href}
                  icon={item.icon}
                  variant="trainer"
                  current={item.match(pathname)}
                  onNavigate={go}
                >
                  {item.label}
                </PanelNavLink>
              </li>
            ))
          : null}
      </ul>
    </nav>
  );
}