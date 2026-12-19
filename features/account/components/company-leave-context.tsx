"use client";

import { useRouter } from "next/navigation";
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

import { Button } from "@/components/base/buttons/button";
import {
  dispatchRouteNavigationCancel,
  dispatchRouteNavigationStart,
} from "@/lib/navigation/route-navigation-progress";

export type ReleaseBackGuardMode = "restore" | "beforeReplace";

/** Plain-object copy of `history.state` for guard push/replace; otherwise `{}`. */
export function companyLeaveGuardHistoryBase(state: unknown): Record<string, unknown> {
  if (state !== null && typeof state === "object" && !Array.isArray(state)) {
    return { ...(state as Record<string, unknown>) };
  }
  return {};
}

export function companyLeaveStateWithGuard(state: unknown): Record<string, unknown> {
  return { ...companyLeaveGuardHistoryBase(state), companyLeaveGuard: true };
}

export function companyLeaveStateWithoutGuard(state: unknown): Record<string, unknown> {
  const next = companyLeaveGuardHistoryBase(state);
  delete next.companyLeaveGuard;
  return next;
}

export function runLeaveGuardRelease(
  mode: ReleaseBackGuardMode,
  guardHistoryPushed: boolean,
  skipBackGuard: boolean,
  historyLike: Pick<History, "back" | "replaceState" | "state"> & {
    location: { href: string };
  },
  ignorePopState: { current: boolean },
): boolean {
  if (!guardHistoryPushed || skipBackGuard) {
    return false;
  }
  ignorePopState.current = true;
  if (mode === "restore") {
    historyLike.back();
  } else {
    historyLike.replaceState(
      companyLeaveStateWithoutGuard(historyLike.state),
      "",
      historyLike.location.href,
    );
  }
  queueMicrotask(() => {
    ignorePopState.current = false;
  });
  return true;
}

type CompanyLeaveContextValue = {
  setLeaveDirty: (dirty: boolean) => void;
  attemptNavigate: (href: string) => void;
  clearPendingLeave: () => void;
  /**
   * Drops the synthetic back-guard history entry.
   * - `restore`: clean-after-dirty with no navigation following; pops via `history.back()` (E01).
   * - `beforeReplace`: synchronous `replaceState` only, immediately before `router.replace`, so no duplicate entry remains and `router.replace` does not race `history.back()`.
   */
  releaseBackGuard: (mode: ReleaseBackGuardMode) => void;
  /** Ignore dirty signals until route changes (save redirect or confirmed shell leave). */
  beginConfirmedNavigation: () => void;
  /** Re-enable dirty tracking when the company form mounts again. */
  resetLeaveSuppress: () => void;
};

const CompanyLeaveContext = createContext<CompanyLeaveContextValue | null>(null);

export function CompanyLeaveProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [isDirty, setIsDirty] = useState(false);
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [pendingBack, setPendingBack] = useState(false);
  const [skipBackGuard, setSkipBackGuard] = useState(false);
  const guardHistoryPushedRef = useRef(false);
  const skipBackGuardRef = useRef(skipBackGuard);
  const suppressDirtyRef = useRef(false);
  const ignorePopStateRef = useRef(false);

  useEffect(() => {
    skipBackGuardRef.current = skipBackGuard;
  }, [skipBackGuard]);

  const releaseBackGuard = useCallback((mode: ReleaseBackGuardMode) => {
    const released = runLeaveGuardRelease(
      mode,
      guardHistoryPushedRef.current,
      skipBackGuardRef.current,
      {
        back: () => history.back(),
        replaceState: (...args) => history.replaceState(...args),
        state: history.state,
        location: window.location,
      },
      ignorePopStateRef,
    );
    if (released) {
      guardHistoryPushedRef.current = false;
    }
  }, []);

  const setLeaveDirty = useCallback(
    (dirty: boolean) => {
      if (suppressDirtyRef.current && dirty) {
        return;
      }
      if (!dirty && !suppressDirtyRef.current) {
        releaseBackGuard("restore");
      }
      setIsDirty(dirty);
      if (!dirty) {
        setSkipBackGuard(false);
      }
    },
    [releaseBackGuard],
  );

  const clearPendingLeave = useCallback(() => {
    setPendingHref(null);
    setPendingBack(false);
  }, []);

  const beginConfirmedNavigation = useCallback(() => {
    suppressDirtyRef.current = true;
  }, []);

  const resetLeaveSuppress = useCallback(() => {
    suppressDirtyRef.current = false;
  }, []);

  const attemptNavigate = useCallback(
    (href: string) => {
      if (!isDirty) {
        dispatchRouteNavigationStart(href);
        router.push(href);
        return;
      }
      dispatchRouteNavigationCancel();
      setPendingHref(href);
    },
    [isDirty, router],
  );

  useEffect(() => {
    if (!isDirty || skipBackGuard) {
      return;
    }
    const currentUrl = window.location.href;
    history.pushState(companyLeaveStateWithGuard(history.state), "", currentUrl);
    guardHistoryPushedRef.current = true;
    const onPopState = () => {
      if (ignorePopStateRef.current || skipBackGuardRef.current) {
        return;
      }
      history.pushState(companyLeaveStateWithGuard(history.state), "", currentUrl);
      setPendingBack(true);
    };
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("popstate", onPopState);
    };
  }, [isDirty, skipBackGuard]);

  const leaveOpen = Boolean(pendingHref || pendingBack);

  const confirmLeave = useCallback(() => {
    if (pendingBack) {
      setPendingBack(false);
      setSkipBackGuard(true);
      guardHistoryPushedRef.current = false;
      queueMicrotask(() => {
        history.go(-2);
      });
      return;
    }
    const href = pendingHref;
    setPendingHref(null);
    beginConfirmedNavigation();
    setLeaveDirty(false);
    if (href) {
      dispatchRouteNavigationStart(href);
      router.push(href);
    }
  }, [pendingBack, pendingHref, beginConfirmedNavigation, router, setLeaveDirty]);

  const value = useMemo(
    () => ({
      setLeaveDirty,
      attemptNavigate,
      clearPendingLeave,
      releaseBackGuard,
      beginConfirmedNavigation,
      resetLeaveSuppress,
    }),
    [
      setLeaveDirty,
      attemptNavigate,
      clearPendingLeave,
      releaseBackGuard,
      beginConfirmedNavigation,
      resetLeaveSuppress,
    ],
  );

  return (
    <CompanyLeaveContext.Provider value={value}>
      {children}
      {leaveOpen && (
        <div
          role="dialog"
          aria-modal
          aria-labelledby="shell-leave-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        >
          <div className="w-full max-w-sm rounded-xl bg-primary p-6 shadow-lg">
            <h2 id="shell-leave-title" className="text-lg font-semibold">
              Masz niezapisane zmiany.
            </h2>
            <div className="mt-4 flex gap-3">
              <Button
                type="button"
                color="secondary"
                onClick={() => {
                  dispatchRouteNavigationCancel();
                  setPendingHref(null);
                  setPendingBack(false);
                  setSkipBackGuard(false);
                }}
              >
                Zostań
              </Button>
              <Button type="button" onClick={confirmLeave}>
                Wyjdź
              </Button>
            </div>
          </div>
        </div>
      )}
    </CompanyLeaveContext.Provider>
  );
}

export function useCompanyLeave(): CompanyLeaveContextValue {
  const ctx = useContext(CompanyLeaveContext);
  if (!ctx) {
    throw new Error("useCompanyLeave must be used within CompanyLeaveProvider");
  }
  return ctx;
}