import { describe, expect, it } from "vitest";

import { FACILITY_COMPLETENESS_CASE_TABLE } from "@/features/facilities/domain/facility-completeness-case-table";
import { assessFacility } from "@/features/facilities/domain/facility-profile";
import {
  buildSubmitGaps,
  canSubmitReport,
  formatLicencePln,
  isDateInReportMonth,
  isFacilityCompleteForSubmit,
  isLicenceLineApplicable,
  mapModelToOrganizer,
  modelRequiresFile,
  normalizeOneDayDates,
  parseWorkshopModel,
  validateWorkshopFields,
} from "@/features/report/domain/workshop-report";

describe("report domain / workshop models", () => {
  it("maps three models to organizer and own_pricing (E03-REQ-14–19)", () => {
    expect(mapModelToOrganizer("kf")).toEqual({
      organizer: "foundation",
      ownPricing: null,
    });
    expect(mapModelToOrganizer("own_unpaid")).toEqual({
      organizer: "own",
      ownPricing: "unpaid",
    });
    expect(mapModelToOrganizer("own_paid")).toEqual({
      organizer: "own",
      ownPricing: "paid",
    });
    expect(isLicenceLineApplicable("own_paid")).toBe(true);
    expect(isLicenceLineApplicable("kf")).toBe(false);
  });

  it("formats licence with pl-PL and no rate literal (E03-REQ-65–68)", () => {
    const formatted = formatLicencePln(12_345);
    expect(formatted).toMatch(/zł/);
    expect(formatted).not.toMatch(/rate/i);
    expect(formatLicencePln(null)).toBe("Kwota niedostępna");
  });

  it("rejects dates outside report month (E03-REQ-25)", () => {
    expect(isDateInReportMonth("2026-03-15", "2026-03-01")).toBe(true);
    expect(isDateInReportMonth("2026-04-01", "2026-03-01")).toBe(false);
    const invalid = validateWorkshopFields({
      model: "own_unpaid",
      children: 2,
      teachingPeriods: null,
      deliveryDate: "2026-04-15",
      deliveryEndDate: "2026-04-15",
      reportMonth: "2026-03-01",
    });
    expect(invalid.ok).toBe(false);
  });
});

describe("report domain / facility completeness mirror for submit gaps", () => {
  it("reuses E02 case table via assess + isFacilityCompleteForSubmit (E03-REQ-119)", () => {
    for (const row of FACILITY_COMPLETENESS_CASE_TABLE) {
      const assessed = assessFacility(row.input);
      if (!assessed.ok) {
        continue;
      }
      const complete = isFacilityCompleteForSubmit({
        name: assessed.fields.name,
        kind: assessed.fields.kind,
        city: assessed.fields.city,
        postalCode: assessed.fields.postalCode,
        phone: assessed.fields.phone,
        email: assessed.fields.email,
      });
      if (row.expectComplete === true) {
        expect(complete).toBe(true);
      }
      if (row.expectComplete === false) {
        expect(complete).toBe(false);
      }
    }
  });

  it("treats E08-02 dictionary kind codes as selected rodzaj for gap UI (primary_school)", () => {
    expect(
      isFacilityCompleteForSubmit({
        name: "Szkoła",
        kind: "primary_school",
        city: "Warszawa",
        postalCode: "00-001",
        phone: "500600700",
        email: null,
      }),
    ).toBe(true);
  });
});

describe("report domain / helpers", () => {
  it("parses model keys and one-day dates (E03-REQ-26)", () => {
    expect(parseWorkshopModel("kf")).toBe("kf");
    expect(parseWorkshopModel("bad")).toBeNull();
    expect(normalizeOneDayDates("2026-03-05")).toEqual({
      deliveryDate: "2026-03-05",
      deliveryEndDate: "2026-03-05",
    });
    expect(modelRequiresFile("own_paid")).toBe(true);
    expect(modelRequiresFile("kf")).toBe(false);
  });

  it("accepts valid workshop fields (E03-REQ-22–23)", () => {
    const ok = validateWorkshopFields({
      model: "own_paid",
      children: 2,
      teachingPeriods: null,
      deliveryDate: "2026-03-10",
      deliveryEndDate: "2026-03-10",
      reportMonth: "2026-03-01",
    });
    expect(ok.ok).toBe(true);
  });

  it("refuses empty month save gaps (E03-REQ-33–35)", () => {
    const gaps = buildSubmitGaps({
      hasAnyWorkshop: false,
      hasZeroChoice: false,
      workshops: [],
    });
    expect(gaps.length).toBeGreaterThan(0);
    expect(canSubmitReport(gaps)).toBe(false);
    expect(canSubmitReport([])).toBe(true);
  });
});

describe("report domain / submit gaps", () => {
  it("names incomplete facility in gaps (E03-REQ-72)", () => {
    const gaps = buildSubmitGaps({
      hasAnyWorkshop: true,
      hasZeroChoice: false,
      workshops: [
        {
          id: "w1",
          label: "Placówka B",
          model: "kf",
          hasFile: true,
          facility: {
            name: "A",
            kind: "school",
            city: null,
            postalCode: "00-000",
            phone: "1",
            email: null,
          },
        },
      ],
    });
    expect(gaps.some((g) => g.missing.includes("placówk"))).toBe(true);
  });

  it("names missing file and blocks submit (E03-REQ-73–75)", () => {
    const gaps = buildSubmitGaps({
      hasAnyWorkshop: true,
      hasZeroChoice: false,
      workshops: [
        {
          id: "w1",
          label: "Placówka A",
          model: "own_unpaid",
          hasFile: false,
          facility: {
            name: "A",
            kind: "school",
            city: "Miasto",
            postalCode: "00-000",
            phone: "1",
            email: null,
          },
        },
      ],
    });
    expect(gaps.some((g) => g.missing.includes("plik"))).toBe(true);
  });
});