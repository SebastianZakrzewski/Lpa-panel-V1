import { execSync } from "node:child_process";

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

const url = resolveSupabaseUrl();
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const anon = resolveSupabaseAnonKey();

const hasLocalSupabase = Boolean(
  url?.includes("127.0.0.1") && serviceKey && anon,
);

const localPostgresUrl =
  process.env.DATABASE_URL ?? "postgresql://postgres:postgres@127.0.0.1:54322/postgres";

function setFacilityCreatedAt(ids: string[], createdAt: string) {
  const idList = ids.map((id) => `'${id}'`).join(", ");
  execSync(
    `psql "${localPostgresUrl}" -v ON_ERROR_STOP=1 -c "UPDATE lpa.facilities SET created_at = '${createdAt}'::timestamptz WHERE id IN (${idList});"`,
    { stdio: "pipe" },
  );
}

const FORBIDDEN_LIST_KEYS = [
  "phone",
  "email",
  "notes",
  "contact_person",
  "owner_trainer_id",
] as const;

async function signInAsAdmin() {
  const admin = createClient(url!, serviceKey!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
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

async function signInAsTrainer() {
  const email = `trener-${crypto.randomUUID()}@example.com`;
  const password = "haslo1234";
  const admin = createClient(url!, serviceKey!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { app: "lpa", signup_source: "lpa_panel" },
  });
  expect(createError).toBeNull();
  const userId = created.user!.id;
  await new Promise((r) => setTimeout(r, 500));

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
      const trainer = await signInAsTrainer();
      const { count: visibleActive, error: countError } = await countActiveFacilities(
        trainer.userClient,
      );
      expect(countError).toBeNull();

      const { count: ownActive, error: ownError } = await trainer.userClient
        .from("facilities")
        .select("id", { count: "exact", head: true })
        .eq("owner_trainer_id", trainer.userId)
        .is("archived_at", null);
      expect(ownError).toBeNull();
      expect(visibleActive).toBe(ownActive);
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
      const trainer = await signInAsTrainer();
      const { userClient: adminClient } = await signInAsAdmin();
      const tieTs = "2019-06-15T12:00:00.000Z";
      const idA = "a1111111-1111-4111-8111-111111111111";
      const idB = "b2222222-2222-4222-8222-222222222222";

      const { error: insertError } = await trainer.userClient.from("facilities").insert([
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
      setFacilityCreatedAt([idA, idB], tieTs);

      const { rows } = await listAdminActiveFacilitiesPage(adminClient, 0, 100);
      const tied = rows.filter((row) => row.facility.created_at === tieTs);
      const names = tied.map((row) => row.facility.name);
      const bIndex = names.indexOf("Tiebreak B");
      const aIndex = names.indexOf("Tiebreak A");
      expect(bIndex).toBeGreaterThanOrEqual(0);
      expect(aIndex).toBeGreaterThanOrEqual(0);
      expect(bIndex).toBeLessThan(aIndex);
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