import { describe, expect, it } from "vitest";

import { isFacilityIncompleteForDisplay } from "@/features/facilities/domain/facility-profile";
import {
  computeAdminFacilityIsIncomplete,
  type FacilityRow,
} from "@/features/facilities/repositories/facilities-repository";

function trainerListIncomplete(row: FacilityRow): boolean {
  return isFacilityIncompleteForDisplay({
    name: row.name,
    kind: row.kind,
    city: row.city,
    postalCode: row.postal_code,
    voivodeshipCode: row.voivodeship_code,
  });
}

const baseRaw = {
  id: "f0000001-0001-4001-8001-000000000099",
  name: "Parity placówka",
  city: "Miasto",
  address: null as string | null,
  kind: "primary_school",
  postal_code: "00-001",
  voivodeship_code: "mazowieckie",
  phone: null as string | null,
  email: null as string | null,
  contact_person: null as string | null,
  notes: null as string | null,
  created_at: "2026-01-01T00:00:00.000Z",
  trainers: {
    company_name: "Firma",
    first_name: null,
    last_name: null,
    settlement_kind: "invoice",
  },
};

function asFacilityRow(overrides: Partial<FacilityRow> = {}): FacilityRow {
  return {
    id: baseRaw.id,
    name: baseRaw.name,
    city: baseRaw.city,
    address: baseRaw.address,
    kind: baseRaw.kind,
    postal_code: baseRaw.postal_code,
    voivodeship_code: baseRaw.voivodeship_code,
    phone: baseRaw.phone,
    email: baseRaw.email,
    contact_person: baseRaw.contact_person,
    notes: baseRaw.notes,
    created_at: baseRaw.created_at,
    owner_trainer_id: "a0000001-0001-4001-8001-000000000001",
    archived_at: null,
    updated_at: "2026-01-01T00:00:00.000Z",
    contact_position: null,
    county_code: null,
    rspo: null,
    website: null,
    ...overrides,
  };
}

function listRowFromFacility(row: FacilityRow) {
  return {
    id: row.id,
    name: row.name,
    city: row.city,
    address: row.address,
    kind: row.kind,
    postal_code: row.postal_code,
    voivodeship_code: row.voivodeship_code,
    phone: row.phone,
    email: row.email,
    contact_person: row.contact_person,
    notes: row.notes,
    created_at: row.created_at,
    trainers: baseRaw.trainers,
  };
}

describe("unit / admin and trainer completeness chip parity (AD-95, AD-41)", () => {
  it("matches trainer list verdict for complete and incomplete rows", () => {
    const complete = asFacilityRow({});
    const incomplete = asFacilityRow({ voivodeship_code: null });

    for (const row of [complete, incomplete]) {
      const raw = listRowFromFacility(row);
      expect(computeAdminFacilityIsIncomplete(raw)).toBe(trainerListIncomplete(row));
    }
  });

  it("ignores optional contact fields for completeness (AD-95)", () => {
    const incompleteBase = asFacilityRow({ voivodeship_code: null });
    const withContact = asFacilityRow({
      voivodeship_code: null,
      contact_person: "Kontakt testowy",
      phone: "123456789",
      email: "kontakt@example.com",
    });
    expect(computeAdminFacilityIsIncomplete(listRowFromFacility(incompleteBase))).toBe(true);
    expect(computeAdminFacilityIsIncomplete(listRowFromFacility(withContact))).toBe(true);
    expect(trainerListIncomplete(withContact)).toBe(true);
  });
});