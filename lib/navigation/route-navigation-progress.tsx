"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useSearchParams } from "next/navigation";

import { cx } from "@/utils/cx";

import {
  isInternalPanelHref,
  isModifiedNavigationClick,
  isSameDocumentNavigation,
  shouldStartRouteNavigationProgress,
} from "@/lib/navigation/route-navigation-progress-helpers";

const NAVIGATION_STALL_MS = 30_000;

type RouteNavigationProgressContextValue = {
  startRouteNavigationProgress: (href: string) => void;
};

const RouteNavigationProgressContext =
  createContext<RouteNavigationProgressContextValue | null>(null);

export function useRouteNavigationProgress(): RouteNavigationProgressContextValue {
  const value = useContext(RouteNavigationProgressContext);
  if (!value) {
    throw new Error("useRouteNavigationProgress must be used within RouteNavigationProgressProvider");
  }
  return value;
}

function RouteNavigationProgressBar({ active }: { active: boolean }) {
  if (!active) {
    return null;
  }
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] overflow-hidden">
      <div
        role="progressbar"
        aria-label="Ładowanie strony"
        aria-valuemin={0}
        aria-valuemax={100}
        className={cx(
          "h-full w-full origin-left scale-x-50 animate-pulse bg-brand-solid",
          "motion-reduce:animate-none",
        )}
      />
    </div>
  );
}

type ActiveNavigationProps = {
  routeKey: string;
  registerStart: (start: (href: string) => void) => void;
};

function ActiveRouteNavigation({ routeKey, registerStart }: ActiveNavigationProps) {
  const [active, setActive] = useState(false);
  const stallTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearStallTimer = useCallback(() => {
    if (stallTimerRef.current) {
      clearTimeout(stallTimerRef.current);
      stallTimerRef.current = null;
    }
  }, []);

  const start = useCallback(
    (href: string) => {
      if (!isInternalPanelHref(href)) {
        return;
      }
      clearStallTimer();
      setActive(true);
      stallTimerRef.current = setTimeout(() => {
        setActive(false);
        stallTimerRef.current = null;
      }, NAVIGATION_STALL_MS);
    },
    [clearStallTimer],
  );

  useEffect(() => {
    registerStart(start);
    return () => {
      registerStart(() => {});
      clearStallTimer();
    };
  }, [registerStart, start, clearStallTimer, routeKey]);

  return <RouteNavigationProgressBar active={active} />;
}

export function RouteNavigationProgressProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "";
  const searchParams = useSearchParams();
  const startRef = useRef<(href: string) => void>(() => {});
  const routeKey = `${pathname}?${searchParams.toString()}`;

  const registerStart = useCallback((start: (href: string) => void) => {
    startRef.current = start;
  }, []);

  const startRouteNavigationProgress = useCallback((href: string) => {
    startRef.current(href);
  }, []);

  const contextValue = useMemo(
    () => ({ startRouteNavigationProgress }),
    [startRouteNavigationProgress],
  );

  useEffect(() => {
    function onDocumentClick(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }
      const anchor = target.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) {
        return;
      }
      const href = anchor.getAttribute("href");
      if (!href) {
        return;
      }
      const click = {
        metaKey: event.metaKey,
        ctrlKey: event.ctrlKey,
        shiftKey: event.shiftKey,
        altKey: event.altKey,
        button: event.button,
        defaultPrevented: event.defaultPrevented,
      };
      if (
        !shouldStartRouteNavigationProgress({
          href,
          pathname,
          searchParams,
          click,
        })
      ) {
        return;
      }
      startRef.current(href);
    }

    document.addEventListener("click", onDocumentClick, true);
    return () => {
      document.removeEventListener("click", onDocumentClick, true);
    };
  }, [pathname, searchParams]);

  useEffect(() => {
    function onProgrammaticStart(event: Event) {
      const detail = (event as CustomEvent<{ href?: string }>).detail;
      const href = detail?.href;
      if (!href || !isInternalPanelHref(href)) {
        return;
      }
      if (isSameDocumentNavigation(href, pathname, searchParams)) {
        return;
      }
      startRef.current(href);
    }
    window.addEventListener("lpa:route-navigation-start", onProgrammaticStart);
    return () => {
      window.removeEventListener("lpa:route-navigation-start", onProgrammaticStart);
    };
  }, [pathname, searchParams]);

  return (
    <RouteNavigationProgressContext.Provider value={contextValue}>
      <ActiveRouteNavigation
        key={routeKey}
        routeKey={routeKey}
        registerStart={registerStart}
      />
      {children}
    </RouteNavigationProgressContext.Provider>
  );
}

export function dispatchRouteNavigationStart(href: string): void {
  if (typeof window === "undefined") {
    return;
  }
  window.dispatchEvent(new CustomEvent("lpa:route-navigation-start", { detail: { href } }));
}

export { isModifiedNavigationClick };