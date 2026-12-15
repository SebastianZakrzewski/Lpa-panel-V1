"use client";

import type { ReactNode } from "react";
import { useState } from "react";

import { Button } from "@/components/base/buttons/button";
import type { AppRole } from "@/features/account/domain/app-role";
import { AdminPanelSidebar } from "@/features/account/components/admin-panel-sidebar";
import { ShellRoleSwitcher } from "@/features/account/components/shell-role-switcher";

type AdminShellProps = {
  children: ReactNode;
  roles: AppRole[];
};

export function AdminShell({ children, roles }: AdminShellProps) {
  const [railCollapsed, setRailCollapsed] = useState(false);

  return (
    <div className="flex min-h-screen bg-secondary">
      <aside
        className={`hidden shrink-0 flex-col border-r border-secondary bg-secondary p-3 lg:flex ${
          railCollapsed
            ? "lg:w-0 lg:overflow-hidden lg:border-0 lg:p-0"
            : "w-[var(--width-sidebar)]"
        }`}
        aria-hidden={railCollapsed}
      >
        {!railCollapsed && (
          <>
            <AdminPanelSidebar />
            <div className="mt-auto pt-4">
              <ShellRoleSwitcher roles={roles} placement="rail" railCollapsed={railCollapsed} />
            </div>
          </>
        )}
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-secondary bg-primary px-4 py-3">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              color="link-gray"
              size="sm"
              className="hidden lg:inline-flex"
              onClick={() => setRailCollapsed((value) => !value)}
            >
              {railCollapsed ? "Pokaż panel boczny" : "Zwiń panel boczny"}
            </Button>
            <span className="text-sm font-semibold text-primary lg:hidden">Panel LPA</span>
          </div>
          <ShellRoleSwitcher roles={roles} placement="header" railCollapsed={railCollapsed} />
        </header>
        <main className="flex min-h-0 flex-1 flex-col">{children}</main>
      </div>
    </div>
  );
}