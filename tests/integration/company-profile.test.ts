import { describe, expect, it, vi } from "vitest";

import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/database.types";

const integrationServer = vi.hoisted(() => ({
  client: null as SupabaseClient<Database, "lpa"> | null,
}));

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => {
    if (!integrationServer.client) {
      throw new Error("integration server client was not configured");
    }
    return integrationServer.client;
  }),
}));

import {
  COMPANY_TAX_ID_REQUIRED_MESSAGE,
  validateCompanyProfileInput,
  validateTrainerProfileInput,
} from "@/features/account/domain/company-profile";
import { NIP_LENGTH_MESSAGE } from "@/features/account/domain/company-tax-id";
import {
  readOwnTrainerCompany,
  writeOwnTrainerCompany,
} from "@/features/account/repositories/trainer-profile-repository";

import {
  createServiceRoleAdmin,
  createTrainerFixture,
  hasLocalSupabaseForFixtures,
} from "../support/fixtures";

const hasLocalSupabase = hasLocalSupabaseForFixtures();

async function createTrainerClient() {
  const fixture = await createTrainerFixture();
  return {
    userClient: fixture.client,
    userId: fixture.userId,
    email: fixture.email,
  };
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
    "persists null then filled company phone without changing billing (E08-04-REQ-01, E08-04-REQ-03)",
    async () => {
      const admin = createServiceRoleAdmin();
      const { userClient, userId } = await createTrainerClient();

      const { data: billingBefore, error: billingBeforeError } = await admin
        .schema("lpa")
        .from("trainers")
        .select("billing")
        .eq("id", userId)
        .single();
      expect(billingBeforeError).toBeNull();

      const emptyPhone = validateCompanyProfileInput({
        companyName: "Example sp. z o.o.",
        companyTaxId: "",
        companyAddress: "",
        companyPhone: "",
      });
      expect(emptyPhone.ok).toBe(true);
      if (!emptyPhone.ok) {
        return;
      }

      await writeOwnTrainerCompany(userClient, userId, emptyPhone.patch);
      let stored = await readOwnTrainerCompany(userClient, userId);
      expect(stored?.companyPhone).toBeNull();

      const withPhone = validateCompanyProfileInput({
        companyName: "Example sp. z o.o.",
        companyTaxId: "",
        companyAddress: "",
        companyPhone: "+48 123 456 789",
      });
      expect(withPhone.ok).toBe(true);
      if (!withPhone.ok) {
        return;
      }

      await writeOwnTrainerCompany(userClient, userId, withPhone.patch);
      stored = await readOwnTrainerCompany(userClient, userId);
      expect(stored?.companyPhone).toBe("+48 123 456 789");

      const { data: billingRow, error: billingReadError } = await admin
        .schema("lpa")
        .from("trainers")
        .select("billing")
        .eq("id", userId)
        .single();
      expect(billingReadError).toBeNull();
      expect(billingRow?.billing).toEqual(billingBefore?.billing);
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "contract save keeps stored company columns (W3)",
    async () => {
      const admin = createServiceRoleAdmin();
      const { userClient, userId } = await createTrainerClient();

      const invoicePatch = validateTrainerProfileInput({
        firstName: "Anna",
        lastName: "Nowak",
        settlementKind: "invoice",
        companyName: "Example sp. z o.o.",
        companyTaxId: "1234567890",
        companyAddress: "ul. Testowa 1",
      });
      expect(invoicePatch.ok).toBe(true);
      if (!invoicePatch.ok) {
        return;
      }
      await writeOwnTrainerCompany(userClient, userId, invoicePatch.patch);

      const contractPatch = validateTrainerProfileInput({
        firstName: "Anna",
        lastName: "Nowak",
        settlementKind: "contract",
      });
      expect(contractPatch.ok).toBe(true);
      if (!contractPatch.ok) {
        return;
      }
      await writeOwnTrainerCompany(userClient, userId, contractPatch.patch);

      const { data, error } = await admin
        .schema("lpa")
        .from("trainers")
        .select("company_name, company_tax_id, company_address, settlement_kind")
        .eq("id", userId)
        .single();
      expect(error).toBeNull();
      expect(data?.settlement_kind).toBe("contract");
      expect(data?.company_name).toBe("Example sp. z o.o.");
      expect(data?.company_tax_id).toBe("1234567890");
      expect(data?.company_address).toBe("ul. Testowa 1");
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "invoice save with blank NIP returns Polish field error and leaves the row unchanged",
    async () => {
      const admin = createServiceRoleAdmin();
      const { userClient, userId } = await createTrainerClient();

      const seed = validateTrainerProfileInput({
        firstName: "Anna",
        lastName: "Nowak",
        settlementKind: "invoice",
        companyName: "Example sp. z o.o.",
        companyTaxId: "1234567890",
        companyAddress: "ul. Testowa 1",
      });
      expect(seed.ok).toBe(true);
      if (!seed.ok) {
        return;
      }
      await writeOwnTrainerCompany(userClient, userId, seed.patch);

      integrationServer.client = userClient;
      vi.resetModules();
      const { saveCompanyProfileAction } = await import(
        "@/features/account/actions/save-company-profile-action"
      );
      const result = await saveCompanyProfileAction({
        firstName: "Anna",
        lastName: "Nowak",
        settlementKind: "invoice",
        companyName: "Example sp. z o.o.",
        companyTaxId: "",
        companyAddress: "ul. Testowa 1",
      });
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.fieldErrors?.companyTaxId).toBe(COMPANY_TAX_ID_REQUIRED_MESSAGE);
      }

      const { data, error } = await admin
        .schema("lpa")
        .from("trainers")
        .select("company_tax_id")
        .eq("id", userId)
        .single();
      expect(error).toBeNull();
      expect(data?.company_tax_id).toBe("1234567890");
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