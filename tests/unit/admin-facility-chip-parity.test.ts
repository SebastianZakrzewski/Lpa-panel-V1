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
    contact_position: null,
    county_code: null,
    rspo: null,
    voivodeship_code: null,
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
    phone: row.phone,
    email: row.email,
    contact_person: row.contact_person,
    notes: row.notes,
    created_at: row.created_at,
    trainers: baseRaw.trainers,
  };
}

describe("unit / admin and trainer completeness chip parity (AD-39, AD-41)", () => {
  it("matches trainer list verdict for complete and incomplete rows", () => {
    const complete = asFacilityRow({});
    const incomplete = asFacilityRow({ postal_code: null, phone: null, email: null });

    for (const row of [complete, incomplete]) {
      const raw = listRowFromFacility(row);
      expect(computeAdminFacilityIsIncomplete(raw)).toBe(trainerListIncomplete(row));
    }
  });

  it("matches incomplete rows with and without digit sequences in contact_person and notes", () => {
    const peselBody = "4405140135";
    const pesel = `${peselBody}${peselCheckDigit(peselBody)}`;
    const incompleteBase = asFacilityRow({ postal_code: null, phone: null, email: null });

    const plain = listRowFromFacility(incompleteBase);
    expect(computeAdminFacilityIsIncomplete(plain)).toBe(true);
    expect(trainerListIncomplete(incompleteBase)).toBe(true);

    const withContactDigits = listRowFromFacility({
      ...incompleteBase,
      contact_person: `Kontakt testowy ${pesel}`,
    });
    expect(computeAdminFacilityIsIncomplete(withContactDigits)).toBe(false);
    expect(trainerListIncomplete({ ...incompleteBase, contact_person: `Kontakt testowy ${pesel}` })).toBe(
      false,
    );

    const withNotesDigits = listRowFromFacility({
      ...incompleteBase,
      notes: `Uwaga ${pesel}`,
    });
    expect(computeAdminFacilityIsIncomplete(withNotesDigits)).toBe(false);
    expect(trainerListIncomplete({ ...incompleteBase, notes: `Uwaga ${pesel}` })).toBe(false);
  });

  it("fails parity when contact_person or notes are dropped from admin assess inputs", () => {
    const peselBody = "4405140135";
    const pesel = `${peselBody}${peselCheckDigit(peselBody)}`;
    const row = asFacilityRow({
      postal_code: null,
      phone: null,
      email: null,
      contact_person: `Kontakt testowy ${pesel}`,
    });
    const raw = listRowFromFacility(row);
    expect(computeAdminFacilityIsIncomplete(raw)).toBe(trainerListIncomplete(row));

    const rawNoContact = { ...raw, contact_person: null };
    expect(computeAdminFacilityIsIncomplete(rawNoContact)).not.toBe(
      trainerListIncomplete(row),
    );

    const notesRow = asFacilityRow({
      postal_code: null,
      phone: null,
      email: null,
      notes: `Uwaga ${pesel}`,
    });
    const notesRaw = listRowFromFacility(notesRow);
    expect(computeAdminFacilityIsIncomplete(notesRaw)).toBe(trainerListIncomplete(notesRow));

    const rawNoNotes = { ...notesRaw, notes: null };
    expect(computeAdminFacilityIsIncomplete(rawNoNotes)).not.toBe(
      trainerListIncomplete(notesRow),
    );
  });
});