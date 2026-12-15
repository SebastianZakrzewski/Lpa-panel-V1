import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";

import { assessFacility } from "@/features/facilities/domain/facility-profile";
import {
  insertFacilityForOwner,
  readOwnFacilityById,
  updateOwnFacility,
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

  return { userClient, userId, email };
}

describe("integration / E02 facilities under user JWT", () => {
  it.skipIf(!hasLocalSupabase)(
    "isolates trainer A from trainer B (E02-REQ-08, INV-3)",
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

      const crossRead = await readOwnFacilityById(
        b.userClient,
        b.userId,
        row!.id,
      );
      expect(crossRead.row).toBeNull();

      const forgedUpdate = await updateOwnFacility(
        b.userClient,
        b.userId,
        row!.id,
        assessed.fields,
      );
      expect(forgedUpdate.row).toBeNull();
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
});