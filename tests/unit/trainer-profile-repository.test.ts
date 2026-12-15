import { describe, expect, it, vi } from "vitest";

import { writeOwnTrainerCompany } from "@/features/account/repositories/trainer-profile-repository";

describe("writeOwnTrainerCompany", () => {
  it("throws when update affects zero rows", async () => {
    const client = {
      from: vi.fn().mockReturnValue({
        update: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            select: vi.fn().mockReturnValue({
              maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
            }),
          }),
        }),
      }),
    };

    await expect(
      writeOwnTrainerCompany(client as never, "missing-user", {
        companyName: "Example",
      }),
    ).rejects.toThrow(/was not updated/);
  });
});