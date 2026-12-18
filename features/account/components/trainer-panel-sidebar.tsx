"use client";

import { Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";

import type { AppRole } from "@/features/account/domain/app-role";
import type { TrainerShellAccount } from "@/features/account/domain/trainer-shell-account";
import { useCompanyLeave } from "@/features/account/components/company-leave-context";
import { PanelNavLink } from "@/features/account/components/panel-nav-link";
import { TrainerAccountMenu } from "@/features/account/components/trainer-account-menu";
import { isTrainerPanelNavItemActive } from "@/features/account/trainer-panel-nav-active";
import { TRAINER_PANEL_NAV_ITEMS } from "@/features/account/trainer-panel-nav-items";

type TrainerPanelSidebarProps = {
  account: TrainerShellAccount;
  roles: AppRole[];
  onNavigate?: () => void;
};

function isFacilityRecord(pathname: string): boolean {
  return pathname.startsWith("/facilities/") && pathname !== "/facilities";
}

function TrainerPanelSidebarNav({ account, roles, onNavigate }: TrainerPanelSidebarProps) {
  const pathname = usePathname() ?? "";
  const searchParams = useSearchParams();
  const { attemptNavigate } = useCompanyLeave();
  const facilityRecord = isFacilityRecord(pathname);

  function go(href: string, event: React.MouseEvent) {
    event.preventDefault();
    onNavigate?.();
    attemptNavigate(href);
  }

  return (
    <nav aria-label="Trener" className="flex h-full min-h-0 flex-1 flex-col">
      <ul className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto">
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
        {!facilityRecord
          ? TRAINER_PANEL_NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <PanelNavLink
                  href={item.href}
                  icon={item.icon}
                  variant="trainer"
                  current={isTrainerPanelNavItemActive(item, { pathname, searchParams })}
                  onNavigate={go}
                >
                  {item.label}
                </PanelNavLink>
              </li>
            ))
          : null}
      </ul>
      <div className="mt-2 shrink-0 border-t border-black/10 pt-2">
        <TrainerAccountMenu
          account={account}
          roles={roles}
          placement="rail"
          onNavigate={onNavigate}
        />
      </div>
    </nav>
  );
}

export function TrainerPanelSidebar(props: TrainerPanelSidebarProps) {
  return (
    <Suspense fallback={null}>
      <TrainerPanelSidebarNav {...props} />
    </Suspense>
  );
}