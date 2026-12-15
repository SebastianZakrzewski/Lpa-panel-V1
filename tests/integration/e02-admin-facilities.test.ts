import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";

import { ADMIN_FACILITY_PAGE_SIZE } from "@/features/facilities/domain/admin-facilities-paging";
import {
  countActiveFacilities,
  listAdminActiveFacilitiesPage,
} from "@/features/facilities/repositories/facilities-repository";
import type { Database } from "@/lib/supabase/database.types";
import {
  resolveSupabaseAnonKey,
  resolveSupabaseUrl,
} from "@/lib/guard/resolve-supabase-url";

import {
  cleanupTrainerAndFacilities,
  createServiceRoleAdmin,
  createTrainerFixture,
  hasLocalSupabaseForFixtures,
  setFacilityCreatedAt,
} from "../support/fixtures";

const url = resolveSupabaseUrl();
const anon = resolveSupabaseAnonKey();

const hasLocalSupabase = hasLocalSupabaseForFixtures();

const FORBIDDEN_LIST_KEYS = [
  "phone",
  "email",
  "notes",
  "contact_person",
  "owner_trainer_id",
] as const;

async function signInAsAdmin() {
  const admin = createServiceRoleAdmin();
  const email = `admin-${crypto.randomUUID()}@example.com`;
  const password = "haslo1234";
  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  expect(createError).toBeNull();
  const userId = created.user!.id;
  const { error: roleError } = await admin
    .schema("lpa")
    .from("user_roles")
    .insert({ user_id: userId, role: "admin" });
  expect(roleError).toBeNull();

  const userClient = createClient<Database>(url!, anon!, {
    db: { schema: "lpa" },
  });
  const { error: signInError } = await userClient.auth.signInWithPassword({
    email,
    password,
  });
  expect(signInError).toBeNull();

  return { userClient, userId, admin };
}

describe("integration / E02 admin facilities under user JWT", () => {
  it.skipIf(!hasLocalSupabase)(
    "admin reads every active facility row (E02-REQ-123)",
    async () => {
      const { userClient } = await signInAsAdmin();
      const { count } = await countActiveFacilities(userClient);
      expect(count).toBeGreaterThanOrEqual(26);

      const { rows: page1 } = await listAdminActiveFacilitiesPage(userClient, 0);
      expect(page1).toHaveLength(ADMIN_FACILITY_PAGE_SIZE);

      const { rows: page2 } = await listAdminActiveFacilitiesPage(
        userClient,
        ADMIN_FACILITY_PAGE_SIZE,
      );
      expect(page1.length + page2.length).toBeGreaterThanOrEqual(26);
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "admin list payload omits contact and PII fields (AD-41, E02-REQ-111)",
    async () => {
      const { userClient } = await signInAsAdmin();
      const { rows } = await listAdminActiveFacilitiesPage(userClient, 0, 3);
      expect(rows.length).toBeGreaterThan(0);
      for (const row of rows) {
        const keys = Object.keys(row.facility);
        for (const forbidden of FORBIDDEN_LIST_KEYS) {
          expect(keys).not.toContain(forbidden);
        }
      }
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "trainer JWT sees only own active rows in unfiltered count (E02-REQ-124, INV-3)",
    async () => {
      const trainer = await createTrainerFixture();
      try {
        const { count: visibleActive, error: countError } = await countActiveFacilities(
          trainer.client,
        );
        expect(countError).toBeNull();

        const { count: ownActive, error: ownError } = await trainer.client
          .from("facilities")
          .select("id", { count: "exact", head: true })
          .eq("owner_trainer_id", trainer.userId)
          .is("archived_at", null);
        expect(ownError).toBeNull();
        expect(visibleActive).toBe(ownActive);
      } finally {
        await cleanupTrainerAndFacilities({ userIds: [trainer.userId] });
      }
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "orders newest first then id regardless of sort/filter params at repository layer (E02-REQ-100)",
    async () => {
      const { userClient } = await signInAsAdmin();
      const { rows } = await listAdminActiveFacilitiesPage(userClient, 0, 5);
      const stamps = rows.map((row) => ({
        createdAt: row.facility.created_at,
        id: row.facility.id,
      }));
      const sorted = [...stamps].sort((a, b) => {
        if (a.createdAt !== b.createdAt) {
          return a.createdAt < b.createdAt ? 1 : -1;
        }
        return a.id < b.id ? 1 : -1;
      });
      expect(stamps).toEqual(sorted);
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "breaks ties with id DESC when created_at matches (E02-REQ-100)",
    async () => {
      const trainer = await createTrainerFixture();
      const { userClient: adminClient } = await signInAsAdmin();
      const tieTs = new Date("2019-06-15T12:00:00.000Z");
      const idA = "a1111111-1111-4111-8111-111111111111";
      const idB = "b2222222-2222-4222-8222-222222222222";

      try {
        const { error: insertError } = await trainer.client.from("facilities").insert([
          {
            id: idA,
            owner_trainer_id: trainer.userId,
            kind: "school",
            name: "Tiebreak A",
            city: "Miasto",
          },
          {
            id: idB,
            owner_trainer_id: trainer.userId,
            kind: "school",
            name: "Tiebreak B",
            city: "Miasto",
          },
        ]);
        expect(insertError).toBeNull();
        setFacilityCreatedAt(idA, tieTs);
        setFacilityCreatedAt(idB, tieTs);

        const { rows } = await listAdminActiveFacilitiesPage(adminClient, 0, 100);
        const idxA = rows.findIndex((row) => row.facility.id === idA);
        const idxB = rows.findIndex((row) => row.facility.id === idB);
        expect(idxA).toBeGreaterThanOrEqual(0);
        expect(idxB).toBeGreaterThanOrEqual(0);
        expect(Date.parse(rows[idxA]!.facility.created_at)).toBe(
          Date.parse(rows[idxB]!.facility.created_at),
        );
        expect(idxB).toBeLessThan(idxA);
      } finally {
        await cleanupTrainerAndFacilities({
          userIds: [trainer.userId],
          facilityIds: [idA, idB],
        });
      }
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "page 1 holds 25 rows when at least 26 seeded facilities exist (E02-REQ-96, 101)",
    async () => {
      const { userClient } = await signInAsAdmin();
      const { count } = await countActiveFacilities(userClient);
      expect(count).toBeGreaterThanOrEqual(26);
      const { rows } = await listAdminActiveFacilitiesPage(userClient, 0);
      expect(rows).toHaveLength(25);
    },
  );
});