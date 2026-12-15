import { describe, expect, it } from "vitest";

import {
  cleanupTrainerAndFacilities,
  createFacilityFixture,
  createTrainerFixture,
  hasLocalSupabaseForFixtures,
  setFacilityCreatedAt,
} from "../support/fixtures";

describe("integration / E02.T fixture isolation", () => {
  it.skipIf(!hasLocalSupabaseForFixtures())(
    "trainer fixture inserts facility, newest created_at, trainer reads row (E02-REQ-150)",
    async () => {
      const trainer = await createTrainerFixture();
      let facilityId: string | undefined;
      try {
        facilityId = await createFacilityFixture(trainer, {
          name: `Placówka izolacja ${crypto.randomUUID().slice(0, 8)}`,
        });
        setFacilityCreatedAt(facilityId, "newest");

        const { data, error } = await trainer.client
          .from("facilities")
          .select("id, name, created_at")
          .eq("id", facilityId)
          .single();
        expect(error).toBeNull();
        expect(data?.id).toBe(facilityId);

        const { data: listed, error: listError } = await trainer.client
          .from("facilities")
          .select("id")
          .eq("owner_trainer_id", trainer.userId)
          .is("archived_at", null)
          .order("created_at", { ascending: false })
          .order("id", { ascending: false })
          .limit(1);
        expect(listError).toBeNull();
        expect(listed?.[0]?.id).toBe(facilityId);
      } finally {
        await cleanupTrainerAndFacilities({
          userIds: [trainer.userId],
          facilityIds: facilityId ? [facilityId] : [],
        });
      }
    },
  );
});