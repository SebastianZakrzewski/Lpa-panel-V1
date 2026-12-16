"use client";

import type { ReactNode } from "react";

import type { AppRole } from "@/features/account/domain/app-role";
import { ShellRoleSwitcher } from "@/features/account/components/shell-role-switcher";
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
        "hidden min-h-0 shrink-0 flex-col self-stretch border-r border-secondary p-3 md:flex",
        trainer ? "w-64 bg-secondary" : "w-[var(--width-sidebar)] bg-tertiary",
        !trainer &&
          "transition-[width,padding] duration-160 ease-linear motion-reduce:transition-none",
        !trainer && railCollapsed && "lg:w-[var(--width-sidebar-collapsed)] lg:px-2",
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