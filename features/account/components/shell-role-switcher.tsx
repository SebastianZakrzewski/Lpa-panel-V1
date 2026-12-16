"use client";

import type { AppRole } from "@/features/account/domain/app-role";
import { showRoleSwitcher } from "@/features/account/domain/app-role";
import { RoleSwitcher } from "@/features/account/components/role-switcher";

type ShellRoleSwitcherProps = {
  roles: AppRole[];
  placement: "header" | "rail";
  railCollapsed?: boolean;
  className?: string;
};

export function ShellRoleSwitcher({
  roles,
  placement,
  railCollapsed = false,
  className = "",
}: ShellRoleSwitcherProps) {
  if (!showRoleSwitcher(new Set(roles))) {
    return null;
  }

  if (placement === "rail") {
    if (railCollapsed) {
      return null;
    }
    return <RoleSwitcher placement="rail" className={className} />;
  }

  if (railCollapsed) {
    return (
      <div className={className}>
        <RoleSwitcher placement="header" />
      </div>
    );
  }

  return (
    <div className={`lg:hidden ${className}`}>
      <RoleSwitcher placement="header" />
    </div>
  );
}