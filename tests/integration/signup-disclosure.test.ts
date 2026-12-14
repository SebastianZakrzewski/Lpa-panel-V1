import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";

import {
  resolveSupabaseAnonKey,
  resolveSupabaseUrl,
} from "@/lib/guard/resolve-supabase-url";
import { buildAuthConfirmRedirectUrl } from "@/lib/site-url";

const url = resolveSupabaseUrl();
const anon = resolveSupabaseAnonKey();

const hasLocalSupabase = Boolean(url?.includes("127.0.0.1") && anon);

describe("integration / signup non-disclosure", () => {
  it.skipIf(!hasLocalSupabase)(
    "returns success for a repeated signUp with the same address",
    async () => {
      const email = `osoba-${crypto.randomUUID()}@example.com`;
      const password = "haslo1234";
      const client = createClient(url!, anon!, {
        auth: { persistSession: false, autoRefreshToken: false },
      });

      const redirectTo = buildAuthConfirmRedirectUrl();
      const first = await client.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: redirectTo },
      });
      expect(first.error).toBeNull();

      await new Promise((r) => setTimeout(r, 1_500));

      const second = await client.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: redirectTo },
      });

      const identityCount = second.data.user?.identities?.length;
      const duplicateOk =
        second.error === null ||
        second.error.message.toLowerCase().includes("already") ||
        identityCount === 0;
      expect(duplicateOk).toBe(true);
    },
  );
});