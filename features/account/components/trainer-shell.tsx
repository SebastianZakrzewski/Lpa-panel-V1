"use client";

import type { ReactNode } from "react";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { X as CloseIcon } from "@untitledui/icons";

import type { AppRole } from "@/features/account/domain/app-role";
import type { TrainerShellAccount } from "@/features/account/domain/trainer-shell-account";
import { PanelRailAside } from "@/features/account/components/panel-rail-aside";
import { TrainerPanelSidebar } from "@/features/account/components/trainer-panel-sidebar";
import { TrainerTopBar } from "@/features/account/components/trainer-top-bar";
import {
  TRAINER_HUB_MAIN_CLASS,
  TRAINER_SHELL_CANVAS_BG_CLASS,
  TRAINER_SHELL_CHROME_BG_CLASS,
} from "@/features/report/components/trainer-hub-page-layout";
import { focusRingClassName } from "@/lib/ui/focus-ring";
import { SkipToMainLink } from "@/components/ui/skip-to-main-link";
import { RouteNavigationProgressProvider } from "@/lib/navigation/route-navigation-progress";
import { cx } from "@/utils/cx";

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
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  return (
    <Suspense fallback={null}>
      <RouteNavigationProgressProvider>
    <div className={cx("flex min-h-screen flex-col", TRAINER_SHELL_CHROME_BG_CLASS)}>
      <SkipToMainLink />
      <TrainerTopBar
        roles={roles}
        menuOpen={menuOpen}
        onToggleMenu={() => setMenuOpen((open) => !open)}
      />
      <div className="flex min-h-0 flex-1">
        <PanelRailAside railCollapsed={false} roles={roles} tone="trainer">
          <TrainerPanelSidebar account={account} roles={roles} />
        </PanelRailAside>
        <div className={cx("flex min-w-0 flex-1 flex-col", TRAINER_SHELL_CANVAS_BG_CLASS)}>
          <main
            id="main-content"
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
        <div
          id="trainer-mobile-nav"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={cx(
            "fixed inset-0 z-50 flex h-dvh min-h-0 w-full flex-col md:hidden",
            TRAINER_SHELL_CHROME_BG_CLASS,
          )}
        >
          <div className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-black/10 px-4">
            <Link href="/pulpit" className="flex min-w-0 items-center gap-2.5 text-primary no-underline" onClick={() => setMenuOpen(false)}>
              <img src="/images/brand/lpa-mark.png" alt="" className="h-8 w-auto shrink-0" />
              <span className="truncate font-display text-[17px] font-medium leading-none tracking-[-0.03em]">
                Panel LifePlan Academy
              </span>
            </Link>
            <button
              type="button"
              className={cx(
                focusRingClassName,
                "inline-flex size-8 items-center justify-center rounded-lg text-primary hover:bg-black/5",
              )}
              aria-label="Zamknij menu"
              onClick={() => setMenuOpen(false)}
            >
              <CloseIcon className="size-5" aria-hidden />
            </button>
          </div>
          <div className="flex min-h-0 flex-1 flex-col px-3 pb-3">
            <TrainerPanelSidebar
              account={account}
              roles={roles}
              onNavigate={() => setMenuOpen(false)}
            />
          </div>
        </div>
      ) : null}
    </div>
      </RouteNavigationProgressProvider>
    </Suspense>
  );
}