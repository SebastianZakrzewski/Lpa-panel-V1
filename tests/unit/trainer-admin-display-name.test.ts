import { describe, expect, it } from "vitest";

import {
  ADMIN_BLANK_COMPANY,
  ADMIN_BLANK_CONTRACT_SETTLEMENT,
} from "@/features/admin/domain/admin-messages";
import { trainerAdminDisplayName } from "@/features/admin/domain/trainer-admin-display-name";

describe("unit / trainerAdminDisplayName (AD-108)", () => {
  it("uses trimmed given and family names for contract settlement", () => {
    expect(
      trainerAdminDisplayName({
        settlementKind: "contract",
        firstName: "  Jan  ",
        lastName: "Kowalski",
        companyName: "Example sp. z o.o.",
      }),
    ).toBe("Jan Kowalski");
  });

  it("uses contract fallback when both personal names are empty", () => {
    expect(
      trainerAdminDisplayName({
        settlementKind: "contract",
        firstName: "  ",
        lastName: "",
        companyName: "Example sp. z o.o.",
      }),
    ).toBe(ADMIN_BLANK_CONTRACT_SETTLEMENT);
  });

  it("keeps company name for invoice settlement", () => {
    expect(
      trainerAdminDisplayName({
        settlementKind: "invoice",
        firstName: "Jan",
        lastName: "Kowalski",
        companyName: "Example sp. z o.o.",
      }),
    ).toBe("Example sp. z o.o.");
  });

  it("uses invoice company fallback when company name is empty", () => {
    expect(
      trainerAdminDisplayName({
        settlementKind: "invoice",
        firstName: "Jan",
        lastName: "Kowalski",
        companyName: null,
      }),
    ).toBe(ADMIN_BLANK_COMPANY);
  });
});