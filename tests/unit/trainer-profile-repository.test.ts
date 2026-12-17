import { describe, expect, it, vi } from "vitest";

import {
  readOwnTrainerCompany,
  writeOwnTrainerCompany,
} from "@/features/account/repositories/trainer-profile-repository";

describe("readOwnTrainerCompany", () => {
  it("returns a signed avatar URL with a 3600 second TTL (REQ-16-09)", async () => {
    const trainerId = "11111111-1111-4111-8111-111111111111";
    const objectKey = `${trainerId}/avatar`;
    const createSignedUrl = vi
      .fn()
      .mockResolvedValue({ data: { signedUrl: "https://signed.example/avatar" } });

    const client = {
      from: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            maybeSingle: vi.fn().mockResolvedValue({
              data: {
                email: "trainer@example.com",
                first_name: "Anna",
                last_name: "Nowak",
                phone: null,
                billing_email: null,
                settlement_kind: "contract",
                company_name: null,
                company_tax_id: null,
                company_address: null,
                company_phone: null,
                avatar_object_key: objectKey,
              },
              error: null,
            }),
          }),
        }),
      }),
      storage: {
        from: vi.fn().mockReturnValue({ createSignedUrl }),
      },
    };

    const row = await readOwnTrainerCompany(client as never, trainerId);
    expect(createSignedUrl).toHaveBeenCalledWith(objectKey, 3600);
    expect(row?.avatarUrl).toBe("https://signed.example/avatar");
  });
});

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