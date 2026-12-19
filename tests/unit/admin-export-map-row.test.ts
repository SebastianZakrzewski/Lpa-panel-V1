import { describe, expect, it } from "vitest";

import type { WorkshopExportDictionaryMaps } from "@/features/admin/repositories/admin-export-dictionaries";
import type { SubmittedWorkshopExportRow } from "@/features/admin/repositories/admin-export-read-repository";
import {
  mapWorkshopRowForExport,
  mapWorkshopRowForSummaryAggregate,
} from "@/features/admin/server/admin-export-map-row";

const dictionaries: WorkshopExportDictionaryMaps = {
  facilityKindByCode: new Map(),
  voivodeshipByCode: new Map(),
  countyByKey: new Map(),
  fundingSourceByCode: new Map(),
};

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
    delivery_end_date: "2026-06-10",
    frozen_amount_grosz: null,
    funding_source_code: null,
    funding_description: null,
    foundation_order_number: null,
    group_count: null,
    classes: null,
    age_from: null,
    age_to: null,
    co_trainer_text: null,
    course_text: null,
    trainers: {
      company_name: "Firma",
      first_name: "Anna",
      last_name: "Test",
      email: "anna@example.com",
      settlement_kind: "invoice",
      created_at: "2026-01-01T00:00:00Z",
      monthly_reports: [
        {
          status,
          kind: "workshops",
          month: "2026-06-01",
          trainer_id: "t1",
          declaration_at: null,
        },
      ],
    },
    facilities: { name: "Placówka", kind: null, city: null, postal_code: null, voivodeship_code: null, county_code: null, rspo: null, website: null, contact_person: null, contact_position: null, phone: null, email: null },
  };
}

describe("mapWorkshopRowForExport (INV-7c/d)", () => {
  it("maps a submitted embed", () => {
    const mapped = mapWorkshopRowForExport(rowWithEmbed("submitted"), "2026-06-01", dictionaries);
    expect(mapped.model).toBe("kf");
    expect(mapped.children).toBe(2);
  });

  it("uses personal names for contract settlement in export row (FR-127)", () => {
    const contractRow = rowWithEmbed("submitted");
    contractRow.trainers = {
      ...contractRow.trainers,
      settlement_kind: "contract",
      first_name: "Imie",
      last_name: "Nazwisko",
      company_name: "Firma ukryta",
    };
    const mapped = mapWorkshopRowForExport(contractRow, "2026-06-01", dictionaries);
    expect(mapped.companyName).toBe("Imie Nazwisko");
  });

  it("mutation: open embed must throw (filter removal)", () => {
    expect(() => mapWorkshopRowForExport(rowWithEmbed("open"), "2026-06-01", dictionaries)).toThrow();
  });

  it("summary aggregate mapper needs no dictionary embed", () => {
    const mapped = mapWorkshopRowForSummaryAggregate(rowWithEmbed("submitted"), "2026-06-01");
    expect(mapped.model).toBe("kf");
    expect(mapped.teachingPeriods).toBe(1);
  });
});