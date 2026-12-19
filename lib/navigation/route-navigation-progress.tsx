"use client";

import {
  createContext,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type ReactNode,
} from "react";
import { usePathname, useSearchParams } from "next/navigation";

import { cx } from "@/utils/cx";

import {
  isInternalPanelHref,
  isProgressNavigationAnchor,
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
  registerCancel: (cancel: () => void) => void;
};

function ActiveRouteNavigation({ routeKey, registerStart, registerCancel }: ActiveNavigationProps) {
  const [active, setActive] = useState(false);
  const stallTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearStallTimer = useCallback(() => {
    if (stallTimerRef.current) {
      clearTimeout(stallTimerRef.current);
      stallTimerRef.current = null;
    }
  }, []);

  const cancel = useCallback(() => {
    clearStallTimer();
    setActive(false);
  }, [clearStallTimer]);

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
    registerCancel(cancel);
    return () => {
      registerStart(() => {});
      registerCancel(() => {});
      clearStallTimer();
    };
  }, [registerStart, registerCancel, start, cancel, clearStallTimer, routeKey]);

  return <RouteNavigationProgressBar active={active} />;
}

type RouteNavigationSearchListenerProps = {
  pathname: string;
  startRef: MutableRefObject<(href: string) => void>;
  cancelRef: MutableRefObject<() => void>;
  registerStart: (start: (href: string) => void) => void;
  registerCancel: (cancel: () => void) => void;
};

function RouteNavigationSearchListener({
  pathname,
  startRef,
  cancelRef,
  registerStart,
  registerCancel,
}: RouteNavigationSearchListenerProps) {
  const searchParams = useSearchParams();
  const routeKey = `${pathname}?${searchParams.toString()}`;

  useEffect(() => {
    function onDocumentClick(event: MouseEvent) {
      if (event.defaultPrevented) {
        return;
      }
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }
      const anchor = target.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) {
        return;
      }
      if (!isProgressNavigationAnchor(anchor)) {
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

    document.addEventListener("click", onDocumentClick);
    return () => {
      document.removeEventListener("click", onDocumentClick);
    };
  }, [pathname, searchParams, startRef]);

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
    function onProgrammaticCancel() {
      cancelRef.current();
    }
    window.addEventListener("lpa:route-navigation-start", onProgrammaticStart);
    window.addEventListener("lpa:route-navigation-cancel", onProgrammaticCancel);
    return () => {
      window.removeEventListener("lpa:route-navigation-start", onProgrammaticStart);
      window.removeEventListener("lpa:route-navigation-cancel", onProgrammaticCancel);
    };
  }, [pathname, searchParams, startRef, cancelRef]);

  return (
    <ActiveRouteNavigation
      key={routeKey}
      routeKey={routeKey}
      registerStart={registerStart}
      registerCancel={registerCancel}
    />
  );
}

export function RouteNavigationProgressProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "";
  const startRef = useRef<(href: string) => void>(() => {});
  const cancelRef = useRef<() => void>(() => {});

  const registerStart = useCallback((start: (href: string) => void) => {
    startRef.current = start;
  }, []);

  const registerCancel = useCallback((cancel: () => void) => {
    cancelRef.current = cancel;
  }, []);

  const startRouteNavigationProgress = useCallback((href: string) => {
    startRef.current(href);
  }, []);

  const contextValue = useMemo(
    () => ({ startRouteNavigationProgress }),
    [startRouteNavigationProgress],
  );

  return (
    <RouteNavigationProgressContext.Provider value={contextValue}>
      <Suspense fallback={null}>
        <RouteNavigationSearchListener
          pathname={pathname}
          startRef={startRef}
          cancelRef={cancelRef}
          registerStart={registerStart}
          registerCancel={registerCancel}
        />
      </Suspense>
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

export function dispatchRouteNavigationCancel(): void {
  if (typeof window === "undefined") {
    return;
  }
  window.dispatchEvent(new CustomEvent("lpa:route-navigation-cancel"));
}