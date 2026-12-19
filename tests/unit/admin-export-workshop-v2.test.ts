import { describe, expect, it } from "vitest";

import {
  WORKSHOP_EXPORT_HEADERS,
  WORKSHOP_EXPORT_V1_HEADERS,
  WORKSHOP_EXPORT_V2_HEADERS,
  declarationCellsForExport,
  foundationOrderNumberForExport,
  fundingDescriptionForExport,
  workshopHoursForExport,
} from "@/features/admin/domain/admin-export-workbook";
import type { WorkshopExportDictionaryMaps } from "@/features/admin/repositories/admin-export-dictionaries";
import type { SubmittedWorkshopExportRow } from "@/features/admin/repositories/admin-export-read-repository";
import {
  mapWorkshopRowForExport,
} from "@/features/admin/server/admin-export-map-row";
import {
  buildAdminWorkshopsExportStream,
  workshopExportRowValues,
} from "@/features/admin/server/build-admin-workshops-export";

const dictionaries: WorkshopExportDictionaryMaps = {
  facilityKindByCode: new Map([
    ["primary_school", "Szkoła podstawowa"],
    ["school", "Szkoła (v1)"],
  ]),
  voivodeshipByCode: new Map([["mazowieckie", "mazowieckie"]]),
  countyByKey: new Map([["mazowieckie:warszawa", "Warszawa"]]),
  fundingSourceByCode: new Map([
    ["school", "Szkoła"],
    ["other", "Inne"],
  ]),
};

function baseRow(overrides: Partial<SubmittedWorkshopExportRow> = {}): SubmittedWorkshopExportRow {
  return {
    id: "w1",
    trainer_id: "t1",
    facility_id: "f1",
    organizer: "foundation",
    own_pricing: null,
    children: 12,
    teaching_periods: 3,
    delivery_date: "2026-06-10",
    delivery_end_date: "2026-06-12",
    frozen_amount_grosz: null,
    funding_source_code: "school",
    funding_description: "ignored",
    foundation_order_number: "KF-9",
    group_count: 2,
    classes: "4a",
    age_from: 9,
    age_to: 11,
    co_trainer_text: "Współprowadzący testowy",
    course_text: "Opis zajęć",
    trainers: {
      company_name: "Firma ABC",
      first_name: "Anna",
      last_name: "Test",
      email: "anna@example.com",
      settlement_kind: "invoice",
      created_at: "2026-01-01T00:00:00Z",
      monthly_reports: [
        {
          status: "submitted",
          kind: "workshops",
          month: "2026-06-01",
          trainer_id: "t1",
          declaration_at: "2026-06-20T14:30:00.000Z",
        },
      ],
    },
    facilities: {
      name: "Placówka",
      kind: "primary_school",
      city: "Warszawa",
      postal_code: "00-001",
      voivodeship_code: "mazowieckie",
      county_code: "warszawa",
      rspo: "12345678",
      website: "https://example.com",
      contact_person: "Kontakt",
      contact_position: "Dyrektor",
      phone: "123456789",
      email: "kontakt@example.com",
    },
    ...overrides,
  };
}

describe("E08 workshop export v2 (E08-10-REQ-01..05)", () => {
  it("keeps v1 headers then PRD v2 headers in order (E08-10-REQ-01,02)", () => {
    expect(WORKSHOP_EXPORT_HEADERS).toEqual([
      ...WORKSHOP_EXPORT_V1_HEADERS,
      ...WORKSHOP_EXPORT_V2_HEADERS,
    ]);
    expect(WORKSHOP_EXPORT_HEADERS).toHaveLength(32);
  });

  it("fills hours for every model and gates KF/Inne-only cells (E08-10-REQ-03)", () => {
    expect(workshopHoursForExport(4)).toBe(4);
    expect(foundationOrderNumberForExport("KF-1", "kf")).toBe("KF-1");
    expect(foundationOrderNumberForExport("KF-1", "own_paid")).toBe("");
    expect(fundingDescriptionForExport("Opis", "other")).toBe("Opis");
    expect(fundingDescriptionForExport("Opis", "school")).toBe("");

    const kfMapped = mapWorkshopRowForExport(baseRow(), "2026-06-01", dictionaries);
    const ownMapped = mapWorkshopRowForExport(
      baseRow({
        organizer: "own",
        own_pricing: "paid",
        funding_source_code: "other",
        funding_description: "Własne",
        foundation_order_number: "KF-should-hide",
      }),
      "2026-06-01",
      dictionaries,
    );

    const kfCells = workshopExportRowValues(kfMapped);
    const ownCells = workshopExportRowValues(ownMapped);
    expect(kfCells[5]).toBe(3);
    expect(ownCells[5]).toBe(3);
    expect(kfCells[11]).toBe("KF-9");
    expect(ownCells[11]).toBe("");
    expect(kfCells[10]).toBe("");
    expect(ownCells[10]).toBe("Własne");
  });

  it("maps declaration cells for AD-94 and leaves legacy rows blank (E08-10-REQ-04,05)", () => {
    const withDeclaration = mapWorkshopRowForExport(baseRow(), "2026-06-01", dictionaries);
    expect(withDeclaration.declarationStatement).toBe("Tak");
    expect(withDeclaration.declarationWho).toBe("Firma ABC");
    expect(withDeclaration.declarationWhen).toBeInstanceOf(Date);

    const legacy = mapWorkshopRowForExport(
      baseRow({
        trainers: {
          company_name: null,
          first_name: "Anna",
          last_name: "Test",
          email: "anna@example.com",
          settlement_kind: "invoice",
          created_at: "2026-01-01T00:00:00Z",
          monthly_reports: [
            {
              status: "submitted",
              kind: "workshops",
              month: "2026-06-01",
              trainer_id: "t1",
              declaration_at: null,
            },
          ],
        },
      }),
      "2026-06-01",
      dictionaries,
    );
    expect(legacy.declarationStatement).toBe("");
    expect(legacy.declarationWho).toBe("");
    expect(legacy.declarationWhen).toBe("");

    const blankCompany = declarationCellsForExport(
      "2026-06-01T00:00:00Z",
      "Profil bez nazwy firmy",
    );
    expect(blankCompany.who).toBe("Profil bez nazwy firmy");
  });

  it("exports dictionary labels including legacy facility kinds", () => {
    const mapped = mapWorkshopRowForExport(
      baseRow({
        facilities: {
          ...baseRow().facilities!,
          kind: "school",
        },
      }),
      "2026-06-01",
      dictionaries,
    );
    expect(mapped.facilityKindLabel).toBe("Szkoła (v1)");
    expect(mapped.fundingSourceLabel).toBe("Szkoła");
  });

  it("does not expose rate header in builder module", () => {
    expect(WORKSHOP_EXPORT_HEADERS.join("|")).not.toMatch(/stawka/i);
    expect(typeof buildAdminWorkshopsExportStream).toBe("function");
  });

  it("escapes formula-leading v2 text through workshopExportRowValues (E06-REQ-110)", () => {
    const mapped = mapWorkshopRowForExport(
      baseRow({
        co_trainer_text: "=sum(A1)",
        facilities: {
          ...baseRow().facilities!,
          contact_person: "+alias",
          phone: "-123",
          email: "@user@example.com",
        },
      }),
      "2026-06-01",
      dictionaries,
    );
    const cells = workshopExportRowValues(mapped);
    const coTrainerIndex = WORKSHOP_EXPORT_HEADERS.indexOf("Współprowadzący");
    const contactPersonIndex = WORKSHOP_EXPORT_HEADERS.indexOf("Osoba kontaktowa");
    const phoneIndex = WORKSHOP_EXPORT_HEADERS.indexOf("Telefon");
    const emailIndex = WORKSHOP_EXPORT_HEADERS.indexOf("E-mail");
    expect(cells[coTrainerIndex]).toBe("'=sum(A1)");
    expect(cells[contactPersonIndex]).toBe("'+alias");
    expect(cells[phoneIndex]).toBe("'-123");
    expect(cells[emailIndex]).toBe("'@user@example.com");
  });
});