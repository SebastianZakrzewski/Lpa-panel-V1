import { describe, expect, it } from "vitest";

import { isFacilityLaunchComplete } from "@/features/facilities/domain/facility-launch-completeness";
import { isFacilityCompleteForSubmit } from "@/features/report/domain/workshop-report";

const completeV2 = {
  name: "Kompletna",
  kind: "primary_school" as const,
  city: "Miasto",
  postalCode: "00-000",
  voivodeshipCode: "mazowieckie",
};

describe("facility launch completeness (AD-95, mirrors facility_is_complete)", () => {
  it("is complete with active kind, five fields, null optionals and no contact", () => {
    expect(isFacilityLaunchComplete(completeV2)).toBe(true);
    expect(
      isFacilityLaunchComplete({
        ...completeV2,
        archivedAt: null,
      }),
    ).toBe(true);
  });

  it("stays complete when county is empty or omitted (E08-11-REQ-04, mirrors SQL null county_code)", () => {
    expect(isFacilityLaunchComplete(completeV2)).toBe(true);
    expect(
      isFacilityLaunchComplete({
        ...completeV2,
        // County is not part of the five-field predicate; form stores "" as null.
      }),
    ).toBe(true);
  });

  it("is incomplete when voivodeship_code is missing", () => {
    expect(
      isFacilityLaunchComplete({
        ...completeV2,
        voivodeshipCode: null,
      }),
    ).toBe(false);
    expect(
      isFacilityLaunchComplete({
        ...completeV2,
        voivodeshipCode: "",
      }),
    ).toBe(false);
  });

  it("treats legacy school kind as incomplete", () => {
    expect(
      isFacilityLaunchComplete({
        ...completeV2,
        kind: "school",
      }),
    ).toBe(false);
  });

  it("treats legacy organization kind as incomplete", () => {
    expect(
      isFacilityLaunchComplete({
        ...completeV2,
        kind: "organization",
      }),
    ).toBe(false);
  });

  it("treats unknown/inactive kind codes as incomplete", () => {
    expect(
      isFacilityLaunchComplete({
        ...completeV2,
        kind: "not_a_launch_kind",
      }),
    ).toBe(false);
  });

  it("is incomplete when name or city is empty after trim", () => {
    expect(
      isFacilityLaunchComplete({
        ...completeV2,
        name: "   ",
      }),
    ).toBe(false);
    expect(
      isFacilityLaunchComplete({
        ...completeV2,
        city: "",
      }),
    ).toBe(false);
  });

  it("rejects non-canonical postal codes", () => {
    expect(
      isFacilityLaunchComplete({
        ...completeV2,
        postalCode: "bad",
      }),
    ).toBe(false);
    expect(
      isFacilityLaunchComplete({
        ...completeV2,
        postalCode: "00000",
      }),
    ).toBe(false);
  });

  it("accepts postal code after stripping surrounding spaces (SQL regexp_replace)", () => {
    expect(
      isFacilityLaunchComplete({
        ...completeV2,
        postalCode: "\u00A000-000\u0020",
      }),
    ).toBe(true);
  });

  it("is incomplete when archived", () => {
    expect(
      isFacilityLaunchComplete({
        ...completeV2,
        archivedAt: "2026-01-01T00:00:00Z",
      }),
    ).toBe(false);
  });

  it("isFacilityCompleteForSubmit delegates to launch completeness", () => {
    expect(isFacilityCompleteForSubmit(completeV2)).toBe(true);
    expect(
      isFacilityCompleteForSubmit({
        ...completeV2,
        kind: "school",
      }),
    ).toBe(false);
  });
});