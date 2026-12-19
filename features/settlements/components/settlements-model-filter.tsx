"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import type { SettlementBillingModelFilter } from "@/features/settlements/domain/settlement-ledger";
import {
  SETTLEMENTS_FILTER_ALL,
  SETTLEMENTS_FILTER_LABEL,
} from "@/features/settlements/domain/settlement-messages";
import { MODEL_SELECT_LABELS } from "@/features/report/domain/workshop-report";
import { cx } from "@/utils/cx";

const FILTER_OPTIONS: { value: SettlementBillingModelFilter; label: string }[] = [
  { value: "all", label: SETTLEMENTS_FILTER_ALL },
  { value: "kf", label: MODEL_SELECT_LABELS.kf },
  { value: "own_paid", label: MODEL_SELECT_LABELS.own_paid },
  { value: "own_unpaid", label: MODEL_SELECT_LABELS.own_unpaid },
];

export function SettlementsModelFilter() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const current =
    searchParams.get("model") === "kf" ||
    searchParams.get("model") === "own_paid" ||
    searchParams.get("model") === "own_unpaid"
      ? (searchParams.get("model") as SettlementBillingModelFilter)
      : "all";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-tertiary">{SETTLEMENTS_FILTER_LABEL}</span>
      <div className="flex flex-wrap gap-2">
        {FILTER_OPTIONS.map((option) => {
          const active = current === option.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              className={cx(
                "rounded-lg border px-3 py-1.5 text-sm transition-colors",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-black/10 bg-primary-foreground text-secondary hover:bg-secondary",
              )}
              onClick={() => {
                const params = new URLSearchParams(searchParams.toString());
                if (option.value === "all") {
                  params.delete("model");
                } else {
                  params.set("model", option.value);
                }
                const query = params.toString();
                router.replace(query ? `${pathname}?${query}` : pathname);
              }}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}