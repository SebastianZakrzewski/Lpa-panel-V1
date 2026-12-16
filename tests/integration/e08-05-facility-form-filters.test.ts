import { describe, expect, it } from "vitest";

import { assessFacility } from "@/features/facilities/domain/facility-profile";
import {
  ACTIVE_LAUNCH_FACILITY_KIND_CODES,
  LAUNCH_VOIVODESHIP_CODES,
} from "@/features/facilities/domain/facility-launch-completeness";
import { matchesFacilityListFilters } from "@/features/facilities/domain/facility-list-filters";
import {
  listActiveFacilityKindOptions,
  listVoivodeshipOptions,
} from "@/features/facilities/repositories/facility-dictionaries-repository";
import { insertFacilityForOwner } from "@/features/facilities/repositories/facilities-repository";

import { createTrainerFixture, hasLocalSupabaseForFixtures } from "../support/fixtures";

const hasLocalSupabase = hasLocalSupabaseForFixtures();

describe("integration / E08-05 facility form v2 and filters", () => {
  it.skipIf(!hasLocalSupabase)(
    "dictionary codes match launch completeness constants (E08-05-REQ-01)",
    async () => {
      const fixture = await createTrainerFixture();
      const { rows: kinds, error: kindsError } = await listActiveFacilityKindOptions(
        fixture.client,
      );
      const { rows: voivodeships, error: voivError } = await listVoivodeshipOptions(
        fixture.client,
      );
      expect(kindsError).toBeNull();
      expect(voivError).toBeNull();
      expect(kinds.map((k) => k.code).sort()).toEqual(
        [...ACTIVE_LAUNCH_FACILITY_KIND_CODES].sort(),
      );
      expect(voivodeships.map((v) => v.code).sort()).toEqual(
        [...LAUNCH_VOIVODESHIP_CODES].sort(),
      );
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "saves five-field facility complete without optional contact (E08-05-REQ-03..05)",
    async () => {
      const fixture = await createTrainerFixture();
      const assessed = assessFacility({
        name: "Placówka przykładowa 1",
        kind: "primary_school",
        city: "Miasto przykładowe",
        postalCode: "00-001",
        voivodeshipCode: "mazowieckie",
      });
      expect(assessed.ok).toBe(true);
      if (!assessed.ok) {
        return;
      }
      expect(assessed.isComplete).toBe(true);

      const { row, error } = await insertFacilityForOwner(
        fixture.client,
        fixture.userId,
        assessed.fields,
      );
      expect(error).toBeNull();
      expect(row?.voivodeship_code).toBe("mazowieckie");
    },
  );

  it("client-side filter matches seeded-style rows (E08-05-REQ-06)", () => {
    const rows = [
      { name: "Placówka przykładowa A", city: "Miasto", voivodeship_code: null },
      { name: "Placówka przykładowa B", city: "Miasto", voivodeship_code: "mazowieckie" },
    ];
    const filtered = rows.filter((row) =>
      matchesFacilityListFilters(row, { search: "B", voivodeshipCode: "mazowieckie" }),
    );
    expect(filtered).toHaveLength(1);
    expect(filtered[0]?.name).toContain("B");
  });
});