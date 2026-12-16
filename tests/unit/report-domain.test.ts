import { describe, expect, it } from "vitest";

import {
  aggregateSummarySums,
} from "@/features/admin/domain/admin-export-workbook";
import {
  buildSubmitGaps,
  canSubmitReport,
  formatLicencePln,
  formatWorkshopDate,
  isDateInReportMonth,
  isLicenceLineApplicable,
  mapModelToOrganizer,
  modelRequiresFile,
  normalizeCoTrainerText,
  parseWorkshopModel,
  validateWorkshopDraftDates,
  validateWorkshopFields,
} from "@/features/report/domain/workshop-report";
import { completeWorkshopGapInput } from "../support/workshop-gap-fixture";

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

  it("renders null dates as em dash (E08-06 carry-over)", () => {
    expect(formatWorkshopDate(null)).toBe("—");
    expect(formatWorkshopDate("2026-03-05")).toBe("2026-03-05");
  });

  it("trims co-trainer whitespace to null (E08-06 carry-over)", () => {
    expect(normalizeCoTrainerText("   ")).toBeNull();
    expect(normalizeCoTrainerText(" Jan ")).toBe("Jan");
  });
});

describe("report domain / draft date validation", () => {
  it("rejects dates outside report month (E03-REQ-25, E08-06-REQ-03)", () => {
    expect(isDateInReportMonth("2026-03-15", "2026-03-01")).toBe(true);
    expect(isDateInReportMonth("2026-04-01", "2026-03-01")).toBe(false);
    const invalid = validateWorkshopDraftDates({
      deliveryDate: "2026-04-15",
      deliveryEndDate: "2026-04-15",
      reportMonth: "2026-03-01",
    });
    expect(invalid.ok).toBe(false);
  });

  it("allows empty v2 draft dates (E08-06-REQ-02)", () => {
    const ok = validateWorkshopDraftDates({
      deliveryDate: "",
      deliveryEndDate: "",
      reportMonth: "2026-03-01",
    });
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.deliveryDate).toBeNull();
      expect(ok.deliveryEndDate).toBeNull();
    }
  });

  it("rejects end before start (E08-06-REQ-03)", () => {
    const invalid = validateWorkshopDraftDates({
      deliveryDate: "2026-03-10",
      deliveryEndDate: "2026-03-05",
      reportMonth: "2026-03-01",
    });
    expect(invalid.ok).toBe(false);
  });

  it("validateWorkshopFields delegates to draft date rules (E03-REQ-22–23)", () => {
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
});

describe("report domain / helpers", () => {
  it("parses model keys (E03-REQ-26)", () => {
    expect(parseWorkshopModel("kf")).toBe("kf");
    expect(parseWorkshopModel("bad")).toBeNull();
    expect(modelRequiresFile("own_paid")).toBe(true);
    expect(modelRequiresFile("kf")).toBe(false);
  });
});

describe("report domain / submit gaps", () => {
  it("refuses empty month save gaps (E03-REQ-33–35)", () => {
    const gaps = buildSubmitGaps({
      hasAnyWorkshop: false,
      hasZeroChoice: false,
      workshops: [],
    });
    expect(gaps.some((g) => g.kind === "month")).toBe(true);
    expect(canSubmitReport(gaps)).toBe(false);
    expect(canSubmitReport([])).toBe(true);
  });

  it("names incomplete facility in gaps (E03-REQ-72)", () => {
    const gaps = buildSubmitGaps({
      hasAnyWorkshop: true,
      hasZeroChoice: false,
      workshops: [
        completeWorkshopGapInput({
          facility: {
            name: "A",
            kind: "primary_school",
            city: null,
            postalCode: "00-000",
            voivodeshipCode: "mazowieckie",
          },
        }),
      ],
    });
    expect(gaps.some((g) => g.missing.includes("niekompletna"))).toBe(true);
  });

  it("names missing file and blocks submit (E03-REQ-73–75)", () => {
    const gaps = buildSubmitGaps({
      hasAnyWorkshop: true,
      hasZeroChoice: false,
      workshops: [
        completeWorkshopGapInput({
          model: "own_unpaid",
          hasFile: false,
        }),
      ],
    });
    expect(gaps.some((g) => g.missing.includes("pliku"))).toBe(true);
    expect(canSubmitReport(gaps)).toBe(false);
  });

  it("requires v2 fields at submit including hours on every model (E08-06-REQ-04)", () => {
    const gaps = buildSubmitGaps({
      hasAnyWorkshop: true,
      hasZeroChoice: false,
      workshops: [
        completeWorkshopGapInput({
          teachingPeriods: null,
        }),
      ],
    });
    expect(gaps.some((g) => g.missing.includes("godzin"))).toBe(true);
  });

  it("FR-49 sum includes only KF teaching periods (E08-06-REQ-12)", () => {
    const submitted = aggregateSummarySums(
      [
        { model: "kf", children: 5, teachingPeriods: 3, frozenGrosz: null },
        { model: "own_paid", children: 10, teachingPeriods: 8, frozenGrosz: 1000 },
      ],
      "submitted",
    );
    expect(submitted.kfHours).toBe(3);
  });

  it("lists truth declaration without blocking dialog open (E08-06-REQ-07)", () => {
    const gaps = buildSubmitGaps({
      hasAnyWorkshop: true,
      hasZeroChoice: false,
      workshops: [completeWorkshopGapInput()],
    });
    expect(gaps.some((g) => g.kind === "declaration")).toBe(true);
    expect(canSubmitReport(gaps)).toBe(true);
  });
});