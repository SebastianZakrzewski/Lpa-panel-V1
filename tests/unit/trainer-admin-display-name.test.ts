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
        firstName: "  Imie  ",
        lastName: "Nazwisko",
        companyName: "Example sp. z o.o.",
      }),
    ).toBe("Imie Nazwisko");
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

  it("uses only given name when family name is empty (contract)", () => {
    expect(
      trainerAdminDisplayName({
        settlementKind: "contract",
        firstName: "Imie2",
        lastName: "",
        companyName: "Ignored",
      }),
    ).toBe("Imie2");
  });

  it("uses only family name when given name is empty (contract)", () => {
    expect(
      trainerAdminDisplayName({
        settlementKind: "contract",
        firstName: "  ",
        lastName: "Nazwisko2",
        companyName: "Ignored",
      }),
    ).toBe("Nazwisko2");
  });

  it("keeps company name for invoice settlement", () => {
    expect(
      trainerAdminDisplayName({
        settlementKind: "invoice",
        firstName: "Imie",
        lastName: "Nazwisko",
        companyName: "Example sp. z o.o.",
      }),
    ).toBe("Example sp. z o.o.");
  });

  it("uses invoice company fallback when company name is empty", () => {
    expect(
      trainerAdminDisplayName({
        settlementKind: "invoice",
        firstName: "Imie",
        lastName: "Nazwisko",
        companyName: null,
      }),
    ).toBe(ADMIN_BLANK_COMPANY);
  });
});