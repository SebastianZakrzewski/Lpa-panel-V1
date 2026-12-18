"use client";

import type { FC, HTMLAttributes, ReactNode } from "react";
import { useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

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
  const router = useRouter();
  const prefetchedRef = useRef(false);

  const prefetchRoute = useCallback(() => {
    if (prefetchedRef.current || href.startsWith("#")) {
      return;
    }
    prefetchedRef.current = true;
    void router.prefetch(href);
  }, [href, router]);

  useEffect(() => {
    if (href.startsWith("#")) {
      return;
    }
    const idleWindow = window as Window &
      typeof globalThis & {
        requestIdleCallback?: (callback: IdleRequestCallback) => number;
        cancelIdleCallback?: (handle: number) => void;
      };
    if (idleWindow.requestIdleCallback) {
      const idleId = idleWindow.requestIdleCallback(() => {
        prefetchRoute();
      });
      return () => {
        idleWindow.cancelIdleCallback?.(idleId);
      };
    }
    const timeoutId = window.setTimeout(prefetchRoute, 200);
    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [href, prefetchRoute]);

  return (
    <NavItemBase
      type="link"
      variant={variant}
      href={href}
      icon={icon}
      current={current}
      truncate={false}
      onHoverStart={prefetchRoute}
      onFocus={prefetchRoute}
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