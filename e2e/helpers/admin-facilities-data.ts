import {
  assertLocalDatabaseUrl,
  assertUuid,
  execPsql,
} from "../../scripts/local-db-guard.mjs";
import {
  cleanupTrainerAndFacilities,
  createFacilityFixture,
  createTrainerFixture,
  resolveLocalDatabaseUrl,
  setFacilityCreatedAt,
} from "../../tests/support/fixtures";

export type InsertedAdminE2eFacility = {
  id: string;
  name: string;
  cleanup: () => Promise<void>;
};

function clearTrainerCompanyName(userId: string): void {
  const dbUrl = resolveLocalDatabaseUrl();
  assertLocalDatabaseUrl(dbUrl);
  const id = assertUuid(userId);
  execPsql(
    dbUrl,
    "UPDATE lpa.trainers SET company_name = NULL WHERE id = :'id'::uuid;",
    { id },
  );
}

async function insertIsolatedFacility(
  namePrefix: string,
  createdAt: "newest" | "oldest",
  options?: { clearCompanyName: boolean },
): Promise<InsertedAdminE2eFacility> {
  const trainer = await createTrainerFixture();
  const token = crypto.randomUUID().slice(0, 8);
  const name = `${namePrefix} ${token}`;
  const facilityId = await createFacilityFixture(trainer, { name });
  if (options?.clearCompanyName) {
    clearTrainerCompanyName(trainer.userId);
  }
  setFacilityCreatedAt(facilityId, createdAt);

  return {
    id: facilityId,
    name,
    cleanup: async () => {
      await cleanupTrainerAndFacilities({
        userIds: [trainer.userId],
        facilityIds: [facilityId],
      });
    },
  };
}

/** Newest list row for preview / scroll / overlay specs. */
export async function insertNewestAdminFacility(
  namePrefix: string,
): Promise<InsertedAdminE2eFacility> {
  return insertIsolatedFacility(namePrefix, "newest");
}

/** Row on page 1 with empty company name (company fallback). */
export async function insertNewestFacilityNoCompany(
  namePrefix: string,
): Promise<InsertedAdminE2eFacility> {
  return insertIsolatedFacility(namePrefix, "newest", { clearCompanyName: true });
}

/** Oldest row — lands on the last admin list page. */
export async function insertOldestAdminFacility(
  namePrefix: string,
): Promise<InsertedAdminE2eFacility> {
  return insertIsolatedFacility(namePrefix, "oldest");
}