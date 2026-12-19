import { describe, expect, it } from "vitest";

import {
  buildSettlementLedger,
  filterSettlementLinesByBillingModel,
  formatSettlementPln,
  parseSettlementBillingModelFilter,
  type SettlementLineInput,
} from "@/features/settlements/domain/settlement-ledger";

function line(
  overrides: Partial<SettlementLineInput> & Pick<SettlementLineInput, "billingModel" | "direction" | "amountGrosz">,
): SettlementLineInput {
  return {
    id: overrides.id ?? "line-1",
    facilityLabel: "Placówka – Miasto",
    deliveryStart: "2026-06-12",
    deliveryEnd: "2026-06-14",
    basis: overrides.basis ?? "child",
    quantity: overrides.quantity ?? 2,
    rateGrosz: overrides.rateGrosz ?? 10_000,
    status: overrides.status ?? "eligible",
    ...overrides,
  };
}

describe("settlement ledger domain (BUG-017)", () => {
  it("formats PLN with grouped thousands", () => {
    expect(formatSettlementPln(1_000_00)).toContain("1");
    expect(formatSettlementPln(1_000_00)).toContain("00");
  });

  it("excludes own_unpaid zero rows from KPI totals", () => {
    const ledger = buildSettlementLedger([
      line({ billingModel: "own_unpaid", direction: "trainer_pays_foundation", amountGrosz: 0 }),
      line({
        id: "paid",
        billingModel: "own_paid",
        direction: "trainer_pays_foundation",
        amountGrosz: 500,
        status: "eligible",
      }),
      line({
        id: "kf",
        billingModel: "kf",
        direction: "foundation_pays_trainer",
        amountGrosz: 900,
        status: "approved",
      }),
    ]);

    expect(ledger.payFoundation.pendingGrosz).toBe(500);
    expect(ledger.payFoundation.accruedGrosz).toBe(0);
    expect(ledger.payTrainer.pendingGrosz).toBe(0);
    expect(ledger.payTrainer.accruedGrosz).toBe(900);
  });

  it("filters lines by billing model", () => {
    const lines = [
      line({ id: "1", billingModel: "kf", direction: "foundation_pays_trainer", amountGrosz: 1 }),
      line({ id: "2", billingModel: "own_paid", direction: "trainer_pays_foundation", amountGrosz: 2 }),
    ];
    expect(filterSettlementLinesByBillingModel(lines, "kf")).toHaveLength(1);
    expect(parseSettlementBillingModelFilter("own_paid")).toBe("own_paid");
    expect(parseSettlementBillingModelFilter("bogus")).toBe("all");
  });

  it("renders unpaid informational quantity as em dash", () => {
    const ledger = buildSettlementLedger([
      line({ billingModel: "own_unpaid", direction: "trainer_pays_foundation", amountGrosz: 0, quantity: 0 }),
    ]);
    expect(ledger.lines[0]?.billingModelLabel).toBe("Realizacja własna nieodpłatna");
    expect(ledger.lines[0]?.quantityRateLabel).toBe("—");
    expect(ledger.lines[0]?.amountLabel).toMatch(/0,00/);
  });

  it("keeps KPI on all lines while table respects display subset", () => {
    const all = [
      line({ id: "1", billingModel: "kf", direction: "foundation_pays_trainer", amountGrosz: 100 }),
      line({ id: "2", billingModel: "own_paid", direction: "trainer_pays_foundation", amountGrosz: 200 }),
    ];
    const ledger = buildSettlementLedger(all, filterSettlementLinesByBillingModel(all, "kf"));
    expect(ledger.payTrainer.pendingGrosz).toBe(100);
    expect(ledger.payFoundation.pendingGrosz).toBe(200);
    expect(ledger.lines).toHaveLength(1);
    expect(ledger.lines[0]?.id).toBe("1");
  });
});