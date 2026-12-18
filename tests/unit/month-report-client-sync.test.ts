import { describe, expect, it } from "vitest";

import { GAP_FILE_MESSAGE } from "@/features/report/domain/report-messages";
import {
  computeClientMonthReportGaps,
  upsertWorkshopViewFromDraft,
} from "@/features/report/domain/month-report-client-sync";

const completeWorkshop = {
  id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  version: 1,
  stackLabel: "Warsztat 1",
  facilityId: "fac-1",
  facilityName: "Szkoła",
  facilityComplete: true,
  model: "own_unpaid" as const,
  children: 12,
  teachingPeriods: 2,
  deliveryDate: "2026-08-10",
  deliveryEndDate: "2026-08-10",
  fundingSourceCode: "school",
  fundingDescription: null,
  foundationOrderNumber: null,
  groupCount: 1,
  classes: "3a",
  ageFrom: 8,
  ageTo: 10,
  coTrainerText: null,
  courseText: "Opis",
  licenceLine: null,
  documentName: null,
};

describe("month report client sync", () => {
  it("clears file gap when documentName is set on the workshop view", () => {
    const withoutFile = computeClientMonthReportGaps({
      workshops: [completeWorkshop],
      reportKind: "workshops",
      status: "open",
    });
    expect(withoutFile.gaps.some((gap) => gap.missing === GAP_FILE_MESSAGE)).toBe(true);
    expect(withoutFile.submitEnabled).toBe(false);

    const withFile = computeClientMonthReportGaps({
      workshops: [{ ...completeWorkshop, documentName: "potwierdzenie.pdf" }],
      reportKind: "workshops",
      status: "open",
    });
    expect(withFile.gaps.some((gap) => gap.missing === GAP_FILE_MESSAGE)).toBe(false);
    expect(withFile.submitEnabled).toBe(true);
  });

  it("upsertWorkshopViewFromDraft stores attached document name", () => {
    const draft = {
      facilityId: "fac-1",
      model: "own_unpaid" as const,
      deliveryDate: "2026-08-10",
      deliveryEndDate: "2026-08-10",
      fundingSourceCode: "school",
      fundingDescription: "",
      foundationOrderNumber: "",
      groupCount: "1",
      teachingPeriods: "2",
      classes: "3a",
      ageFrom: "8",
      ageTo: "10",
      children: "12",
      coTrainerText: "",
      courseText: "Opis",
    };
    const workshops = upsertWorkshopViewFromDraft({
      workshops: [],
      draft,
      facilities: [{ id: "fac-1", name: "Szkoła" }],
      workshopId: completeWorkshop.id,
      workshopVersion: 2,
      documentName: "minimal.pdf",
    });
    expect(workshops[0]?.documentName).toBe("minimal.pdf");
    expect(workshops[0]?.version).toBe(2);
  });
});