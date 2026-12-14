import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";

import { validateCompanyProfileInput } from "@/features/account/domain/company-profile";
import { NIP_LENGTH_MESSAGE } from "@/features/account/domain/company-tax-id";
import {
  readOwnTrainerCompany,
  writeOwnTrainerCompany,
} from "@/features/account/repositories/trainer-profile-repository";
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

  return { userClient, userId, email };
}

describe("integration / company profile under user JWT", () => {
  it.skipIf(!hasLocalSupabase)(
    "persists profile fields and clears an emptied NIP through the repository",
    async () => {
      const { userClient, userId } = await createTrainerClient();

      const badNip = validateCompanyProfileInput({
        companyName: "Example",
        companyTaxId: "123456789",
      });
      expect(badNip.ok).toBe(false);
      if (!badNip.ok) {
        expect(badNip.fieldErrors.companyTaxId).toBe(NIP_LENGTH_MESSAGE);
      }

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
      const stored = await readOwnTrainerCompany(userClient, userId);
      expect(stored?.companyName).toBe("Example sp. z o.o.");
      expect(stored?.companyTaxId).toBe("1234567890");
      expect(stored?.companyAddress).toBe("ul. Testowa 1");

      const cleared = validateCompanyProfileInput({
        companyName: "Example sp. z o.o.",
        companyTaxId: "",
        companyAddress: "ul. Testowa 1",
      });
      expect(cleared.ok).toBe(true);
      if (!cleared.ok) {
        return;
      }

      await writeOwnTrainerCompany(userClient, userId, cleared.patch);
      const afterClear = await readOwnTrainerCompany(userClient, userId);
      expect(afterClear?.companyTaxId).toBeNull();
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "prevents updating another trainer row under RLS",
    async () => {
      const trainerA = await createTrainerClient();
      const trainerB = await createTrainerClient();

      const { data, error } = await trainerA.userClient
        .from("trainers")
        .update({ company_name: "Intruder" })
        .eq("id", trainerB.userId)
        .select("id");

      expect(error).toBeNull();
      expect(data ?? []).toHaveLength(0);

      const victim = await readOwnTrainerCompany(trainerB.userClient, trainerB.userId);
      expect(victim?.companyName).not.toBe("Intruder");
    },
  );
});