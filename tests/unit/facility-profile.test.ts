import { describe, expect, it } from "vitest";

import {
  DIGIT_SEQUENCE_FIELD_MESSAGE,
  peselCheckDigit,
} from "@/features/account/domain/pesel-digit-sequence";
import { FACILITY_COMPLETENESS_CASE_TABLE } from "@/features/facilities/domain/facility-completeness-case-table";
import {
  assessFacility,
  assessFacilityCompleteness,
} from "@/features/facilities/domain/facility-profile";
import {
  CONTACT_POSITION_MAX_LENGTH_MESSAGE,
  EMAIL_SHAPE_MESSAGE,
  POSTAL_CODE_MESSAGE,
  RSPO_MAX_LENGTH_MESSAGE,
  WEBSITE_MAX_LENGTH_MESSAGE,
} from "@/features/facilities/domain/facility-messages";

describe("unit / facility profile assessment", () => {
  it.each(FACILITY_COMPLETENESS_CASE_TABLE)(
    "case table row $id",
    (row) => {
      const result = assessFacility(row.input);
      if (!row.expectAssessOk) {
        expect(result.ok).toBe(false);
        if (row.expectShapeField && !result.ok) {
          expect(result.fieldErrors[row.expectShapeField]).toBeDefined();
        }
        return;
      }
      expect(result.ok).toBe(true);
      if (!result.ok) {
        return;
      }
      if (row.expectStoredPostal !== undefined) {
        expect(result.fields.postalCode).toBe(row.expectStoredPostal);
      }
      if (row.expectComplete !== undefined) {
        expect(result.isComplete).toBe(row.expectComplete);
      }
    },
  );

  it("empty phone passes digit check (E02-REQ-56)", () => {
    const result = assessFacility({
      name: "Placówka",
      kind: "primary_school",
      phone: "",
    });
    expect(result.ok).toBe(true);
  });

  it("rejects an 11-digit PESEL-shaped phone run (E02-REQ-54)", () => {
    const body = "4405140135";
    const last = String(peselCheckDigit(body));
    const result = assessFacility({
      name: "Placówka",
      kind: "primary_school",
      phone: body + last,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.fieldErrors.phone).toBe(DIGIT_SEQUENCE_FIELD_MESSAGE);
    }
  });

  it("keeps a 9-digit phone (E02-REQ-54 assumption)", () => {
    const result = assessFacility({
      name: "A",
      kind: "primary_school",
      city: "Miasto",
      postalCode: "00-000",
      phone: "123456789",
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.fields.phone).toBe("123456789");
    }
  });

  it("five launch fields complete without contact (AD-95)", () => {
    const completeness = assessFacilityCompleteness({
      name: "A",
      kind: "primary_school",
      city: "Miasto",
      postalCode: "00-001",
      voivodeshipCode: "mazowieckie",
    });
    expect(completeness.isComplete).toBe(true);
  });

  it("rejects E08-02 CHECK-bound field lengths with dedicated messages", () => {
    const rspo = assessFacility({
      name: "Placówka",
      kind: "primary_school",
      rspo: "x".repeat(33),
    });
    expect(rspo.ok).toBe(false);
    if (!rspo.ok) {
      expect(rspo.fieldErrors.rspo).toBe(RSPO_MAX_LENGTH_MESSAGE);
    }

    const website = assessFacility({
      name: "Placówka",
      kind: "primary_school",
      website: "w".repeat(501),
    });
    expect(website.ok).toBe(false);
    if (!website.ok) {
      expect(website.fieldErrors.website).toBe(WEBSITE_MAX_LENGTH_MESSAGE);
    }

    const position = assessFacility({
      name: "Placówka",
      kind: "primary_school",
      contactPosition: "p".repeat(201),
    });
    expect(position.ok).toBe(false);
    if (!position.ok) {
      expect(position.fieldErrors.contactPosition).toBe(CONTACT_POSITION_MAX_LENGTH_MESSAGE);
    }
  });

  it("maps shape messages (E02-REQ-17, E02-REQ-19)", () => {
    const postal = assessFacility({
      name: "Placówka",
      kind: "primary_school",
      postalCode: "00 000",
    });
    expect(postal.ok).toBe(false);
    if (!postal.ok) {
      expect(postal.fieldErrors.postalCode).toBe(POSTAL_CODE_MESSAGE);
    }

    const email = assessFacility({
      name: "Placówka",
      kind: "primary_school",
      email: "a @b",
    });
    expect(email.ok).toBe(false);
    if (!email.ok) {
      expect(email.fieldErrors.email).toBe(EMAIL_SHAPE_MESSAGE);
    }
  });
});