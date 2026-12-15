import { describe, expect, it } from "vitest";

import { execPsql } from "../../scripts/local-db-guard.mjs";
import {
  cleanupTrainerAndFacilities,
  createFacilityFixture,
  createTrainerFixture,
  hasLocalSupabaseForFixtures,
  resolveLocalDatabaseUrl,
  setFacilityCreatedAt,
} from "../support/fixtures";

function readMinSeedFacilityCreatedAt(): string {
  const dbUrl = resolveLocalDatabaseUrl();
  const out = execPsql(dbUrl, [
    "-v",
    "ON_ERROR_STOP=1",
    "-t",
    "-A",
    "-c",
    "SELECT min(created_at)::text FROM lpa.facilities;",
  ]);
  const value = out.trim();
  if (!value || value === "NULL") {
    throw new Error("expected seeded facilities with created_at");
  }
  return value;
}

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

        const { data: beforeBump, error: beforeError } = await trainer.client
          .from("facilities")
          .select("created_at")
          .eq("id", facilityId)
          .single();
        expect(beforeError).toBeNull();
        expect(beforeBump?.created_at).toBeTruthy();

        setFacilityCreatedAt(facilityId, "newest");

        const { data, error } = await trainer.client
          .from("facilities")
          .select("id, name, created_at")
          .eq("id", facilityId)
          .single();
        expect(error).toBeNull();
        expect(data?.id).toBe(facilityId);
        expect(new Date(data!.created_at).getTime()).toBeGreaterThan(
          new Date(beforeBump!.created_at).getTime(),
        );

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

  it.skipIf(!hasLocalSupabaseForFixtures())(
    "oldest created_at sorts before every seeded facility row (E02-REQ-150)",
    async () => {
      const seedMinCreatedAt = readMinSeedFacilityCreatedAt();
      const trainer = await createTrainerFixture();
      let facilityId: string | undefined;
      try {
        facilityId = await createFacilityFixture(trainer, {
          name: `Placówka najstarsza ${crypto.randomUUID().slice(0, 8)}`,
        });
        setFacilityCreatedAt(facilityId, "oldest");

        const { data, error } = await trainer.client
          .from("facilities")
          .select("created_at")
          .eq("id", facilityId)
          .single();
        expect(error).toBeNull();
        expect(new Date(data!.created_at).getTime()).toBeLessThan(
          new Date(seedMinCreatedAt).getTime(),
        );

        const { data: listed, error: listError } = await trainer.client
          .from("facilities")
          .select("id")
          .eq("owner_trainer_id", trainer.userId)
          .is("archived_at", null)
          .order("created_at", { ascending: true })
          .order("id", { ascending: true })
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