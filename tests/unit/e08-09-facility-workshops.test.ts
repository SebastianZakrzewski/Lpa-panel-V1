import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  countTrainerWorkshopsInFacilityYear,
  formatFacilityYearWorkshopCount,
} from "@/features/report/domain/facility-workshops-section";
import {
  buildMojeWarsztatyHubHref,
  buildMonthEditorHref,
} from "@/features/report/domain/moje-warsztaty-routing";

describe("E08-09 Warsztaty w placówce", () => {
  it("formats Polish plural count for the selected year (E08-09-REQ-01)", () => {
    expect(formatFacilityYearWorkshopCount(1, 2026)).toBe("1 warsztat w 2026");
    expect(formatFacilityYearWorkshopCount(3, 2026)).toBe("3 warsztaty w 2026");
    expect(formatFacilityYearWorkshopCount(5, 2026)).toBe("5 warsztatów w 2026");
  });

  it("counts only workshops for the facility in that calendar year", () => {
    const workshops = [
      { reportMonth: "2026-03-01", facilityId: "f1" },
      { reportMonth: "2026-04-01", facilityId: "f1" },
      { reportMonth: "2026-04-01", facilityId: "f2" },
      { reportMonth: "2025-12-01", facilityId: "f1" },
    ];
    expect(countTrainerWorkshopsInFacilityYear(workshops, "f1", 2026)).toBe(2);
  });

  it("Zobacz wszystkie presets Lista warsztatów facility filter (E08-09-REQ-02)", () => {
    expect(
      buildMojeWarsztatyHubHref({
        tab: "list",
        year: 2026,
        facilityId: "11111111-1111-4111-8111-111111111111",
      }),
    ).toBe(
      "/months?tab=list&year=2026&facility=11111111-1111-4111-8111-111111111111",
    );
  });

  it("add from facility detail preselects facility on the editor (E08-09-REQ-03)", () => {
    const facilityId = "22222222-2222-4222-8222-222222222222";
    expect(
      buildMonthEditorHref("2026-05", { newWorkshop: true, facilityId }),
    ).toBe(`/months?month=2026-05&newWorkshop=1&facility=${facilityId}`);
  });

  it("features/facilities does not import a report repository (E08-09-REQ-07)", () => {
    const root = join(process.cwd(), "features/facilities");
    const files = walkTs(root);
    const joined = files.map((f) => readFileSync(f, "utf8")).join("\n");
    expect(joined).not.toMatch(/features\/report\/repositories\//);
  });
});

function walkTs(dir: string): string[] {
  const entries = readdirSync(dir, { withFileTypes: true });
  const out: string[] = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkTs(full));
    } else if (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) {
      out.push(full);
    }
  }
  return out;
}