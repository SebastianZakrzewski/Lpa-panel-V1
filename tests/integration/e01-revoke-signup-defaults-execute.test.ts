import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";

import type { Database } from "@/lib/supabase/database.types";
import {
  resolveSupabaseAnonKey,
  resolveSupabaseUrl,
} from "@/lib/guard/resolve-supabase-url";

import {
  createServiceRoleAdmin,
  hasLocalSupabaseForFixtures,
  TRAINER_PASSWORD,
} from "../support/fixtures";

const url = resolveSupabaseUrl();
const anon = resolveSupabaseAnonKey();
const hasLocalSupabase = hasLocalSupabaseForFixtures();

async function postSignupDefaultsRpc(bearer?: string): Promise<Response> {
  const headers: Record<string, string> = {
    apikey: anon!,
    "Content-Type": "application/json",
    Prefer: "return=minimal",
  };
  if (bearer) {
    headers.Authorization = `Bearer ${bearer}`;
  }
  return fetch(`${url}/rest/v1/rpc/set_trainer_signup_defaults`, {
    method: "POST",
    headers,
    body: "{}",
  });
}

describe("integration / revoke set_trainer_signup_defaults EXECUTE", () => {
  it.skipIf(!hasLocalSupabase)(
    "denies RPC to anon and authenticated while signup insert still applies defaults",
    async () => {
      const anonRes = await postSignupDefaultsRpc();
      expect(anonRes.ok).toBe(false);
      expect([401, 403, 404]).toContain(anonRes.status);

      const email = `revoke-signup-${crypto.randomUUID()}@example.com`;
      const admin = createServiceRoleAdmin();
      const { data: created, error: createError } = await admin.auth.admin.createUser({
        email,
        password: TRAINER_PASSWORD,
        email_confirm: true,
        user_metadata: { app: "lpa", signup_source: "lpa_panel" },
      });
      expect(createError).toBeNull();
      const userId = created.user!.id;

      const authed = createClient<Database>(url!, anon!, {
        db: { schema: "lpa" },
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { error: signInError } = await authed.auth.signInWithPassword({
        email,
        password: TRAINER_PASSWORD,
      });
      expect(signInError).toBeNull();

      const session = (await authed.auth.getSession()).data.session;
      expect(session?.access_token).toBeTruthy();
      const authedRes = await postSignupDefaultsRpc(session!.access_token);
      expect(authedRes.ok).toBe(false);
      expect([401, 403, 404]).toContain(authedRes.status);

      const lpaAdmin = createClient<Database>(url!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
        db: { schema: "lpa" },
        auth: { persistSession: false, autoRefreshToken: false },
      });

      const { error: deleteError } = await lpaAdmin.from("trainers").delete().eq("id", userId);
      expect(deleteError).toBeNull();

      const { error: insertError } = await lpaAdmin.from("trainers").insert({
        id: userId,
        first_name: "T",
        last_name: "Probe",
        activation_status: "pending",
        first_reporting_month: null,
      });
      expect(insertError).toBeNull();

      const { data: trainer, error: readError } = await lpaAdmin
        .from("trainers")
        .select("activation_status, first_reporting_month")
        .eq("id", userId)
        .single();
      expect(readError).toBeNull();
      expect(trainer?.activation_status).toBe("active");
      expect(trainer?.first_reporting_month).toBeTruthy();

      await lpaAdmin.from("trainers").delete().eq("id", userId);
      await admin.auth.admin.deleteUser(userId);
    },
  );
});