import { describe, expect, it } from "vitest";

import {
  COMPANY_NAME_REQUIRED_MESSAGE,
  COMPANY_TAX_ID_REQUIRED_MESSAGE,
  SETTLEMENT_REQUIRED_MESSAGE,
  validateTrainerProfileInput,
} from "@/features/account/domain/company-profile";
import {
  sniffProfilePhotoContentType,
  validateProfilePhoto,
} from "@/features/account/domain/profile-photo";

const personal = {
  firstName: "Anna",
  lastName: "Nowak",
  phone: "500600700",
  billingEmail: "anna@example.com",
};

describe("validateTrainerProfileInput", () => {
  it("requires company name, NIP and address when the trainer invoices", () => {
    const result = validateTrainerProfileInput({
      ...personal,
      settlementKind: "invoice",
      companyName: "",
      companyTaxId: "",
      companyAddress: " ",
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.fieldErrors.companyName).toBe(COMPANY_NAME_REQUIRED_MESSAGE);
      expect(result.fieldErrors.companyTaxId).toBe(COMPANY_TAX_ID_REQUIRED_MESSAGE);
      expect(result.fieldErrors.companyAddress).toBe("Podaj adres.");
    }
  });

  it("stores company fields and copies the personal phone when invoicing", () => {
    const result = validateTrainerProfileInput({
      ...personal,
      settlementKind: "invoice",
      companyName: "Example sp. z o.o.",
      companyTaxId: "1234567890",
      companyAddress: "ul. Testowa 1",
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.patch.settlementKind).toBe("invoice");
      expect(result.patch.companyName).toBe("Example sp. z o.o.");
      expect(result.patch.companyTaxId).toBe("1234567890");
      expect(result.patch.companyPhone).toBe("500600700");
      expect(result.patch.phone).toBe("500600700");
    }
  });

  it("does not clear stored company fields when switching to contract (W3)", () => {
    const result = validateTrainerProfileInput({
      ...personal,
      settlementKind: "contract",
      companyName: "Example sp. z o.o.",
      companyTaxId: "1234567890",
      companyAddress: "ul. Testowa 1",
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.patch.companyName).toBeUndefined();
      expect(result.patch.companyTaxId).toBeUndefined();
      expect(result.patch.companyAddress).toBeUndefined();
      expect(result.patch.settlementKind).toBe("contract");
      expect(result.patch.firstName).toBe("Anna");
      expect(result.patch.billingEmail).toBe("anna@example.com");
    }
  });

  it("requires a settlement choice", () => {
    const result = validateTrainerProfileInput(personal);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.fieldErrors.settlementKind).toBe(SETTLEMENT_REQUIRED_MESSAGE);
    }
  });
});

const PNG_HEADER = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

describe("validateProfilePhoto", () => {
  it("accepts a small png and rejects other types", () => {
    expect(
      validateProfilePhoto({ mimeType: "image/png", sizeBytes: PNG_HEADER.length, bytes: PNG_HEADER })
        .ok,
    ).toBe(true);
    expect(
      validateProfilePhoto({
        mimeType: "application/pdf",
        sizeBytes: PNG_HEADER.length,
        bytes: PNG_HEADER,
      }).ok,
    ).toBe(false);
    expect(
      validateProfilePhoto({
        mimeType: "image/jpeg",
        sizeBytes: 3 * 1024 * 1024,
        bytes: new Uint8Array([0xff, 0xd8, 0xff]),
      }).ok,
    ).toBe(false);
  });

  it("rejects a non-image body labelled image/jpeg (byte sniff)", () => {
    const textBody = new TextEncoder().encode("not-an-image");
    expect(sniffProfilePhotoContentType(textBody)).toBeNull();
    expect(
      validateProfilePhoto({
        mimeType: "image/jpeg",
        sizeBytes: textBody.length,
        bytes: textBody,
      }).ok,
    ).toBe(false);
  });
});
