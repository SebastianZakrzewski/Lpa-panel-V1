import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/database.types";
import {
  resolveSupabaseAnonKey,
  resolveSupabaseUrl,
} from "@/lib/guard/resolve-supabase-url";

import {
  assertLoopbackDatabaseUrl,
  execPsqlSql,
} from "../../scripts/loopback-database-url.mjs";

const supabaseUrl = resolveSupabaseUrl() ?? "http://127.0.0.1:54321";
const anon = resolveSupabaseAnonKey();
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const databaseUrl =
  process.env.DATABASE_URL ?? "postgresql://postgres:postgres@127.0.0.1:54322/postgres";

assertLoopbackDatabaseUrl(databaseUrl);

export type InsertedAdminE2eFacility = {
  id: string;
  name: string;
  cleanup: () => void;
};

async function createTrainerClient() {
  if (!serviceKey || !anon) {
    throw new Error("admin-facilities e2e fixtures require service role and anon key");
  }
  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const email = `e2e-trainer-${crypto.randomUUID()}@example.com`;
  const password = "haslo1234";
  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (createError || !created.user) {
    throw createError ?? new Error("createUser failed");
  }
  const userId = created.user.id;

  const userClient = createClient<Database>(supabaseUrl, anon, {
    db: { schema: "lpa" },
  });
  const { error: signInError } = await userClient.auth.signInWithPassword({
    email,
    password,
  });
  if (signInError) {
    throw signInError;
  }
  return { userClient, userId, admin };
}

function scheduleCleanup(ids: string[]) {
  return () => {
    if (ids.length === 0) {
      return;
    }
    const idList = ids.map((id) => `'${id}'`).join(", ");
    execPsqlSql(
      databaseUrl,
      `DELETE FROM lpa.facilities WHERE id IN (${idList});`,
    );
  };
}

/** Newest list row for preview / scroll / overlay specs. */
export async function insertNewestAdminFacility(
  namePrefix: string,
): Promise<InsertedAdminE2eFacility> {
  const { userClient, userId } = await createTrainerClient();
  const name = `${namePrefix} ${crypto.randomUUID().slice(0, 8)}`;
  const id = crypto.randomUUID();
  const { error: insertError } = await userClient.from("facilities").insert({
    id,
    owner_trainer_id: userId,
    kind: "school",
    name,
    city: "Miasto E2E",
  });
  if (insertError) {
    throw insertError;
  }
  execPsqlSql(
    databaseUrl,
    `UPDATE lpa.facilities SET created_at = now() + interval '1 minute' WHERE id = '${id}';`,
  );
  return { id, name, cleanup: scheduleCleanup([id]) };
}

/** Row on page 1 with empty company name (company fallback). */
export async function insertNewestFacilityNoCompany(
  namePrefix: string,
): Promise<InsertedAdminE2eFacility> {
  const { userClient, userId } = await createTrainerClient();
  const name = `${namePrefix} ${crypto.randomUUID().slice(0, 8)}`;
  const id = crypto.randomUUID();
  const { error: insertError } = await userClient.from("facilities").insert({
    id,
    owner_trainer_id: userId,
    kind: "school",
    name,
    city: "Miasto E2E",
  });
  if (insertError) {
    throw insertError;
  }
  execPsqlSql(
    databaseUrl,
    `UPDATE lpa.trainers SET company_name = NULL WHERE id = '${userId}';
     UPDATE lpa.facilities SET created_at = now() + interval '2 minutes' WHERE id = '${id}';`,
  );
  return { id, name, cleanup: scheduleCleanup([id]) };
}

/** Oldest row — lands on the last admin list page. */
export async function insertOldestAdminFacility(
  namePrefix: string,
): Promise<InsertedAdminE2eFacility> {
  const { userClient, userId } = await createTrainerClient();
  const name = `${namePrefix} ${crypto.randomUUID().slice(0, 8)}`;
  const id = crypto.randomUUID();
  const { error: insertError } = await userClient.from("facilities").insert({
    id,
    owner_trainer_id: userId,
    kind: "school",
    name,
    city: "Miasto E2E",
  });
  if (insertError) {
    throw insertError;
  }
  execPsqlSql(
    databaseUrl,
    `UPDATE lpa.facilities SET created_at = now() - interval '30 days' WHERE id = '${id}';`,
  );
  return { id, name, cleanup: scheduleCleanup([id]) };
}