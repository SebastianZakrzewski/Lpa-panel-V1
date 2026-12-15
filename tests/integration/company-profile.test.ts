import { describe, expect, it } from "vitest";

import { validateCompanyProfileInput } from "@/features/account/domain/company-profile";
import { NIP_LENGTH_MESSAGE } from "@/features/account/domain/company-tax-id";
import {
  readOwnTrainerCompany,
  writeOwnTrainerCompany,
} from "@/features/account/repositories/trainer-profile-repository";

import {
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