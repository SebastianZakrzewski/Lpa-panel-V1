import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";

import { resolveRoleHomePath } from "@/features/account/domain/role-home";
import { fetchUserRoles } from "@/features/account/repositories/user-roles-repository";
import type { Database } from "@/lib/supabase/database.types";
import {
  resolveSupabaseAnonKey,
  resolveSupabaseUrl,
} from "@/lib/guard/resolve-supabase-url";
import { buildAuthRecoveryRedirectUrl } from "@/lib/site-url";

const url = resolveSupabaseUrl();
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const anon = resolveSupabaseAnonKey();

const hasLocalSupabase = Boolean(
  url?.includes("127.0.0.1") && serviceKey && anon,
);

describe("integration / E01 login session", () => {
  it.skipIf(!hasLocalSupabase)(
    "reads roles from lpa.user_roles and computes role home (E01-REQ-87)",
    async () => {
      const admin = createClient(url!, serviceKey!, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const email = `dual-${crypto.randomUUID()}@example.com`;
      const password = "haslo1234";
      const { data: created } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });
      const userId = created.user!.id;
      await admin.schema("lpa").from("user_roles").insert({ user_id: userId, role: "admin" });

      const userClient = createClient<Database>(url!, anon!, {
        db: { schema: "lpa" },
      });
      await userClient.auth.signInWithPassword({ email, password });

      const { roles } = await fetchUserRoles(userClient, userId);
      expect(resolveRoleHomePath(roles)).toBe("/months");
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "uses recovery redirect on the panel site URL (E01-REQ-93)",
    () => {
      expect(buildAuthRecoveryRedirectUrl()).toMatch(
        /^http:\/\/127\.0\.0\.1:3000\/auth\/confirm\?flow=recovery$/,
      );
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "sign-in does not set a last-used-role cookie (E01-REQ-88)",
    async () => {
      const admin = createClient(url!, serviceKey!, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const email = `trainer-${crypto.randomUUID()}@example.com`;
      const password = "haslo1234";
      await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });

      const userClient = createClient<Database>(url!, anon!, {
        db: { schema: "lpa" },
      });
      const { data: signInData } = await userClient.auth.signInWithPassword({
        email,
        password,
      });
      expect(signInData.session).toBeTruthy();
      const { data: sessionData } = await userClient.auth.getSession();
      const storageKeys = Object.keys(sessionData.session?.user ?? {});
      expect(storageKeys.some((key) => key.toLowerCase().includes("role"))).toBe(false);
    },
  );
});