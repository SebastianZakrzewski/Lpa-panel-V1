import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";

import { resolveRoleHomePath } from "@/features/account/domain/role-home";
import { fetchUserRoles } from "@/features/account/repositories/user-roles-repository";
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

describe("integration / E08-08 Pulpit role home", () => {
  it.skipIf(!hasLocalSupabase)(
    "trainer session role home is /pulpit (E08-08-REQ-01)",
    async () => {
      const admin = createClient(url!, serviceKey!, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const email = `trainer-${crypto.randomUUID()}@example.com`;
      const password = "haslo1234";
      const { data: created } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { app: "lpa" },
      });
      const userId = created.user!.id;
      await new Promise((resolve) => setTimeout(resolve, 500));
      await admin
        .schema("lpa")
        .from("user_roles")
        .insert({ user_id: userId, role: "trainer" });

      const userClient = createClient<Database>(url!, anon!, {
        db: { schema: "lpa" },
      });
      await userClient.auth.signInWithPassword({ email, password });

      const { roles } = await fetchUserRoles(userClient, userId);
      expect(resolveRoleHomePath(roles)).toBe("/pulpit");
    },
  );
});