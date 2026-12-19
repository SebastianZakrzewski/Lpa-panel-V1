import { describe, expect, it } from "vitest";

import { ADMIN_BLANK_PROFILE_DATA } from "@/features/admin/domain/admin-messages";
import { trainerAdminDisplayName } from "@/features/admin/domain/trainer-admin-display-name";

describe("unit / trainerAdminDisplayName (AD-108, BUG-021)", () => {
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

  it("uses company name for invoice settlement when present", () => {
    expect(
      trainerAdminDisplayName({
        settlementKind: "invoice",
        firstName: "Imie",
        lastName: "Nazwisko",
        companyName: "Example sp. z o.o.",
      }),
    ).toBe("Example sp. z o.o.");
  });

  it("falls back to personal names for invoice when company name is empty", () => {
    expect(
      trainerAdminDisplayName({
        settlementKind: "invoice",
        firstName: "Imie",
        lastName: "Nazwisko",
        companyName: null,
      }),
    ).toBe("Imie Nazwisko");
  });

  it("falls back to personal names for null settlement when company name is empty", () => {
    expect(
      trainerAdminDisplayName({
        settlementKind: null,
        firstName: "Jan",
        lastName: "Kowalski",
        companyName: "  ",
      }),
    ).toBe("Jan Kowalski");
  });

  it("falls back to email when names and company are blank", () => {
    expect(
      trainerAdminDisplayName({
        settlementKind: null,
        firstName: "",
        lastName: null,
        companyName: null,
        email: "  trener@example.com  ",
      }),
    ).toBe("trener@example.com");
  });

  it("uses profile-data fallback when everything is blank", () => {
    expect(
      trainerAdminDisplayName({
        settlementKind: "contract",
        firstName: "  ",
        lastName: "",
        companyName: null,
        email: null,
      }),
    ).toBe(ADMIN_BLANK_PROFILE_DATA);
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
});