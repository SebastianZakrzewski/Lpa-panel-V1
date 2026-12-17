"use client";

import type { FC, HTMLAttributes, ReactNode } from "react";

import { NavItemBase } from "@/lib/ui/components/application/app-navigation/sidebar-navigation-base";

type PanelNavLinkProps = {
  href: string;
  current: boolean;
  children: ReactNode;
  icon?: FC<HTMLAttributes<HTMLOrSVGElement>>;
  variant?: "lpa" | "trainer";
  onNavigate?: (href: string, event: React.MouseEvent) => void;
};

export function PanelNavLink({
  href,
  current,
  children,
  icon,
  variant = "lpa",
  onNavigate,
}: PanelNavLinkProps) {
  return (
    <NavItemBase
      type="link"
      variant={variant}
      href={href}
      icon={icon}
      current={current}
      truncate={false}
      onClick={
        onNavigate
          ? (event) => {
              if (!href.startsWith("#")) {
                event.preventDefault();
              }
              onNavigate(href, event);
            }
          : undefined
      }
    >
      {children}
    </NavItemBase>
  );
}