import { createClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";

import { assessFacility } from "@/features/facilities/domain/facility-profile";
import { NAME_REQUIRED_MESSAGE } from "@/features/facilities/domain/facility-messages";
import { insertFacilityForOwner } from "@/features/facilities/repositories/facilities-repository";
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

async function createActiveTrainerClient() {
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

  return { userClient, userId, email, admin };
}

describe("integration / E02 facilities under user JWT", () => {
  it.skipIf(!hasLocalSupabase)(
    "isolates trainer A from trainer B via RLS (E02-REQ-08, INV-3)",
    async () => {
      const a = await createActiveTrainerClient();
      const b = await createActiveTrainerClient();

      const assessed = assessFacility({
        name: "Placówka przykładowa A",
        kind: "school",
        city: "Miasto przykładowe",
        postalCode: "00-000",
        phone: "123",
      });
      expect(assessed.ok).toBe(true);
      if (!assessed.ok) {
        return;
      }

      const { row } = await insertFacilityForOwner(
        a.userClient,
        a.userId,
        assessed.fields,
      );
      expect(row).toBeTruthy();
      const facilityId = row!.id;
      const originalCity = row!.city;

      const { data: crossSelect, error: crossSelectError } = await b.userClient
        .from("facilities")
        .select("*")
        .eq("id", facilityId)
        .maybeSingle();
      expect(crossSelectError).toBeNull();
      expect(crossSelect).toBeNull();

      const { data: updateRows, error: updateError } = await b.userClient
        .from("facilities")
        .update({ city: "Miasto obce" })
        .eq("id", facilityId)
        .select("id");
      expect(updateError).toBeNull();
      expect(updateRows ?? []).toHaveLength(0);

      const { data: afterRow, error: afterError } = await a.userClient
        .from("facilities")
        .select("city")
        .eq("id", facilityId)
        .single();
      expect(afterError).toBeNull();
      expect(afterRow?.city).toBe(originalCity);

      const forgedInsert = await b.userClient
        .from("facilities")
        .insert({
          name: "Placówka obca",
          kind: "school",
          owner_trainer_id: a.userId,
          city: "Miasto",
          postal_code: "00-000",
          phone: "999",
        })
        .select("owner_trainer_id")
        .maybeSingle();

      if (forgedInsert.error) {
        expect(forgedInsert.data).toBeNull();
      } else {
        expect(forgedInsert.data?.owner_trainer_id).toBe(b.userId);
      }
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "sets owner from session on insert (E02-REQ-43)",
    async () => {
      const { userClient, userId } = await createActiveTrainerClient();
      const assessed = assessFacility({
        name: "Placówka przykładowa B",
        kind: "organization",
        city: "Miasto",
        postalCode: "00-000",
        email: "osoba@example.com",
      });
      expect(assessed.ok).toBe(true);
      if (!assessed.ok) {
        return;
      }

      const { row } = await insertFacilityForOwner(
        userClient,
        userId,
        assessed.fields,
      );
      expect(row?.owner_trainer_id).toBe(userId);
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "stores canonical postal code and incomplete city (E02-REQ-16, E02-REQ-29)",
    async () => {
      const { userClient, userId } = await createActiveTrainerClient();
      const assessed = assessFacility({
        name: "Placówka przykładowa A",
        kind: "school",
        postalCode: "00 - 000",
        phone: "1",
      });
      expect(assessed.ok).toBe(true);
      if (!assessed.ok) {
        return;
      }
      expect(assessed.isComplete).toBe(false);

      const { row } = await insertFacilityForOwner(
        userClient,
        userId,
        assessed.fields,
      );
      expect(row?.postal_code).toBe("00-000");
      expect(row?.city).toBeNull();
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "does not list archived facilities for the owner (E02-REQ-48)",
    async () => {
      const { userClient, userId } = await createActiveTrainerClient();
      const assessed = assessFacility({
        name: "Placówka archiwum",
        kind: "school",
        city: "Miasto",
        postalCode: "00-000",
        phone: "123",
      });
      expect(assessed.ok).toBe(true);
      if (!assessed.ok) {
        return;
      }

      const { row } = await insertFacilityForOwner(
        userClient,
        userId,
        assessed.fields,
      );
      expect(row?.id).toBeTruthy();

      const archiveRes = await userClient
        .from("facilities")
        .update({ archived_at: new Date().toISOString() })
        .eq("id", row!.id);
      expect(archiveRes.error).toBeNull();

      const { data: listed, error: listError } = await userClient
        .from("facilities")
        .select("id")
        .eq("owner_trainer_id", userId)
        .is("archived_at", null);
      expect(listError).toBeNull();
      expect(listed?.some((r) => r.id === row!.id)).toBe(false);
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "empty name writes nothing (E02-REQ-29 name exception)",
    async () => {
      const { userClient, userId } = await createActiveTrainerClient();
      const { count: before } = await userClient
        .from("facilities")
        .select("*", { count: "exact", head: true });

      vi.resetModules();
      vi.doMock("@/lib/supabase/server", () => ({
        createServerSupabaseClient: vi.fn(async () => userClient),
      }));

      const { saveFacilityAction } = await import(
        "@/features/facilities/actions/save-facility-action"
      );
      const result = await saveFacilityAction({
        name: "   ",
        kind: "school",
        city: "Miasto",
        postalCode: "00-000",
        phone: "123",
      });

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.fieldErrors?.name).toBe(NAME_REQUIRED_MESSAGE);
      }

      const { count: after } = await userClient
        .from("facilities")
        .select("*", { count: "exact", head: true });
      expect(after).toBe(before);

    },
  );

  it.skipIf(!hasLocalSupabase)(
    "dual-role trainer can list own facilities (E02-REQ-05)",
    async () => {
      const trainer = await createActiveTrainerClient();
      const roleRes = await trainer.admin
        .schema("lpa")
        .from("user_roles")
        .insert({ user_id: trainer.userId, role: "admin" });
      expect(roleRes.error).toBeNull();

      const assessed = assessFacility({
        name: "Placówka dual",
        kind: "school",
        city: "Miasto",
        postalCode: "00-000",
        phone: "123",
      });
      expect(assessed.ok).toBe(true);
      if (!assessed.ok) {
        return;
      }

      await insertFacilityForOwner(trainer.userClient, trainer.userId, assessed.fields);

      const { data: listed, error: listError } = await trainer.userClient
        .from("facilities")
        .select("name")
        .is("archived_at", null);
      expect(listError).toBeNull();
      expect(listed?.length).toBeGreaterThanOrEqual(1);
    },
  );
});