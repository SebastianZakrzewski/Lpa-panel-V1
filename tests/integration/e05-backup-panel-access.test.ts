import { describe, expect, it } from "vitest";

import { resolveRoleHomePath } from "@/features/account/domain/role-home";
import { createServiceRoleAdmin, hasLocalSupabaseForFixtures } from "../support/fixtures";

const hasLocalSupabase = hasLocalSupabaseForFixtures();

describe("integration / E05 backup panel boundary", () => {
  it.skipIf(!hasLocalSupabase)(
    "backup claim without lpa.user_roles has no panel home (E05-REQ-65)",
    async () => {
      const admin = createServiceRoleAdmin();
      const email = `backup-only-${crypto.randomUUID()}@example.com`;
      const { data, error } = await admin.auth.admin.createUser({
        email,
        password: "haslo1234",
        email_confirm: true,
        app_metadata: { lpa_backup: true },
        user_metadata: {},
      });
      expect(error).toBeNull();
      const userId = data.user!.id;

      const { data: roles, error: rolesError } = await admin
        .schema("lpa")
        .from("user_roles")
        .select("role")
        .eq("user_id", userId);
      expect(rolesError).toBeNull();
      expect(roles ?? []).toHaveLength(0);

      expect(resolveRoleHomePath(roles)).toBeNull();

      await admin.auth.admin.deleteUser(userId);
    },
  );
});