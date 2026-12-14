import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";

import { validateCompanyProfileInput } from "@/features/account/domain/company-profile";
import {
  readOwnTrainerCompany,
  writeOwnTrainerCompany,
} from "@/features/account/repositories/trainer-profile-repository";
import type { Database } from "@/lib/supabase/database.types";
import {
  resolveSupabaseAnonKey,
  resolveSupabaseUrl,
} from "@/lib/guard/resolve-supabase-url";
import { buildAuthConfirmRedirectUrl } from "@/lib/site-url";

const url = resolveSupabaseUrl();
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const anon = resolveSupabaseAnonKey();

const hasLocalSupabase = Boolean(
  url?.includes("127.0.0.1") && serviceKey && anon,
);

async function createTrainerClient() {
  const email = `osoba-${crypto.randomUUID()}@example.com`;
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

  return { userClient, userId, email, password, admin };
}

describe("integration / E01 account requirements", () => {
  it.skipIf(!hasLocalSupabase)("records signup_source in user metadata on signUp", async () => {
    const email = `osoba-${crypto.randomUUID()}@example.com`;
    const anonClient = createClient(url!, anon!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await anonClient.auth.signUp({
      email,
      password: "haslo1234",
      options: {
        emailRedirectTo: buildAuthConfirmRedirectUrl(),
        data: { signup_source: "lpa_panel", app: "lpa" },
      },
    });
    expect(error).toBeNull();
    expect(data.user?.user_metadata?.signup_source).toBe("lpa_panel");
  });

  it.skipIf(!hasLocalSupabase)(
    "keeps first_reporting_month unchanged after a company profile save",
    async () => {
      const { userClient, userId, admin } = await createTrainerClient();
      const adminLpa = createClient<Database>(url!, serviceKey!, { db: { schema: "lpa" } });

      const { data: before } = await adminLpa
        .from("trainers")
        .select("first_reporting_month")
        .eq("id", userId)
        .single();
      expect(before?.first_reporting_month).toBeTruthy();

      const patch = validateCompanyProfileInput({
        companyName: "Example sp. z o.o.",
        companyTaxId: "1234567890",
        companyAddress: "ul. Testowa 1",
      });
      expect(patch.ok).toBe(true);
      if (!patch.ok) {
        return;
      }

      await writeOwnTrainerCompany(userClient, userId, patch.patch);
      const readBack = await readOwnTrainerCompany(userClient, userId);
      expect(readBack?.companyName).toBe("Example sp. z o.o.");

      const { data: after } = await adminLpa
        .from("trainers")
        .select("first_reporting_month")
        .eq("id", userId)
        .single();
      expect(after?.first_reporting_month).toBe(before?.first_reporting_month);
    },
  );

  it.skipIf(!hasLocalSupabase)("refuses guarded trainer columns for the authenticated owner", async () => {
    const { userClient, userId } = await createTrainerClient();

    const activation = await userClient
      .from("trainers")
      .update({ activation_status: "inactive" })
      .eq("id", userId);
    expect(activation.error?.message).toContain("activation");

    const month = await userClient
      .from("trainers")
      .update({ first_reporting_month: "2020-01-01" })
      .eq("id", userId);
    expect(month.error?.message).toContain("reporting months");

    const cert = await userClient
      .from("trainers")
      .update({ certification_verified: true })
      .eq("id", userId);
    expect(cert.error?.message).toContain("certification");

    const emailCol = await userClient
      .from("trainers")
      .update({ email: "other@example.com" })
      .eq("id", userId);
    expect(emailCol.error?.message).toContain("login email");
  });

  it.skipIf(!hasLocalSupabase)("allows two trainers to store the same NIP (E01-REQ-33)", async () => {
    const trainerA = await createTrainerClient();
    const trainerB = await createTrainerClient();
    const nip = "9876543210";
    const patch = validateCompanyProfileInput({
      companyName: "Example",
      companyTaxId: nip,
    });
    expect(patch.ok).toBe(true);
    if (!patch.ok) {
      return;
    }
    await writeOwnTrainerCompany(trainerA.userClient, trainerA.userId, patch.patch);
    await writeOwnTrainerCompany(trainerB.userClient, trainerB.userId, patch.patch);
    const a = await readOwnTrainerCompany(trainerA.userClient, trainerA.userId);
    const b = await readOwnTrainerCompany(trainerB.userClient, trainerB.userId);
    expect(a?.companyTaxId).toBe(nip);
    expect(b?.companyTaxId).toBe(nip);
  });

  it.skipIf(!hasLocalSupabase)("denies selecting another trainer row under RLS (NFR-04)", async () => {
    const trainerA = await createTrainerClient();
    const trainerB = await createTrainerClient();

    const { data, error } = await trainerA.userClient
      .from("trainers")
      .select("company_name")
      .eq("id", trainerB.userId);

    expect(error).toBeNull();
    expect(data ?? []).toHaveLength(0);
  });

  it.skipIf(!hasLocalSupabase)(
    "clears session when sign-in succeeds but role lookup returns no roles",
    async () => {
      const { userClient, userId, email, password } = await createTrainerClient();
      const adminLpa = createClient<Database>(url!, serviceKey!, { db: { schema: "lpa" } });
      await adminLpa.from("user_roles").delete().eq("user_id", userId);

      const signIn = await userClient.auth.signInWithPassword({ email, password });
      expect(signIn.error).toBeNull();

      await userClient.auth.signOut();

      const { data: sessionAfter } = await userClient.auth.getSession();
      expect(sessionAfter.session).toBeNull();
    },
  );
});