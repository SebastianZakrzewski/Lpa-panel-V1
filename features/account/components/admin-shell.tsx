"use client";

import type { ReactNode } from "react";
import { useState } from "react";

import { Button } from "@/components/base/buttons/button";
import type { AppRole } from "@/features/account/domain/app-role";
import { AdminCommandMenu } from "@/features/admin/components/admin-command-menu";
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
        className={`hidden border-r border-secondary bg-primary sm:flex sm:flex-col ${
          railCollapsed
            ? "sm:w-0 sm:overflow-hidden sm:border-0"
            : "sm:w-[var(--width-sidebar)] sm:p-4"
        }`}
        aria-hidden={railCollapsed}
      >
        {!railCollapsed && (
          <>
            <p className="text-sm font-semibold text-primary">Administracja</p>
            <ShellRoleSwitcher roles={roles} placement="rail" />
          </>
        )}
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-secondary bg-primary px-4 py-3">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              color="link-gray"
              size="sm"
              className="hidden sm:inline-flex"
              onClick={() => setRailCollapsed((value) => !value)}
            >
              {railCollapsed ? "Pokaż panel boczny" : "Zwiń panel boczny"}
            </Button>
            <span className="text-sm font-semibold text-primary sm:hidden">Administracja</span>
          </div>
          <div className="flex items-center gap-3">
            <AdminCommandMenu />
            <ShellRoleSwitcher roles={roles} placement="header" railCollapsed={railCollapsed} />
          </div>
        </header>
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}