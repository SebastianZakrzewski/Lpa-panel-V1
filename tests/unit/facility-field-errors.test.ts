import { describe, expect, it } from "vitest";

import { DIGIT_SEQUENCE_FIELD_MESSAGE } from "@/features/account/domain/pesel-digit-sequence";
import {
  facilityShapeAriaInvalid,
  firstFacilityFieldErrorMessage,
} from "@/features/facilities/domain/facility-field-errors";
import { POSTAL_CODE_MESSAGE } from "@/features/facilities/domain/facility-messages";

describe("unit / facility field errors UI helpers", () => {
  it("banner shows the first field error in priority order (E02-REQ-33)", () => {
    expect(
      firstFacilityFieldErrorMessage({
        postalCode: POSTAL_CODE_MESSAGE,
        email: "bad",
        name: DIGIT_SEQUENCE_FIELD_MESSAGE,
      }),
    ).toBe(POSTAL_CODE_MESSAGE);

    expect(
      firstFacilityFieldErrorMessage({
        contactPerson: DIGIT_SEQUENCE_FIELD_MESSAGE,
        phone: DIGIT_SEQUENCE_FIELD_MESSAGE,
      }),
    ).toBe(DIGIT_SEQUENCE_FIELD_MESSAGE);
  });

  it("aria-invalid is shape-only for postal and email (E02-REQ-34)", () => {
    expect(facilityShapeAriaInvalid("postalCode")).toBe(true);
    expect(facilityShapeAriaInvalid("email")).toBe(true);
    expect(facilityShapeAriaInvalid("name")).toBe(false);
    expect(facilityShapeAriaInvalid("contactPerson")).toBe(false);
    expect(facilityShapeAriaInvalid("phone")).toBe(false);
    expect(facilityShapeAriaInvalid("note")).toBe(false);
  });
});