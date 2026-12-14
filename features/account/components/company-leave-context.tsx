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

type CompanyLeaveContextValue = {
  setLeaveDirty: (dirty: boolean) => void;
  attemptNavigate: (href: string) => void;
  clearPendingLeave: () => void;
  /** Drops the synthetic guard history entry without leaving the page (e.g. before save redirect). */
  releaseBackGuard: () => void;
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

  useEffect(() => {
    skipBackGuardRef.current = skipBackGuard;
  }, [skipBackGuard]);

  const setLeaveDirty = useCallback((dirty: boolean) => {
    setIsDirty(dirty);
    if (!dirty) {
      setSkipBackGuard(false);
    }
  }, []);

  const clearPendingLeave = useCallback(() => {
    setPendingHref(null);
    setPendingBack(false);
  }, []);

  const releaseBackGuard = useCallback(() => {
    if (guardHistoryPushedRef.current && !skipBackGuardRef.current) {
      guardHistoryPushedRef.current = false;
      history.back();
    }
  }, []);

  const attemptNavigate = useCallback(
    (href: string) => {
      if (!isDirty) {
        router.push(href);
        return;
      }
      setPendingHref(href);
    },
    [isDirty, router],
  );

  useEffect(() => {
    if (!isDirty || skipBackGuard) {
      return;
    }
    const currentUrl = window.location.href;
    history.pushState({ companyLeaveGuard: true }, "", currentUrl);
    guardHistoryPushedRef.current = true;
    const onPopState = () => {
      history.pushState({ companyLeaveGuard: true }, "", currentUrl);
      setPendingBack(true);
    };
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("popstate", onPopState);
      if (guardHistoryPushedRef.current && !skipBackGuardRef.current) {
        guardHistoryPushedRef.current = false;
        history.back();
      }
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
    setIsDirty(false);
    if (href) {
      router.push(href);
    }
  }, [pendingBack, pendingHref, router]);

  const value = useMemo(
    () => ({
      setLeaveDirty,
      attemptNavigate,
      clearPendingLeave,
      releaseBackGuard,
    }),
    [setLeaveDirty, attemptNavigate, clearPendingLeave, releaseBackGuard],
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