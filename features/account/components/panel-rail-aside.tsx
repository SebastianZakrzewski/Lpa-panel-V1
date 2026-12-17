"use client";

import type { ReactNode } from "react";

import type { AppRole } from "@/features/account/domain/app-role";
import { ShellRoleSwitcher } from "@/features/account/components/shell-role-switcher";
import {
  TRAINER_SHELL_CHROME_BG_CLASS,
  TRAINER_SHELL_RAIL_BORDER_CLASS,
} from "@/features/report/components/trainer-hub-page-layout";
import { cx } from "@/utils/cx";

type PanelRailAsideProps = {
  railCollapsed: boolean;
  roles: AppRole[];
  children: ReactNode;
  tone?: "admin" | "trainer";
};

export function PanelRailAside({
  railCollapsed,
  roles,
  children,
  tone = "admin",
}: PanelRailAsideProps) {
  const trainer = tone === "trainer";

  return (
    <aside
      data-rail-collapsed={railCollapsed ? "" : undefined}
      className={cx(
        "hidden min-h-0 shrink-0 flex-col p-3 md:flex",
        trainer
          ? cx(
              "sticky top-12 z-10 h-[calc(100dvh-3rem)] w-64 overflow-hidden",
              TRAINER_SHELL_CHROME_BG_CLASS,
              TRAINER_SHELL_RAIL_BORDER_CLASS,
            )
          : [
              "w-[var(--width-sidebar)] self-stretch border-r border-secondary bg-tertiary",
              "transition-[width,padding] duration-160 ease-linear motion-reduce:transition-none",
              railCollapsed && "lg:w-[var(--width-sidebar-collapsed)] lg:px-2",
            ],
      )}
    >
      {children}
      {!trainer ? (
        <div className={cx("mt-auto pt-4", railCollapsed && "lg:hidden")}>
          <ShellRoleSwitcher roles={roles} placement="rail" railCollapsed={railCollapsed} />
        </div>
      ) : null}
    </aside>
  );
}