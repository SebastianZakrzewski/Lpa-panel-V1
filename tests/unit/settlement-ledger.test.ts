import { describe, expect, it } from "vitest";

import {
  buildSettlementLedger,
  formatSettlementPln,
  formatSettlementTermin,
  type SettlementLineInput,
} from "@/features/settlements/domain/settlement-ledger";
import { facilitySettlementLabel } from "@/features/settlements/repositories/settlement-ledger-repository";

function line(overrides: Partial<SettlementLineInput> = {}): SettlementLineInput {
  return {
    id: "item-1",
    facilityLabel: "Placówka – Gdynia",
    deliveryStart: "2026-11-12",
    deliveryEnd: "2026-11-14",
    basis: "hour",
    direction: "foundation_pays_trainer",
    quantity: 10,
    rateGrosz: 10000,
    amountGrosz: 100000,
    status: "eligible",
    ...overrides,
  };
}

describe("settlement ledger", () => {
  it("formats net amounts in PLN", () => {
    expect(formatSettlementPln(0)).toBe("0,00\u00a0zł");
    expect(formatSettlementPln(100000)).toBe("1\u00a0000,00\u00a0zł");
  });

  it("formats a same-month delivery range", () => {
    expect(formatSettlementTermin("2026-11-12", "2026-11-14")).toBe("12–14 listopada 2026");
  });

  it("puts a pending foundation payout in the oczekujące bucket only", () => {
    const ledger = buildSettlementLedger([line()]);
    expect(ledger.payTrainer.pendingGrosz).toBe(100000);
    expect(ledger.payTrainer.accruedGrosz).toBe(0);
    expect(ledger.payFoundation.pendingGrosz).toBe(0);
    expect(ledger.lines[0]).toMatchObject({
      basisLabel: "Godziny",
      directionLabel: "Fundacja płaci mi",
      quantityRateLabel: expect.stringMatching(/^10 × /),
      statusLabel: "Wysłana",
      statusTone: "accent",
    });
  });

  it("keeps previously settled rows visible without adding them to either sum", () => {
    const ledger = buildSettlementLedger([
      line({ id: "old", status: "previously_settled", direction: "trainer_pays_foundation" }),
      line({ id: "approved", status: "approved", direction: "trainer_pays_foundation", amountGrosz: 2500 }),
    ]);
    expect(ledger.lines).toHaveLength(2);
    expect(ledger.payFoundation.accruedGrosz).toBe(2500);
    expect(ledger.payFoundation.pendingGrosz).toBe(0);
    expect(ledger.payTrainer.accruedGrosz).toBe(0);
  });

  it("joins facility name and city", () => {
    expect(facilitySettlementLabel("Sala", "Gdynia")).toBe("Sala – Gdynia");
    expect(facilitySettlementLabel("  ", null)).toBe("—");
  });
});