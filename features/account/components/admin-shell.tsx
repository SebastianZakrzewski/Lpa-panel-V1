"use client";

import type { ReactNode } from "react";
import { Suspense, useState } from "react";
import Link from "next/link";

import type { AppRole } from "@/features/account/domain/app-role";
import { AdminPanelSidebar } from "@/features/account/components/admin-panel-sidebar";
import { ShellRoleSwitcher } from "@/features/account/components/shell-role-switcher";
import {
  TRAINER_SHELL_CANVAS_BG_CLASS,
  TRAINER_SHELL_CHROME_BG_CLASS,
  TRAINER_SHELL_HAIRLINE_BORDER_COLOR_CLASS,
  TRAINER_SHELL_RAIL_BORDER_CLASS,
} from "@/features/report/components/trainer-hub-page-layout";
import { focusRingClassName } from "@/lib/ui/focus-ring";
import { SkipToMainLink } from "@/components/ui/skip-to-main-link";
import { RouteNavigationProgressProvider } from "@/lib/navigation/route-navigation-progress";
import { cx } from "@/utils/cx";

type AdminShellProps = {
  children: ReactNode;
  roles: AppRole[];
};

export function AdminShell({ children, roles }: AdminShellProps) {
  const [railCollapsed, setRailCollapsed] = useState(false);

  return (
    <Suspense fallback={null}>
      <RouteNavigationProgressProvider>
    <div className={cx("flex min-h-screen flex-col", TRAINER_SHELL_CHROME_BG_CLASS)}>
      <SkipToMainLink />
      <header
        className={cx(
          "sticky top-0 z-20 flex h-12 shrink-0 items-center gap-3 border-b px-4 md:px-6",
          TRAINER_SHELL_CHROME_BG_CLASS,
          TRAINER_SHELL_HAIRLINE_BORDER_COLOR_CLASS,
        )}
      >
        <Link href="/admin" className="flex min-w-0 items-center gap-2.5 text-primary no-underline">
          <img src="/images/brand/lpa-mark.png" alt="" className="h-8 w-auto shrink-0" />
          <span className="truncate font-display text-[17px] font-medium leading-none tracking-[-0.03em]">
            Panel LifePlan Academy
          </span>
        </Link>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          <button
            type="button"
            className={cx(
              focusRingClassName,
              "hidden h-8 items-center rounded-lg px-2.5 text-[13px] font-medium text-secondary hover:bg-black/5 lg:inline-flex",
            )}
            onClick={() => setRailCollapsed((value) => !value)}
          >
            {railCollapsed ? "Pokaż panel boczny" : "Zwiń panel boczny"}
          </button>
          <ShellRoleSwitcher roles={roles} placement="header" railCollapsed={railCollapsed} />
        </div>
      </header>
      <div className="flex min-h-0 flex-1">
        <aside
          className={cx(
            "hidden min-h-0 shrink-0 flex-col p-3 sm:flex",
            "sticky top-12 z-10 h-[calc(100dvh-3rem)] w-64 overflow-hidden",
            TRAINER_SHELL_CHROME_BG_CLASS,
            TRAINER_SHELL_RAIL_BORDER_CLASS,
            railCollapsed && "lg:hidden",
          )}
          aria-hidden={railCollapsed || undefined}
        >
          {!railCollapsed ? (
            <>
              <AdminPanelSidebar />
              <div className="mt-auto shrink-0 border-t border-black/10 pt-2">
                <ShellRoleSwitcher roles={roles} placement="rail" railCollapsed={railCollapsed} />
              </div>
            </>
          ) : null}
        </aside>
        <div className={cx("flex min-w-0 flex-1 flex-col", TRAINER_SHELL_CANVAS_BG_CLASS)}>
          <main id="main-content" className="flex min-h-0 flex-1 flex-col">
            {children}
          </main>
        </div>
      </div>
    </div>
      </RouteNavigationProgressProvider>
    </Suspense>
  );
}
