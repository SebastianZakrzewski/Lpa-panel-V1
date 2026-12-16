import { describe, expect, it } from "vitest";

import { resolveRoleHomePath } from "@/features/account/domain/role-home";
import { COURSE_TEXT_LABEL, FUNDING_SOURCE_LABEL } from "@/features/report/domain/report-messages";
import {
  buildPulpitGapRows,
  computePulpitYearCounts,
  resolvePulpitFeaturedReport,
  type PulpitFacilityGapInput,
} from "@/features/report/domain/pulpit";
import {
  PULPIT_START_REPORT_LABEL,
  PULPIT_STATUS_MISSING,
} from "@/features/report/domain/report-messages";
import type { WorkshopV2SubmitInput } from "@/features/report/domain/workshop-report";

describe("E08-08 Pulpit", () => {
  it("trainer and dual-role home is /pulpit; admin-only stays /admin (E08-08-REQ-01)", () => {
    expect(resolveRoleHomePath([{ role: "trainer" }])).toBe("/pulpit");
    expect(
      resolveRoleHomePath([{ role: "trainer" }, { role: "admin" }]),
    ).toBe("/pulpit");
    expect(resolveRoleHomePath([{ role: "admin" }])).toBe("/admin");
  });

  it("year counters sum workshops, children, distinct facilities; zero month adds nothing (E08-08-REQ-02)", () => {
    const reportByMonth = new Map([
      ["2026-03-01", { status: "open", kind: "workshops" }],
      ["2026-04-01", { status: "submitted", kind: "zero" }],
      ["2025-12-01", { status: "missing", kind: null }],
    ]);
    const workshops = [
      {
        reportMonth: "2026-03-01",
        children: 10,
        facilityId: "fac-a",
      },
      {
        reportMonth: "2026-03-01",
        children: 12,
        facilityId: "fac-a",
      },
      {
        reportMonth: "2026-04-01",
        children: 99,
        facilityId: "fac-b",
      },
    ];
    expect(computePulpitYearCounts(2026, workshops, reportByMonth)).toEqual({
      workshops: 2,
      children: 22,
      facilities: 1,
    });
  });

  it("featured report prefers latest unsubmitted obligation month in the selected year", () => {
    const reportByMonth = new Map([
      ["2026-11-01", { status: "missing" }],
      ["2026-12-01", { status: "missing" }],
      ["2026-10-01", { status: "submitted" }],
    ]);
    const featured = resolvePulpitFeaturedReport(
      2026,
      ["2026-10-01", "2026-11-01", "2026-12-01"],
      reportByMonth,
    );
    expect(featured?.monthIso).toBe("2026-12-01");
    expect(featured?.heading).toBe("Raport za grudzień 2026");
    expect(featured?.statusLabel).toBe(PULPIT_STATUS_MISSING);
    expect(featured?.actionLabel).toBe(PULPIT_START_REPORT_LABEL);
    expect(featured?.actionHref).toContain("/reports?");
    expect(featured?.actionHref).toContain("tile=2026-12");
  });

  it("gap rows span years while year counters follow selection (E08-08-REQ-05)", () => {
    const obligationMonths = ["2026-05-01", "2025-12-01"];
    const reportByMonth = new Map([
      ["2026-05-01", { status: "missing" }],
      ["2025-12-01", { status: "missing" }],
    ]);
    const rows = buildPulpitGapRows({
      obligationMonths,
      reportByMonth,
      workshopsByMonth: new Map(),
      facilities: [],
    });
    expect(rows.map((row) => row.kind)).toEqual(["month-missing", "month-missing"]);

    const counts2026 = computePulpitYearCounts(2026, [], reportByMonth);
    expect(counts2026).toEqual({ workshops: 0, children: 0, facilities: 0 });
  });

  it("lists month, field, and facility gaps with target links (E08-08-REQ-04, E08-08-REQ-06)", () => {
    const incompleteFacility: PulpitFacilityGapInput = {
      id: "fac-incomplete",
      name: "Placówka przykładowa A",
      kind: null,
      city: null,
      postalCode: null,
      voivodeshipCode: null,
      archivedAt: null,
    };
    const workshops: WorkshopV2SubmitInput[] = [
      {
        label: "Warsztat 1",
        model: "own_unpaid",
        hasFile: false,
        facility: {
          name: "Kompletna",
          kind: "primary_school",
          city: "Miasto",
          postalCode: "00-001",
          voivodeshipCode: "mazowieckie",
          archivedAt: null,
        },
        facilityName: "Kompletna",
        teachingPeriods: 1,
        deliveryDate: "2026-04-10",
        deliveryEndDate: "2026-04-10",
        fundingSourceCode: null,
        fundingDescription: null,
        groupCount: 1,
        classes: "1A",
        ageFrom: 10,
        ageTo: 12,
        children: 10,
        courseText: null,
      },
    ];
    const rows = buildPulpitGapRows({
      obligationMonths: ["2026-03-01", "2026-04-01", "2026-05-01"],
      reportByMonth: new Map([
        ["2026-03-01", { status: "open" }],
        ["2026-04-01", { status: "open" }],
        ["2026-05-01", { status: "missing" }],
      ]),
      workshopsByMonth: new Map([["2026-04-01", workshops]]),
      facilities: [incompleteFacility],
    });

    expect(rows.some((row) => row.kind === "month-draft")).toBe(true);
    expect(rows.some((row) => row.kind === "draft-fields")).toBe(true);
    expect(rows.some((row) => row.kind === "facility")).toBe(true);
    expect(rows.some((row) => row.kind === "month-missing")).toBe(true);

    const fieldRow = rows.find((row) => row.kind === "draft-fields");
    expect(fieldRow?.primaryText).toContain(FUNDING_SOURCE_LABEL);
    expect(fieldRow?.primaryText).toContain(COURSE_TEXT_LABEL);
    expect(fieldRow?.href).toBe("/reports?month=2026-04");

    const facilityRow = rows.find((row) => row.kind === "facility");
    expect(facilityRow?.href).toBe("/facilities/fac-incomplete");

    const empty = buildPulpitGapRows({
      obligationMonths: ["2026-03-01"],
      reportByMonth: new Map([["2026-03-01", { status: "submitted" }]]),
      workshopsByMonth: new Map(),
      facilities: [],
    });
    expect(empty).toEqual([]);
  });
});