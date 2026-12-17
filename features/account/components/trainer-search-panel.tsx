"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { SearchLg } from "@untitledui/icons";

import { useCompanyLeave } from "@/features/account/components/company-leave-context";
import { TRAINER_PANEL_NAV_ITEMS } from "@/features/account/trainer-panel-nav-items";
import { Dialog, Modal, ModalOverlay } from "@/lib/ui/components/application/modals/modal";
import { focusRingClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};

const SEARCH_KEYWORDS: Record<string, string> = {
  "/pulpit": "pulpit start",
  "/reports": "raporty raport",
  "/months": "warsztaty miesiące",
  "/facilities": "placówki placowka",
  "/settlements": "rozliczenia faktura",
  "/company": "profil firma",
};

function normalizeQuery(value: string): string {
  return value.trim().toLocaleLowerCase("pl-PL");
}

export function TrainerSearchPanel({ isOpen, onOpenChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const { attemptNavigate } = useCompanyLeave();

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const id = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(id);
  }, [isOpen]);

  function handleOpenChange(open: boolean) {
    if (!open) {
      setQuery("");
    }
    onOpenChange(open);
  }

  const results = useMemo(() => {
    const needle = normalizeQuery(query);
    if (needle === "") {
      return TRAINER_PANEL_NAV_ITEMS;
    }
    return TRAINER_PANEL_NAV_ITEMS.filter((item) => {
      const haystack = `${item.label} ${SEARCH_KEYWORDS[item.href] ?? ""}`.toLocaleLowerCase("pl-PL");
      return haystack.includes(needle);
    });
  }, [query]);

  function go(href: string) {
    onOpenChange(false);
    attemptNavigate(href);
  }

  return (
    <ModalOverlay
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      isDismissable
      className="sm:items-start sm:pt-[12vh]"
    >
      <Modal className="max-w-lg overflow-hidden rounded-xl border border-black/10 bg-white p-0 shadow-[0_8px_28px_rgba(0,0,0,0.08)]">
        <Dialog className="p-0" aria-label="Szukaj w panelu">
          <div className="flex items-center gap-2 border-b border-secondary px-3 py-2">
            <SearchLg className="size-5 shrink-0 text-fg-quaternary" aria-hidden />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Szukaj sekcji panelu…"
              autoComplete="off"
              className={cx(
                focusRingClassName,
                "h-9 w-full min-w-0 border-0 bg-transparent text-[13px] font-medium leading-5 text-primary outline-none placeholder:font-normal placeholder:text-tertiary",
              )}
            />
          </div>
          <ul className="max-h-[min(360px,50vh)] overflow-y-auto p-2" role="listbox" aria-label="Wyniki">
            {results.length === 0 ? (
              <li className="px-3 py-6 text-center text-sm text-tertiary">Brak wyników</li>
            ) : (
              results.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.href} role="presentation">
                    <button
                      type="button"
                      role="option"
                      aria-selected={false}
                      className={cx(
                        focusRingClassName,
                        "flex h-9 w-full items-center gap-3 rounded-lg px-2 text-left text-sm font-medium text-primary hover:bg-tertiary",
                      )}
                      onClick={() => go(item.href)}
                    >
                      <Icon className="size-5 shrink-0 text-fg-quaternary" aria-hidden />
                      {item.label}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}