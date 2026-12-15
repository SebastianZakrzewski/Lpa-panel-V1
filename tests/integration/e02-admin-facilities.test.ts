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
  return { userClient, userId };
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
    "trainer JWT does not return other trainers facilities in admin-shaped list (E02-REQ-124, INV-3)",
    async () => {
      const trainer = await signInAsTrainer();
      const { rows, error } = await listAdminActiveFacilitiesPage(trainer.userClient, 0);
      expect(error).toBeNull();
      expect(rows.every((row) => row.facility.owner_trainer_id === trainer.userId)).toBe(
        true,
      );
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