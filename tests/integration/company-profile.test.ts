import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";

import type { Database } from "@/lib/supabase/database.types";
import { validateCompanyProfileInput } from "@/features/account/domain/company-profile";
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

describe("integration / company profile under user JWT", () => {
  it.skipIf(!hasLocalSupabase)(
    "stores a partial profile and rejects a 9-digit NIP in domain validation",
    async () => {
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

    const badNip = validateCompanyProfileInput({
      companyName: "Example",
      companyTaxId: "123456789",
    });
    expect(badNip.ok).toBe(false);

    const partial = validateCompanyProfileInput({
      companyName: "Example sp. z o.o.",
    });
    expect(partial.ok).toBe(true);

    const { error: updateError } = await userClient
      .from("trainers")
      .update({ company_name: "Example sp. z o.o." })
      .eq("id", userId);
    expect(updateError).toBeNull();

    const { data: row } = await userClient
      .from("trainers")
      .select("company_name, company_tax_id")
      .eq("id", userId)
      .single();

    expect(row?.company_name).toBe("Example sp. z o.o.");
    expect(row?.company_tax_id).toBeNull();
    },
  );
});