"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

import {
  ADMIN_COMMAND_MENU_BUTTON,
  ADMIN_COMMAND_MENU_TITLE,
  ADMIN_EXPORT_FAILED,
  ADMIN_EXPORT_SUMMARY,
  ADMIN_EXPORT_WORKSHOPS,
  ADMIN_FILTER_MISS,
  ADMIN_NAV_EXPORT,
  ADMIN_NAV_FACILITIES,
  ADMIN_NAV_MATRIX,
  ADMIN_NAV_OVERVIEW,
  ADMIN_NAV_TRAINERS,
} from "@/features/admin/domain/admin-messages";
import { Button } from "@/components/base/buttons/button";
import { downloadAdminExport } from "@/features/admin/components/admin-export-buttons";
import { parseAdminMonthSearchParam } from "@/features/admin/domain/admin-month-url";
import { Input } from "@/components/base/input/input";

const DESKTOP_MIN = 1024;

type CommandItem = {
  id: string;
  label: string;
  href?: string;
  disabled?: boolean;
  action?: () => void;
};

export function AdminCommandMenu() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [exportError, setExportError] = useState<string | null>(null);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia(`(min-width: ${DESKTOP_MIN}px)`).matches
      : false,
  );
  const openerRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const pathname = usePathname();
  const search = useSearchParams();
  const month = search.get("month");
  const monthQs = month ? `?month=${encodeURIComponent(month)}` : "";

  useEffect(() => {
    const mq = window.matchMedia(`(min-width: ${DESKTOP_MIN}px)`);
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
    openerRef.current?.focus();
  }, []);

  const runExport = useCallback(
    async (kind: "workshops" | "summary") => {
      if (!month) {
        return;
      }
      setExportError(null);
      try {
        await downloadAdminExport(kind, parseAdminMonthSearchParam(month));
        setOpen(false);
        setQuery("");
        setActiveIndex(0);
      } catch {
        setExportError(ADMIN_EXPORT_FAILED);
      }
    },
    [month],
  );

  const items: CommandItem[] = useMemo(
    () => [
      { id: "overview", label: ADMIN_NAV_OVERVIEW, href: `/admin${monthQs}` },
      { id: "matrix", label: ADMIN_NAV_MATRIX, href: `/admin/matrix${monthQs}` },
      { id: "trainers", label: ADMIN_NAV_TRAINERS, href: `/admin/trainers${monthQs}` },
      { id: "export", label: ADMIN_NAV_EXPORT, href: `/admin/export${monthQs}` },
      { id: "facilities", label: ADMIN_NAV_FACILITIES, href: `/admin/facilities` },
      {
        id: "export-workshops",
        label: ADMIN_EXPORT_WORKSHOPS,
        disabled: !month,
        action: () => runExport("workshops"),
      },
      {
        id: "export-summary",
        label: ADMIN_EXPORT_SUMMARY,
        disabled: !month,
        action: () => runExport("summary"),
      },
    ],
    [month, monthQs, runExport],
  );

  const filtered = items.filter((item) =>
    item.label.toLowerCase().includes(query.trim().toLowerCase()),
  );

  useEffect(() => {
    if (!isDesktop) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isDesktop]);

  useEffect(() => {
    if (!open) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActiveIndex((value) => Math.min(value + 1, Math.max(filtered.length - 1, 0)));
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        setActiveIndex((value) => Math.max(value - 1, 0));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, filtered.length, close]);

  if (!isDesktop) {
    return null;
  }

  return (
  <>
      <Button type="button" color="secondary" size="sm" onClick={() => setOpen(true)} ref={openerRef}>
        {ADMIN_COMMAND_MENU_BUTTON}
      </Button>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-8"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              close();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={ADMIN_COMMAND_MENU_TITLE}
            aria-labelledby={titleId}
            className="w-full max-w-lg rounded-xl bg-primary p-4 shadow-lg"
          >
            <h2 id={titleId} className="text-md font-semibold text-primary">
              {ADMIN_COMMAND_MENU_TITLE}
            </h2>
            <div className="mt-3">
              <Input
                autoFocus
                value={query}
                onChange={(value) => {
                  setQuery(value);
                  setActiveIndex(0);
                }}
                placeholder="Szukaj"
              />
            </div>
            <ul className="mt-3 max-h-80 overflow-auto" role="listbox">
              {filtered.length === 0 && (
                <li className="px-2 py-2 text-sm text-secondary" role="status">
                  {ADMIN_FILTER_MISS}
                </li>
              )}
              {filtered.map((item, index) => {
                const active = index === activeIndex;
                const optionClass = `h-auto w-full justify-start rounded-lg px-2 py-2 ${
                  active ? "bg-secondary" : ""
                }`;
                if (item.href && !item.disabled) {
                  return (
                    <li key={item.id} role="option" aria-selected={active}>
                      <Button
                        href={item.href}
                        color="tertiary"
                        size="sm"
                        className={optionClass}
                        onPress={() => close()}
                      >
                        {item.label}
                      </Button>
                    </li>
                  );
                }
                return (
                  <li key={item.id} role="option" aria-selected={active}>
                    <Button
                      type="button"
                      color="tertiary"
                      size="sm"
                      className={optionClass}
                      isDisabled={item.disabled}
                      onPress={() => {
                        void item.action?.();
                      }}
                    >
                      {item.label}
                    </Button>
                  </li>
                );
              })}
            </ul>
            {exportError && (
              <p role="alert" className="mt-2 text-sm text-error-primary">
                {exportError}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}