import { describe, expect, it } from "vitest";

import { mapWorkshopRowForExport } from "@/features/admin/server/admin-export-map-row";
import type { SubmittedWorkshopExportRow } from "@/features/admin/repositories/admin-export-read-repository";

function rowWithEmbed(status: string): SubmittedWorkshopExportRow {
  return {
    id: "w1",
    trainer_id: "t1",
    facility_id: "f1",
    organizer: "foundation",
    own_pricing: null,
    children: 2,
    teaching_periods: 1,
    delivery_date: "2026-06-10",
    frozen_amount_grosz: null,
    trainers: {
      company_name: "Firma",
      created_at: "2026-01-01T00:00:00Z",
      monthly_reports: [
        {
          status,
          kind: "workshops",
          month: "2026-06-01",
          trainer_id: "t1",
        },
      ],
    },
    facilities: { name: "Placówka" },
  };
}

describe("mapWorkshopRowForExport (INV-7c/d)", () => {
  it("maps a submitted embed", () => {
    const mapped = mapWorkshopRowForExport(rowWithEmbed("submitted"), "2026-06-01");
    expect(mapped.model).toBe("kf");
    expect(mapped.children).toBe(2);
  });

  it("mutation: open embed must throw (filter removal)", () => {
    expect(() => mapWorkshopRowForExport(rowWithEmbed("open"), "2026-06-01")).toThrow();
  });
});