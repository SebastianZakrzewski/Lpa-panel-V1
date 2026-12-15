/**
 * Shared trainer/facility fixtures for integration and Playwright specs.
 *
 * List/page isolation (AD-44): assertions on text that deterministic seed can
 * repeat must scope to a labelled region (e.g. getByLabel) or a row locator —
 * never page-global getByText. Use setFacilityCreatedAt to control sort order
 * (newest vs oldest older than seed rows).
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/database.types";
import {
  resolveSupabaseAnonKey,
  resolveSupabaseUrl,
} from "@/lib/guard/resolve-supabase-url";
import {
  assertLocalDatabaseUrl,
  assertUuid,
  execPsql,
} from "../../scripts/local-db-guard.mjs";

const TRAINER_PASSWORD = "haslo1234";

export type TrainerFixture = {
  userId: string;
  email: string;
  client: SupabaseClient<Database, "lpa">;
};

export type FacilityFixtureOverrides = {
  name?: string;
  kind?: "school" | "organization";
  city?: string | null;
  postalCode?: string | null;
  phone?: string | null;
};

function requireLocalSupabaseConfig() {
  const url = resolveSupabaseUrl();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const anon = resolveSupabaseAnonKey();
  if (!url?.includes("127.0.0.1") || !serviceKey || !anon) {
    throw new Error("Local Supabase URL, service role, and anon key are required");
  }
  return { url, serviceKey, anon };
}

export function createServiceRoleAdmin() {
  const { url, serviceKey } = requireLocalSupabaseConfig();
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function waitForTrainerRow(admin: SupabaseClient, userId: string) {
  const deadline = Date.now() + 10_000;
  while (Date.now() < deadline) {
    const { data, error } = await admin
      .schema("lpa")
      .from("trainers")
      .select("id")
      .eq("id", userId)
      .maybeSingle();
    if (error) {
      throw new Error(`Failed to read lpa.trainers: ${error.message}`);
    }
    if (data) {
      return;
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(
    `lpa.trainers row missing for user ${userId}. Create auth users with user_metadata.app = "lpa" and signup_source = "lpa_panel".`,
  );
}

export async function createTrainerFixture(): Promise<TrainerFixture> {
  const { url, serviceKey, anon } = requireLocalSupabaseConfig();
  const email = `trener-${crypto.randomUUID()}@example.com`;
  const admin = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    password: TRAINER_PASSWORD,
    email_confirm: true,
    user_metadata: { app: "lpa", signup_source: "lpa_panel" },
  });
  if (createError || !created.user) {
    throw new Error(
      `createTrainerFixture: auth.admin.createUser failed: ${createError?.message ?? "no user"}`,
    );
  }
  const userId = created.user.id;

  await waitForTrainerRow(admin, userId);

  const client = createClient<Database>(url, anon, {
    db: { schema: "lpa" },
  });
  const { error: signInError } = await client.auth.signInWithPassword({
    email,
    password: TRAINER_PASSWORD,
  });
  if (signInError) {
    throw new Error(`createTrainerFixture: sign-in failed: ${signInError.message}`);
  }

  return { userId, email, client };
}

export async function createFacilityFixture(
  trainer: TrainerFixture,
  overrides: FacilityFixtureOverrides = {},
): Promise<string> {
  const token = crypto.randomUUID().slice(0, 8);
  const name = overrides.name ?? `Placówka test ${token}`;
  const kind = overrides.kind ?? "school";
  const { data, error } = await trainer.client
    .from("facilities")
    .insert({
      name,
      kind,
      owner_trainer_id: trainer.userId,
      city: overrides.city ?? "Miasto testowe",
      postal_code: overrides.postalCode ?? "00-000",
      phone: overrides.phone ?? "123456789",
    })
    .select("id")
    .single();

  if (error) {
    throw new Error(`createFacilityFixture: ${error.message}`);
  }
  return data.id;
}

export function resolveLocalDatabaseUrl(): string {
  return (
    process.env.DATABASE_URL ??
    "postgresql://postgres:postgres@127.0.0.1:54322/postgres"
  );
}

/** Seed facilities are treated as at most three days old; oldest mode is older than that. */
const OLDEST_CREATED_AT_INTERVAL = "4 days";

export function setFacilityCreatedAt(
  facilityId: string,
  mode: "newest" | "oldest" | Date,
): void {
  const id = assertUuid(facilityId);
  const dbUrl = resolveLocalDatabaseUrl();
  assertLocalDatabaseUrl(dbUrl);

  let timestampSql: string;
  if (mode === "newest") {
    timestampSql = "now() + interval '1 minute'";
  } else if (mode === "oldest") {
    timestampSql = `now() - interval '${OLDEST_CREATED_AT_INTERVAL}'`;
  } else {
    timestampSql = `'${mode.toISOString()}'::timestamptz`;
  }

  const sql = `UPDATE lpa.facilities SET created_at = ${timestampSql} WHERE id = :'id'::uuid;`;
  execPsql(dbUrl, ["-v", "ON_ERROR_STOP=1", "-v", `id=${id}`, "-c", sql]);
}

export async function cleanupTrainerAndFacilities(input: {
  admin?: SupabaseClient;
  userIds?: string[];
  facilityIds?: string[];
}): Promise<void> {
  const admin = input.admin ?? createServiceRoleAdmin();
  if (input.facilityIds?.length) {
    const { error } = await admin
      .schema("lpa")
      .from("facilities")
      .delete()
      .in("id", input.facilityIds);
    if (error) {
      throw new Error(`cleanup facilities: ${error.message}`);
    }
  }
  for (const userId of input.userIds ?? []) {
    const { error } = await admin.auth.admin.deleteUser(userId);
    if (error) {
      throw new Error(`cleanup user ${userId}: ${error.message}`);
    }
  }
}

export const hasLocalSupabaseForFixtures = (): boolean => {
  try {
    requireLocalSupabaseConfig();
    return true;
  } catch {
    return false;
  }
};