import { describe, expect, it } from "vitest";

import { peselCheckDigit } from "@/features/account/domain/pesel-digit-sequence";
import { assessFacility } from "@/features/facilities/domain/facility-profile";
import {
  computeAdminFacilityIsIncomplete,
  mapFacilityRowToFormState,
  type FacilityRow,
} from "@/features/facilities/repositories/facilities-repository";

function trainerListIncomplete(row: FacilityRow): boolean {
  const assessed = assessFacility(mapFacilityRowToFormState(row));
  return assessed.ok && !assessed.isComplete;
}

const baseRaw = {
  id: "f0000001-0001-4001-8001-000000000099",
  name: "Parity placówka",
  city: "Miasto",
  address: null as string | null,
  kind: "school",
  postal_code: "00-000",
  phone: "123456789",
  email: "x@example.com",
  contact_person: null as string | null,
  notes: null as string | null,
  created_at: "2026-01-01T00:00:00.000Z",
  trainers: { company_name: "Firma" },
};

function asFacilityRow(overrides: Partial<FacilityRow> = {}): FacilityRow {
  return {
    id: baseRaw.id,
    name: baseRaw.name,
    city: baseRaw.city,
    address: baseRaw.address,
    kind: baseRaw.kind,
    postal_code: baseRaw.postal_code,
    phone: baseRaw.phone,
    email: baseRaw.email,
    contact_person: baseRaw.contact_person,
    notes: baseRaw.notes,
    created_at: baseRaw.created_at,
    owner_trainer_id: "a0000001-0001-4001-8001-000000000001",
    archived_at: null,
    updated_at: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

describe("unit / admin and trainer completeness chip parity (AD-39, AD-41)", () => {
  it("matches trainer list verdict for complete and incomplete rows", () => {
    const complete = asFacilityRow({});
    const incomplete = asFacilityRow({ postal_code: null, phone: null, email: null });

    for (const row of [complete, incomplete]) {
      const raw = { ...baseRaw, ...row, trainers: baseRaw.trainers };
      expect(computeAdminFacilityIsIncomplete(raw)).toBe(trainerListIncomplete(row));
    }
  });

  it("matches when contact_person fails the digit-sequence rule", () => {
    const peselBody = "4405140135";
    const pesel = `${peselBody}${peselCheckDigit(peselBody)}`;
    const row = asFacilityRow({ contact_person: `Jan ${pesel} Kowalski` });
    const raw = {
      ...baseRaw,
      contact_person: row.contact_person,
      notes: row.notes,
    };
    expect(computeAdminFacilityIsIncomplete(raw)).toBe(trainerListIncomplete(row));
    expect(trainerListIncomplete(row)).toBe(false);
  });
});