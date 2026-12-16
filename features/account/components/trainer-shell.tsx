"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";

import type { AppRole } from "@/features/account/domain/app-role";
import type { TrainerShellAccount } from "@/features/account/domain/trainer-shell-account";
import { PanelRailAside } from "@/features/account/components/panel-rail-aside";
import { TrainerPanelSidebar } from "@/features/account/components/trainer-panel-sidebar";
import { TrainerTopBar } from "@/features/account/components/trainer-top-bar";
import { TRAINER_HUB_MAIN_CLASS } from "@/features/report/components/trainer-hub-page-layout";

type TrainerShellProps = {
  children: ReactNode;
  roles: AppRole[];
  account: TrainerShellAccount;
  isTrainerHubRoute: boolean;
};

export function TrainerShell({ children, roles, account, isTrainerHubRoute }: TrainerShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <div className="flex min-h-screen flex-col bg-secondary">
      <TrainerTopBar
        roles={roles}
        account={account}
        menuOpen={menuOpen}
        onOpenMenu={() => setMenuOpen(true)}
      />
      <div className="flex min-h-0 flex-1">
        <PanelRailAside railCollapsed={false} roles={roles} tone="trainer">
          <TrainerPanelSidebar />
        </PanelRailAside>
        <div className="flex min-w-0 flex-1 flex-col bg-white">
          <main
            className={`w-full flex-1 ${
              isTrainerHubRoute
                ? TRAINER_HUB_MAIN_CLASS
                : "mx-auto w-full max-w-[992px] flex-1 px-6 py-6"
            }`}
          >
            {children}
          </main>
        </div>
      </div>
      {menuOpen ? (
        <div className="fixed inset-0 z-30 md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/20"
            aria-label="Zamknij menu"
            onClick={() => setMenuOpen(false)}
          />
          <div
            id="trainer-mobile-nav"
            role="dialog"
            aria-label="Menu"
            className="absolute inset-y-0 left-0 flex w-64 flex-col bg-secondary p-3 pt-14"
          >
            <TrainerPanelSidebar onNavigate={() => setMenuOpen(false)} />
          </div>
        </div>
      ) : null}
    </div>
  );
}